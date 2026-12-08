import { useCallback, useEffect, useRef, useState } from 'react';

import { listSessions } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { type JarvisSession } from '@/lib/mock-data';

type RawSession = {
  sessionId: string;
  createdAt?: number;
  lastActive?: number;
  requestCount?: number;
  connectionId?: string;
  ageMs?: number;
  [key: string]: unknown;
};

function formatTime(ms?: number): string {
  if (!ms) return '—';
  const d = new Date(ms);
  const dTime = d.getTime();
  const now = Date.now();
  const diff = Math.max(0, now - dTime);
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${minutes}min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return 'ontem';
}

function inferStatus(raw: RawSession): JarvisSession['status'] {
  const age = (raw.ageMs as number | undefined) ?? (raw.lastActive ? Date.now() - raw.lastActive : Infinity);
  const recent = age < 30 * 60 * 1000; // ativa se houve atividade nos últimos 30 min
  const hasRequests = (raw.requestCount ?? 0) > 0;
  return recent && hasRequests ? 'ativa' : 'concluída';
}

function mapRawSession(raw: RawSession): JarvisSession {
  const shortId = raw.sessionId.replace(/^ext:/, '').slice(-8);
  return {
    id: raw.sessionId,
    title: `Sessão ${shortId}`,
    project: raw.connectionId ? `Conexão ${raw.connectionId.slice(0, 8)}` : 'OmniRoute',
    time: formatTime(raw.lastActive ?? raw.createdAt),
    status: inferStatus(raw),
    icon: 'code-slash-outline',
  };
}

export function useSessions() {
  const { gatewayUrl, token } = useAuth();
  const [sessions, setSessions] = useState<JarvisSession[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const raw = await listSessions({ gatewayUrl, token });
      const mapped = ((raw.sessions || []) as unknown as RawSession[]).map(mapRawSession);
      if (mountedRef.current) {
        setSessions(mapped);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao carregar sessões.';
      if (mountedRef.current) {
        setError(message);
        setSessions([]);
      }
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [gatewayUrl, token]);

  useEffect(() => {
    mountedRef.current = true;
    const timer = setTimeout(() => {
      void loadSessions();
    }, 0);
    return () => {
      clearTimeout(timer);
      mountedRef.current = false;
    };
  }, [loadSessions]);

  const refresh = useCallback(() => {
    void loadSessions();
  }, [loadSessions]);

  return { sessions, isLoading, error, refresh };
}
