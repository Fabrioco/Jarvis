import { useEffect, useRef, useState, useCallback } from 'react';
import * as Speech from 'expo-speech';
import Constants from 'expo-constants';
import { io } from 'socket.io-client';
import { getStoredConnection } from '@/lib/auth';

const DEBUG = true;
const log = (...args: any[]) => DEBUG && console.log('[useVoice]', new Date().toISOString(), ...args);
const logError = (...args: any[]) => DEBUG && console.error('[useVoice ERROR]', new Date().toISOString(), ...args);

type SpeechRecognitionModuleLike = {
  getPermissionsAsync: () => Promise<{ granted?: boolean }>;
  requestPermissionsAsync: () => Promise<{ granted?: boolean }>;
  start: (options: Record<string, unknown>) => void;
  stop: () => void;
  abort: () => void;
  addListener: (event: string, cb: (event?: any) => void) => any;
  removeAllListeners: (event: string) => void;
};

function getSpeechRecognitionModule(): SpeechRecognitionModuleLike | null {
  try {
    // Check native module first to avoid importing the package JS (which throws in Expo Go / missing native build).
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { requireOptionalNativeModule } = require('expo-modules-core') as {
      requireOptionalNativeModule?: (name: string) => unknown;
    };
    const native = requireOptionalNativeModule?.('ExpoSpeechRecognition');
    if (!native) return null;

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-speech-recognition') as { ExpoSpeechRecognitionModule?: SpeechRecognitionModuleLike };
    return mod?.ExpoSpeechRecognitionModule ?? null;
  } catch (err) {
    log('Speech recognition native module unavailable:', err);
    return null;
  }
}

