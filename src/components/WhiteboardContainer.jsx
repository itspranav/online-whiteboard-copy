import { useState, useRef, useCallback, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import Canvas from './Canvas';
import Toolbar from './Toolbar';
import ConnectionIndicator from './ConnectionIndicator';
import SharePanel from './SharePanel';
import ClearConfirmDialog from './ClearConfirmDialog';
import ErrorState from './ErrorState';
import ViewOnlyBanner from './ViewOnlyBanner';

const COLORS = [
  { name: 'Black', value: '#1e293b' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Teal', value: '#14b8a6' },
];

export default function WhiteboardContainer({ token, mode }) {
  const [strokes, setStrokes] = useState([]);
  const [activeTool, setActiveTool] = useState('pen');
  const [activeColor, setActiveColor] = useState(COLORS[0].value);
  const [showShare, setShowShare] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const [boardInfo, setBoardInfo] = useState(null);
  const strokesRef = useRef([]);

  const { connectionState, boardAccess, boardError, send, setHandlers } = useWebSocket(token);

  const isEditor = boardAccess === 'edit';
  const isConnected = connectionState === 'connected';

  // Fetch board info for share panel
  useEffect(() => {
    if (isEditor) {
      fetch(`/api/boards/${token}`)
        .then((r) => r.json())
        .then((data) => setBoardInfo(data))
        .catch(() => {});
    }
  }, [token, isEditor]);

  const handleInit = useCallback((initialStrokes) => {
    strokesRef.current = initialStrokes;
    setStrokes([...initialStrokes]);
  }, []);

  const handleStroke = useCallback((stroke) => {
    strokesRef.current = [...strokesRef.current, stroke];
    setStrokes([...strokesRef.current]);
  }, []);

  const handleErase = useCallback((removedIds) => {
    const removed = new Set(removedIds);
    strokesRef.current = strokesRef.current.filter((s) => !removed.has(s.id));
    setStrokes([...strokesRef.current]);
  }, []);

  const handleClear = useCallback(() => {
    strokesRef.current = [];
    setStrokes([]);
  }, []);

  useEffect(() => {
    setHandlers({
      onInit: handleInit,
      onStroke: handleStroke,
      onErase: handleErase,
      onClear: handleClear,
    });
  }, [setHandlers, handleInit, handleStroke, handleErase, handleClear]);

  const onStrokeComplete = useCallback(
    (stroke) => {
      stroke.id = crypto.randomUUID?.() || Math.random().toString(36).slice(2);
      strokesRef.current = [...strokesRef.current, stroke];
      setStrokes([...strokesRef.current]);
      send({ type: 'stroke', stroke });
    },
    [send]
  );

  const onEraseComplete = useCallback(
    (erasePath) => {
      send({ type: 'erase', erasePath });
    },
    [send]
  );

  const onClearConfirm = useCallback(() => {
    setShowClear(false);
    send({ type: 'clear' });
    strokesRef.current = [];
    setStrokes([]);
  }, [send]);

  if (boardError) {
    return <ErrorState />;
  }

  if (!boardAccess) {
    return (
      <div className="flex items-center justify-center h-screen bg-surface-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-surface-300 border-t-blue-500 rounded-full animate-spin" />
          <p className="text-surface-500 font-medium">Connecting to board…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen bg-white overflow-hidden">
      <Canvas
        strokes={strokes}
        activeTool={isEditor && isConnected ? activeTool : null}
        activeColor={activeColor}
        onStrokeComplete={onStrokeComplete}
        onEraseComplete={onEraseComplete}
        disabled={!isEditor || !isConnected}
      />

      {isEditor && (
        <Toolbar
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          activeColor={activeColor}
          setActiveColor={setActiveColor}
          colors={COLORS}
          onClear={() => setShowClear(true)}
          onShare={() => setShowShare(true)}
          disabled={!isConnected}
        />
      )}

      {!isEditor && <ViewOnlyBanner />}

      <ConnectionIndicator state={connectionState} />

      {showShare && boardInfo && (
        <SharePanel
          editToken={boardInfo.editToken}
          viewToken={boardInfo.viewToken}
          onClose={() => setShowShare(false)}
        />
      )}

      {showClear && (
        <ClearConfirmDialog
          onConfirm={onClearConfirm}
          onCancel={() => setShowClear(false)}
        />
      )}
    </div>
  );
}
