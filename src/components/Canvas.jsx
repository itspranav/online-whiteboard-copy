import { useRef, useEffect, useCallback, useState } from 'react';

const STROKE_WIDTH = 3;
const ERASER_RADIUS = 16;

export default function Canvas({
  strokes,
  activeTool,
  activeColor,
  onStrokeComplete,
  onEraseComplete,
  disabled,
}) {
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const isDrawing = useRef(false);
  const currentPoints = useRef([]);
  const erasePoints = useRef([]);
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

  // Setup canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const updateSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      contextRef.current = ctx;
      setCanvasSize({ width, height });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Redraw all strokes when strokes array changes
  useEffect(() => {
    const ctx = contextRef.current;
    if (!ctx) return;
    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);

    for (const stroke of strokes) {
      drawStroke(ctx, stroke);
    }
  }, [strokes, canvasSize]);

  const drawStroke = (ctx, stroke) => {
    if (stroke.points.length < 2) return;
    ctx.beginPath();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = STROKE_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    ctx.stroke();
  };

  const getPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  };

  const handleStart = useCallback(
    (e) => {
      if (disabled || !activeTool) return;
      e.preventDefault();
      isDrawing.current = true;
      const pos = getPos(e);

      if (activeTool === 'pen') {
        currentPoints.current = [pos];
        const ctx = contextRef.current;
        ctx.beginPath();
        ctx.strokeStyle = activeColor;
        ctx.lineWidth = STROKE_WIDTH;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(pos.x, pos.y);
      } else if (activeTool === 'eraser') {
        erasePoints.current = [pos];
      }
    },
    [disabled, activeTool, activeColor]
  );

  const handleMove = useCallback(
    (e) => {
      if (!isDrawing.current || disabled || !activeTool) return;
      e.preventDefault();
      const pos = getPos(e);

      if (activeTool === 'pen') {
        currentPoints.current.push(pos);
        const ctx = contextRef.current;
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
      } else if (activeTool === 'eraser') {
        erasePoints.current.push(pos);
      }
    },
    [disabled, activeTool]
  );

  const handleEnd = useCallback(
    (e) => {
      if (!isDrawing.current || disabled || !activeTool) return;
      e.preventDefault();
      isDrawing.current = false;

      if (activeTool === 'pen' && currentPoints.current.length >= 2) {
        onStrokeComplete({
          points: currentPoints.current,
          color: activeColor,
        });
        currentPoints.current = [];
      } else if (activeTool === 'eraser' && erasePoints.current.length > 0) {
        onEraseComplete(erasePoints.current);
        erasePoints.current = [];
      }
    },
    [disabled, activeTool, activeColor, onStrokeComplete, onEraseComplete]
  );

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 ${
        disabled
          ? 'cursor-default'
          : activeTool === 'eraser'
          ? 'cursor-cell'
          : 'cursor-crosshair'
      }`}
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
    />
  );
}
