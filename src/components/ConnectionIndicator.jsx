import { Wifi, WifiOff, Loader2 } from 'lucide-react';

export default function ConnectionIndicator({ state }) {
  const config = {
    connecting: {
      icon: <Loader2 size={14} className="animate-spin" />,
      text: 'Connecting',
      bg: 'bg-amber-50 border-amber-200',
      textColor: 'text-amber-700',
    },
    connected: {
      icon: <Wifi size={14} />,
      text: 'Connected',
      bg: 'bg-emerald-50 border-emerald-200',
      textColor: 'text-emerald-700',
    },
    reconnecting: {
      icon: <WifiOff size={14} />,
      text: 'Reconnecting',
      bg: 'bg-red-50 border-red-200',
      textColor: 'text-red-700',
    },
  };

  const c = config[state] || config.connecting;

  return (
    <div className={`absolute top-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full border ${c.bg} ${c.textColor} text-xs font-medium shadow-sm`}>
      {c.icon}
      <span>{c.text}</span>
    </div>
  );
}
