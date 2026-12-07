import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import * as SecureStore from 'expo-secure-store';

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
      const gatewayUrl = await SecureStore.getItemAsync('gateway_url') || 'http://127.0.0.1:20128';
      const token = await SecureStore.getItemAsync('auth_token');

      const newSocket = io(gatewayUrl, {
        auth: { token },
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
    connect();
    return () => disconnect();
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

  const connect = useCallback(async () => {
    try {
      const gatewayUrl = await SecureStore.getItemAsync('gateway_url') || 'http://127.0.0.1:20128';
      const token = await SecureStore.getItemAsync('auth_token');

      const newSocket = io(gatewayUrl, {
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      newSocket.on('connect', () => {
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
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
    } catch (err) {
      console.error('Chat socket error:', err);
    }
  }, []);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    }
  }, []);

  const sendMessage = useCallback((content: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('chat:send', { content, timestamp: new Date().toISOString() });
      setIsTyping(true);
    }
  }, []);

  const clear = useCallback(() => {
    setMessages([]);
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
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