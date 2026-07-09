'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './api';

export function useSocket(onEvent?: (event: string, payload: unknown) => void) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const token = window.localStorage.getItem('taskflow_token');
    if (!token) return;

    const socketUrl = API_BASE_URL.replace('/api/v1', '');
    const socket = io(`${socketUrl}/realtime`, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    const events = ['notification:new', 'task:created', 'task:updated', 'task:comment'];
    events.forEach((event) => {
      socket.on(event, (payload) => onEvent?.(event, payload));
    });

    return () => {
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return socketRef;
}
