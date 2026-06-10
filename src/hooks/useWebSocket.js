import { useEffect, useRef, useState, useCallback } from 'react';

export function useWebSocket(token) {
  const wsRef = useRef(null);
  const [connectionState, setConnectionState] = useState('connecting');
  const [boardAccess, setBoardAccess] = useState(null);
  const [boardError, setBoardError] = useState(false);
  const handlersRef = useRef({});
  const reconnectTimeoutRef = useRef(null);
  const tokenRef = useRef(token);

  tokenRef.current = token;

  const setHandlers = useCallback((handlers) => {
    handlersRef.current = handlers;
  }, []);

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState <= 1) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnectionState('connected');
      ws.send(JSON.stringify({ type: 'join', token: tokenRef.current }));
    };

    ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'error') {
        setBoardError(true);
        return;
      }

      if (msg.type === 'init') {
        setBoardAccess(msg.access);
        handlersRef.current.onInit?.(msg.strokes);
        return;
      }

      if (msg.type === 'stroke') {
        handlersRef.current.onStroke?.(msg.stroke);
        return;
      }

      if (msg.type === 'erase') {
        handlersRef.current.onErase?.(msg.removedIds);
        return;
      }

      if (msg.type === 'clear') {
        handlersRef.current.onClear?.();
        return;
      }
    };

    ws.onclose = () => {
      setConnectionState('reconnecting');
      reconnectTimeoutRef.current = setTimeout(() => {
        connect();
      }, 2000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
      }
    };
  }, [connect]);

  const send = useCallback((msg) => {
    if (wsRef.current && wsRef.current.readyState === 1) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  return { connectionState, boardAccess, boardError, send, setHandlers };
}