export function useVoice() {
  const isExpoGo = Constants.appOwnership === 'expo';
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);

  const transcriptRef = useRef('');
  const socketRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  const initErrorRef = useRef<string | null>(null);
  const speechModuleRef = useRef<SpeechRecognitionModuleLike | null>(null);
  const speakRef = useRef<(text: string) => Promise<void> | void>(() => {});
  const sendMessageRef = useRef<(content: string) => void>(() => {});

  const getModule = useCallback(() => {
    if (!speechModuleRef.current) {
      speechModuleRef.current = getSpeechRecognitionModule();
    }
    return speechModuleRef.current;
  }, []);

  // Check permissions
  const checkPermissions = useCallback(async () => {
    try {
      const speechModule = getModule();
      if (!speechModule) {
        if (isMountedRef.current) {
          setPermissionsGranted(false);
          setError('Reconhecimento de voz indisponível neste build (requer Development Build).');
        }
        return;
      }

      log('Checking permissions...');
      const permissions = await speechModule.getPermissionsAsync();
      log('Permissions:', permissions);
      if (isMountedRef.current) {
        setPermissionsGranted(permissions.granted === true);
        if (!permissions.granted) {
          setError('Permissões de microfone/fala não concedidas');
        }
      }
    } catch (err) {
      logError('Error checking permissions:', err);
    }
  }, [getModule]);

  // Request permissions
  const requestPermissions = useCallback(async () => {
    try {
      const speechModule = getModule();
      if (!speechModule) {
        if (isMountedRef.current) {
          setError('Reconhecimento de voz indisponível neste build (requer Development Build).');
        }
        return false;
      }

      log('Requesting permissions...');
      const permissions = await speechModule.requestPermissionsAsync();
      log('Permissions after request:', permissions);
      if (isMountedRef.current) {
        setPermissionsGranted(permissions.granted === true);
        if (!permissions.granted) {
          setError('Permissões de microfone/fala necessárias');
        }
      }
      return permissions.granted === true;
    } catch (err) {
      logError('Error requesting permissions:', err);
      return false;
    }
  }, [getModule]);

  // Initialize Speech Recognition
  useEffect(() => {
    isMountedRef.current = true;
    const speechModule = getModule();

    if (!speechModule) {
      initErrorRef.current = 'Reconhecimento de voz indisponível neste build (requer Development Build).';
      return () => {
        isMountedRef.current = false;
      };
    }

    let cancelled = false;
    log('Initializing Speech Recognition module');

    const onStart = () => {
      log('onStart event');
      if (isMountedRef.current && !cancelled) {
        setIsListening(true);
        setError(null);
      }
    };

    const onSpeechStart = () => {
      log('onSpeechStart event');
    };

    const onError = (event: any) => {
      console.error('[useVoice ERROR]', new Date().toISOString(), 'onError event:', event);
      const errorMsg = event?.message || event?.error?.message || 'Erro de reconhecimento de voz';
      console.error('[useVoice ERROR]', new Date().toISOString(), 'Error message:', errorMsg);
      if (isMountedRef.current && !cancelled) {
        setError(errorMsg);
        setIsListening(false);
      }
    };

    const onResult = (event: any) => {
      log('onResult event:', event);
      const results = event?.results || [];
      log('Results array:', results);
      if (results.length > 0) {
        const finalText = results[0]?.transcript || '';
        log('Final transcript:', finalText);
        if (isMountedRef.current && !cancelled) {
          transcriptRef.current = finalText;
          setTranscript(finalText);
        }
      }
    };

    const onSpeechEnd = () => {
      log('onSpeechEnd event');
      if (isMountedRef.current && !cancelled) {
        setIsListening(false);
        // Após o usuário terminar de falar, envia a transcrição para o OpenCode
        // e fala a resposta do agente. Isso evita loop de eco: o microfone só
        // é reativado depois que o TTS terminar de falar.
        const finalText = transcriptRef.current.trim();
        if (finalText) {
          void (async () => {
            // Envia a mensagem para o agente via socket/HTTP
            try {
              sendMessageRef.current(finalText);
            } catch {
              // ignore send errors here; the UI will show error state
            }
            // Resposta do agente será falada pelo TTS quando recebida via chat:message
          })();
        }
      }
    };

    let permissionTimer: ReturnType<typeof setTimeout> | null = null;
    try {
      speechModule.addListener('start', onStart);
      speechModule.addListener('speechstart', onSpeechStart);
      speechModule.addListener('speechend', onSpeechEnd);
      speechModule.addListener('error', onError);
      speechModule.addListener('result', onResult);
      // Defer to avoid sync setState inside effect body.
      permissionTimer = setTimeout(() => {
        void checkPermissions();
      }, 0);
    } catch (err) {
      logError('Failed to initialize speech recognition listeners:', err);
      initErrorRef.current = 'Falha ao inicializar reconhecimento de voz neste ambiente.';
    }

    return () => {
      cancelled = true;
      isMountedRef.current = false;
      if (permissionTimer) clearTimeout(permissionTimer);
      log('Cleaning up Speech Recognition listeners');
      try {
        speechModule.removeAllListeners('start');
        speechModule.removeAllListeners('speechstart');
        speechModule.removeAllListeners('speechend');
        speechModule.removeAllListeners('error');
        speechModule.removeAllListeners('result');
      } catch {
        // ignore cleanup errors
      }
    };
  }, [checkPermissions, getModule]);

  // Initialize socket connection
  const connectSocket = useCallback(async () => {
    log('Attempting to connect socket...');
    try {
      const { gatewayUrl, token } = await getStoredConnection();

      if (!gatewayUrl) {
        log('Socket skipped: gateway_url not configured');
        if (isMountedRef.current) setIsConnected(false);
        return;
      }

      log('Socket config:', { token: token ? 'present' : 'missing', gatewayUrl });

      const newSocket = io(gatewayUrl, {
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 3,
        reconnectionDelay: 1000,
      });

      newSocket.on('connect', () => {
        log('Socket connected');
        if (isMountedRef.current) setIsConnected(true);
      });

      newSocket.on('disconnect', (reason: string) => {
        log('Socket disconnected:', reason);
        if (isMountedRef.current) setIsConnected(false);
      });

      newSocket.on('chat:message', (msg: any) => {
        log('Received message:', msg);
        const content = msg?.content || msg?.message || String(msg);
        if (content && isMountedRef.current) {
          void speakRef.current(content);
        }
      });

      newSocket.on('connect_error', (err: any) => {
        log('Socket connect_error:', err?.message || err);
        if (isMountedRef.current) setIsConnected(false);
      });

      socketRef.current = newSocket;
    } catch (err) {
      logError('Socket connection error:', err);
    }
  }, []);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      log('Disconnecting socket');
      socketRef.current.disconnect();
      socketRef.current = null;
      if (isMountedRef.current) setIsConnected(false);
    }
  }, []);

  // Speech to Text
  const startListening = useCallback(async () => {
    log('=== startListening called ===');
    if (isMountedRef.current) setError(null);

    // Bloqueia a escuta enquanto o app está falando (TTS ativo) para evitar eco/loop de áudio.
    if (isSpeaking) {
      log('startListening blocked: TTS is speaking');
      return;
    }

    try {
      const speechModule = getModule();
      if (!speechModule) {
        // Expo Go fallback: simulate voice input so the screen is testable.
        if (isExpoGo) {
          setIsListening(true);
          setTranscript('');
          setTimeout(() => {
            if (!isMountedRef.current) return;
            setTranscript('Jarvis, status do gateway');
            setIsListening(false);
          }, 1200);
          return;
        }
        throw new Error('Reconhecimento de voz indisponível neste build (requer Development Build).');
      }

      if (!permissionsGranted) {
        log('Permissions not granted, requesting...');
        const granted = await requestPermissions();
        if (!granted) {
          throw new Error('Permissões não concedidas');
        }
      }

      log('Calling SpeechRecognition.start("pt-BR")....');
      speechModule.start({
        lang: 'pt-BR',
        interimResults: true,
        continuous: false,
        addsPunctuation: true,
      });
      log('SpeechRecognition.start() completed successfully');
    } catch (err: any) {
      logError('Start listening error:', err);
      const errorMsg = err?.message || 'Não foi possível iniciar o reconhecimento de voz';
      logError('Error message:', errorMsg);
      if (isMountedRef.current) setError(errorMsg);
    }
  }, [permissionsGranted, requestPermissions, getModule, isExpoGo, isSpeaking]);

  const stopListening = useCallback(async () => {
    log('=== stopListening called ===');
    try {
      const speechModule = getModule();
      if (!speechModule) {
        if (isMountedRef.current) setIsListening(false);
        return;
      }
      log('Calling SpeechRecognition.stop()...');
      speechModule.stop();
      log('SpeechRecognition.stop() completed');
    } catch (err: any) {
      logError('Stop listening error:', err);
    }
  }, [getModule]);

  const abortListening = useCallback(async () => {
    log('=== abortListening called ===');
    try {
      const speechModule = getModule();
      if (!speechModule) {
        if (isMountedRef.current) setIsListening(false);
        return;
      }
      log('Calling SpeechRecognition.abort()...');
      speechModule.abort();
      log('SpeechRecognition.abort() completed');
    } catch (err: any) {
      logError('Abort listening error:', err);
    }
  }, [getModule]);

  // Text to Speech
  const speak = useCallback(async (text: string) => {
    log('=== speak called ===', text);
    if (isSpeaking) {
      log('Already speaking, skipping');
      return;
    }

    setIsSpeaking(true);
    try {
      log('Calling Speech.speak()...');
      await Speech.speak(text, {
        language: 'pt-BR',
        pitch: 1.0,
        rate: 0.95,
        onDone: () => {
          log('TTS onDone');
          if (isMountedRef.current) setIsSpeaking(false);
        },
        onStopped: () => {
          log('TTS onStopped');
          if (isMountedRef.current) setIsSpeaking(false);
        },
        onError: (err) => {
          logError('TTS onError:', err);
          if (isMountedRef.current) setIsSpeaking(false);
        },
      });
      log('Speech.speak() initiated');
    } catch (err: any) {
      logError('TTS error:', err);
      if (isMountedRef.current) setIsSpeaking(false);
    }
  }, [isSpeaking]);

  const stopSpeaking = useCallback(async () => {
    log('=== stopSpeaking called ===');
    try {
      await Speech.stop();
      log('Speech.stop() completed');
    } catch (err: any) {
      logError('TTS stop error:', err);
    }
    if (isMountedRef.current) setIsSpeaking(false);
  }, []);

  // Send message via socket
  const sendMessage = useCallback((content: string) => {
    log('sendMessage:', content);
    if (socketRef.current?.connected) {
      socketRef.current.emit('chat:send', { content, timestamp: new Date().toISOString() });
    } else {
      logError('Socket not connected, cannot send message');
    }
  }, []);

  // Apply any init error after mount
  useEffect(() => {
    if (initErrorRef.current && isMountedRef.current) {
      setError(initErrorRef.current);
      initErrorRef.current = null;
    }
  }, []);

  // Sincroniza os refs sempre que speak/sendMessage mudam.
  useEffect(() => {
    speakRef.current = speak;
    sendMessageRef.current = sendMessage;
  }, [speak, sendMessage]);

  return {
    // State
    isListening,
    transcript,
    isSpeaking,
    error,
    isConnected,
    permissionsGranted,

    // STT
    startListening,
    stopListening,
    abortListening,
    requestPermissions,

    // TTS
    speak,
    stopSpeaking,

    // Socket
    connectSocket: connectSocket as () => Promise<void>,
    disconnectSocket,
    sendMessage,
  };
}

export type UseVoiceReturn = ReturnType<typeof useVoice>;
