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

export function useTerminal() {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const connect = useCallback(async () => {
    try {
      const { gatewayUrl, token } = await getStoredConnection();

      const newSocket = io(gatewayUrl, {
        auth: token ? { token } : undefined,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
        console.log('Terminal socket connected');
      });

      newSocket.on('disconnect', () => {
        setIsConnected(false);
      });

      newSocket.on('terminal:output', (line: TerminalLine) => {
        setLines(prev => [...prev, line]);
      });

      newSocket.on('terminal:clear', () => {
        setLines([]);
      });

      socketRef.current = newSocket;
    } catch (err) {
      console.error('Terminal socket error:', err);
    }
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const sendCommand = useCallback((text: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('terminal:command', { text, timestamp: new Date().toISOString() });
    }
  }, []);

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