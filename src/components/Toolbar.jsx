import { Pencil, Eraser, Trash2, Share2 } from 'lucide-react';

export default function Toolbar({
  activeTool,
  setActiveTool,
  activeColor,
  setActiveColor,
  colors,
  onClear,
  onShare,
  disabled,
}) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
      <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-surface-200/60 px-3 py-2.5">
        {/* Drawing Tools */}
        <div className="flex items-center gap-1 pr-2 border-r border-surface-200">
          <ToolButton
            icon={<Pencil size={18} />}
            active={activeTool === 'pen'}
            onClick={() => setActiveTool('pen')}
            disabled={disabled}
            tooltip="Pen"
          />
          <ToolButton
            icon={<Eraser size={18} />}
            active={activeTool === 'eraser'}
            onClick={() => setActiveTool('eraser')}
            disabled={disabled}
            tooltip="Eraser"
          />
        </div>

        {/* Color Palette */}
        <div className="flex items-center gap-1 px-2 border-r border-surface-200">
          {colors.map((c) => (
            <button
              key={c.value}
              className={`w-6 h-6 rounded-full transition-all duration-150 flex-shrink-0 ${
                activeColor === c.value
                  ? 'ring-2 ring-offset-2 ring-blue-500 scale-110'
                  : 'hover:scale-110'
              } ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
              style={{ backgroundColor: c.value }}
              onClick={() => setActiveColor(c.value)}
              title={c.name}
              disabled={disabled}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 pl-2">
          <ToolButton
            icon={<Trash2 size={18} />}
            onClick={onClear}
            disabled={disabled}
            tooltip="Clear Board"
            variant="danger"
          />
          <ToolButton
            icon={<Share2 size={18} />}
            onClick={onShare}
            tooltip="Share"
          />
        </div>
      </div>
    </div>
  );
}

function ToolButton({ icon, active, onClick, disabled, tooltip, variant }) {
  return (
    <button
      className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150 ${
        active
          ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
          : variant === 'danger'
          ? 'text-surface-500 hover:text-red-500 hover:bg-red-50'
          : 'text-surface-500 hover:text-surface-800 hover:bg-surface-100'
      } ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
      onClick={onClick}
      disabled={disabled}
      title={tooltip}
    >
      {icon}
    </button>
  );
}
