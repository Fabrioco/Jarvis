import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { getStoredConnection } from '@/lib/auth';
import { sendChatMessage } from '@/lib/api';

type TerminalLine = {
  id: string;
  kind: 'command' | 'output' | 'success' | 'error' | 'muted';
  text: string;
};

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
};

const TERMINAL_HTTP_ENDPOINTS = [
  '/api/terminal/command',
  '/api/command',
  '/api/exec',
  '/api/run',
  '/v1/terminal/command',
  '/v1/command',
  '/v1/exec',
  '/v1/run',
];

export function useTerminal() {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [httpConnected, setHttpConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const detectHttpCommandEndpoint = async (
    gatewayUrl: string,
    token: string,
  ): Promise<void> => {
    for (const endpoint of TERMINAL_HTTP_ENDPOINTS) {
      try {
        const res = await fetch(`${gatewayUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ command: 'echo health', timestamp: new Date().toISOString() }),
          signal: AbortSignal.timeout(3000),
        });
        if (res.ok || res.status === 401 || res.status === 403) {
          // Endpoint existe (mesmo que rejeite auth), o servidor tem suporte a comandos HTTP.
          setHttpConnected(true);
          setIsConnected(true);
          return;
        }
      } catch {
        // Ignora erros de conexão e tenta próximo endpoint.
      }
    }
  };

  const connect = useCallback(async () => {
    try {
      const { gatewayUrl, token } = await getStoredConnection();

      // Tenta detectar se há suporte a execução de comandos via HTTP.
      await detectHttpCommandEndpoint(gatewayUrl, token);

      // Tenta conectar via WebSocket (socket.io) se o servidor suportar.
      const newSocket = io(gatewayUrl, {
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 2,
        reconnectionDelay: 1000,
      });

      let wsConnected = false;

      newSocket.on('connect', () => {
        wsConnected = true;
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        wsConnected = false;
        setIsConnected(httpConnected);
      });

      newSocket.on('terminal:output', (line: TerminalLine) => {
        setLines(prev => [...prev, line]);
      });

      newSocket.on('terminal:clear', () => {
        setLines([]);
      });

      socketRef.current = newSocket;

      // Se não conectou via WebSocket mas tem HTTP, considera conectado.
      setTimeout(() => {
        if (!wsConnected && !httpConnected) {
          setIsConnected(false);
        }
      }, 2000);
    } catch (err) {
      console.error('Terminal socket error:', err);
    }
  }, []);

  const executeCommandHttp = useCallback(async (text: string) => {
    const { gatewayUrl, token } = await getStoredConnection();
    for (const endpoint of TERMINAL_HTTP_ENDPOINTS) {
      try {
        const res = await fetch(`${gatewayUrl}${endpoint}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ command: text, timestamp: new Date().toISOString() }),
          signal: AbortSignal.timeout(10000),
        });
        if (res.ok) {
          const data = await res.text();
          setLines(prev => [
            ...prev,
            { id: `cmd-${Date.now()}`, kind: 'command', text },
            { id: `out-${Date.now()}`, kind: 'output', text: data },
          ]);
          return;
        }
      } catch {
        // Tenta próximo endpoint.
      }
    }
    // Nenhum endpoint HTTP disponível.
    setLines(prev => [
      ...prev,
      { id: `cmd-${Date.now()}`, kind: 'command', text },
      {
        id: `out-${Date.now()}`,
        kind: 'error',
        text: 'Terminal real não disponível: servidor não expõe endpoint HTTP de execução. Configure um servidor WebSocket ou use o modo mock.',
      },
    ]);
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(httpConnected);
    }
  }, [httpConnected]);

  const sendCommand = useCallback((text: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('terminal:command', { text, timestamp: new Date().toISOString() });
    } else if (httpConnected) {
      void executeCommandHttp(text);
    } else {
      // Sem conexão real disponível.
      setLines(prev => [
        ...prev,
        { id: `cmd-${Date.now()}`, kind: 'command', text },
        {
          id: `out-${Date.now()}`,
          kind: 'error',
          text: 'Terminal real não disponível: sem conexão WebSocket nem endpoint HTTP. Configure o servidor ou use o modo mock.',
        },
      ]);
    }
  }, [httpConnected, executeCommandHttp]);

  const clear = useCallback(() => {
    setLines([]);
    if (socketRef.current?.connected) {
      socketRef.current.emit('terminal:clear');
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      connect();
    }, 0);
    return () => {
      clearTimeout(t);
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    lines,
    isConnected,
    httpConnected,
    sendCommand,
    clear,
    connect,
    disconnect,
  };
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const connectionRef = useRef<{ gatewayUrl: string; token: string } | null>(null);

  const connect = useCallback(async () => {
    try {
      const { gatewayUrl, token } = await getStoredConnection();
      connectionRef.current = { gatewayUrl, token };

      // Tenta conectar via WebSocket (socket.io) se o servidor suportar.
      const newSocket = io(gatewayUrl, {
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 2,
        reconnectionDelay: 1000,
      });

      let wsConnected = false;

      newSocket.on('connect', () => {
        wsConnected = true;
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        wsConnected = false;
        setIsConnected(false);
      });

      newSocket.on('chat:message', (msg: ChatMessage) => {
        setMessages(prev => [...prev, msg]);
        setIsTyping(false);
      });

      newSocket.on('chat:typing', () => {
        setIsTyping(true);
      });

      newSocket.on('chat:history', (history: ChatMessage[]) => {
        setMessages(history);
      });

      socketRef.current = newSocket;

      // Marca como conectado mesmo se o WebSocket falhar, pois a API HTTP funciona independente.
      setTimeout(() => {
        if (!wsConnected) {
          setIsConnected(true); // API HTTP está disponível
        }
      }, 2000);
    } catch (err) {
      console.error('Chat socket error:', err);
      setIsConnected(true); // API HTTP ainda pode funcionar
    }
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    const { gatewayUrl, token } = connectionRef.current ?? (await getStoredConnection());

    // Envia via WebSocket se conectado.
    if (socketRef.current?.connected) {
      socketRef.current.emit('chat:send', { content, timestamp: new Date().toISOString() });
      setIsTyping(true);
      return;
    }

    // Fallback: envia via HTTP REST (/v1/chat/completions).
    setIsTyping(true);
    try {
      const response = await sendChatMessage(
        {
          model: 'omniroute/free',
          messages: [
            ...messages.map(m => ({ role: m.role, content: m.content })),
            { role: 'user', content },
          ],
        },
        { gatewayUrl, token },
      );

      const assistantContent = response.choices?.[0]?.message?.content || 'Sem resposta do agente.';
      const assistantMessage: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: assistantContent,
        createdAt: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    } catch (err) {
      console.error('Chat HTTP error:', err);
      setIsTyping(false);
    }
  }, [messages]);

  const clear = useCallback(() => {
    setMessages([]);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      connect();
    }, 0);
    return () => {
      clearTimeout(t);
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    messages,
    isConnected,
    isTyping,
    sendMessage,
    clear,
    connect,
    disconnect,
  };
}