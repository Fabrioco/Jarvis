import { useEffect, useRef, useState, useCallback } from 'react';
import Voice from '@react-native-voice/voice';
import * as Speech from 'expo-speech';
import * as SecureStore from 'expo-secure-store';
import { io, Socket } from 'socket.io-client';

import { usePreferences } from '@/lib/preferences';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

export function useVoice() {
  const { reduceAnimations } = usePreferences();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const transcriptRef = useRef('');
  const socketRef = useRef<Socket | null>(null);

  // Define callbacks first using useRef to avoid declaration order issues
  const onSpeechStart = useRef<() => void>(() => {
    setIsListening(true);
    setError(null);
  });

  const onSpeechEnd = useRef<() => void>(() => {
    setIsListening(false);
  });

  const onSpeechError = useRef<(e: any) => void>((e: any) => {
    console.error('Voice error:', e);
    setError(e.error?.message || 'Erro de reconhecimento de voz');
    setIsListening(false);
  });

  const onSpeechResults = useRef<(e: any) => void>((e: any) => {
    const results = e.value || [];
    if (results.length > 0) {
      const finalText = results[0];
      transcriptRef.current = finalText;
      setTranscript(finalText);
    }
  });

  const onSpeechPartialResults = useRef<(e: any) => void>((e: any) => {
    const results = e.value || [];
    if (results.length > 0) {
      setTranscript(results[0]);
    }
  });

  // Initialize Voice recognition
  useEffect(() => {
    Voice.onSpeechStart = onSpeechStart.current;
    Voice.onSpeechEnd = onSpeechEnd.current;
    Voice.onSpeechError = onSpeechError.current;
    Voice.onSpeechResults = onSpeechResults.current;
    Voice.onSpeechPartialResults = onSpeechPartialResults.current;

    return () => {
      Voice.destroy().catch(console.error);
    };
  }, []);

  // Initialize socket connection
  const connectSocket = useCallback(async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      const gatewayUrl = await SecureStore.getItemAsync('gateway_url') || 'http://127.0.0.1:20128';

      const newSocket = io('http://127.0.0.1:20128', {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        console.log('Socket connected');
      });

      newSocket.on('disconnect', (reason) => {
        setIsConnected(false);
        console.log('Socket disconnected:', reason);
      });

      newSocket.on('chat:message', (msg: any) => {
        console.log('Received message:', msg);
      });

      socketRef.current = newSocket;
    } catch (err) {
      console.error('Socket connection error:', err);
    }
  }, []);

  const disconnectSocket = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  // Speech to Text
  const startListening = useCallback(async () => {
    setError(null);
    transcriptRef.current = '';
    setTranscript('');

    try {
      await Voice.start('pt-BR');
    } catch (err) {
      console.error('Start listening error:', err);
      setError('Não foi possível iniciar o reconhecimento de voz');
    }
  }, []);

  const stopListening = useCallback(async () => {
    try {
      await Voice.stop();
    } catch (err) {
      console.error('Stop listening error:', err);
    }
  }, []);

  // Text to Speech
  const speak = useCallback(async (text: string) => {
    if (isSpeaking) return;

    setIsSpeaking(true);
    try {
      await Speech.speak(text, {
        language: 'pt-BR',
        pitch: 1.0,
        rate: 0.95,
        onDone: () => setIsSpeaking(false),
        onStopped: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    } catch (err) {
      console.error('TTS error:', err);
      setIsSpeaking(false);
    }
  }, [isSpeaking]);

  const stopSpeaking = useCallback(async () => {
    await Speech.stop();
    setIsSpeaking(false);
  }, []);

  // Send message via socket
  const sendMessage = useCallback((content: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('chat:send', { content, timestamp: new Date().toISOString() });
    }
  }, []);

  return {
    // State
    isListening,
    transcript,
    isSpeaking,
    error,
    isConnected,

    // STT
    startListening,
    stopListening,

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