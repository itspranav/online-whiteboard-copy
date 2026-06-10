import { useState } from 'react';
import { X, Copy, Check, Link, Eye, Pencil } from 'lucide-react';

export default function SharePanel({ editToken, viewToken, onClose }) {
  const editUrl = `${window.location.origin}/b/${editToken}`;
  const viewUrl = `${window.location.origin}/v/${viewToken}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-100">
          <h2 className="text-lg font-semibold text-surface-800">Share Board</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <LinkRow
            icon={<Pencil size={16} />}
            label="Edit Link"
            sublabel="Full editing access"
            url={editUrl}
            accent="blue"
          />
          <LinkRow
            icon={<Eye size={16} />}
            label="View-Only Link"
            sublabel="Read-only access"
            url={viewUrl}
            accent="emerald"
          />
        </div>
      </div>
    </div>
  );
}

function LinkRow({ icon, label, sublabel, url, accent }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const colorMap = {
    blue: {
      iconBg: 'bg-blue-50',
      iconText: 'text-blue-600',
      btn: copied
        ? 'bg-emerald-500 text-white'
        : 'bg-blue-500 hover:bg-blue-600 text-white',
    },
    emerald: {
      iconBg: 'bg-emerald-50',
      iconText: 'text-emerald-600',
      btn: copied
        ? 'bg-emerald-500 text-white'
        : 'bg-emerald-500 hover:bg-emerald-600 text-white',
    },
  };

  const c = colorMap[accent];

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className={`w-7 h-7 rounded-lg ${c.iconBg} ${c.iconText} flex items-center justify-center`}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold text-surface-800">{label}</p>
          <p className="text-xs text-surface-400">{sublabel}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-surface-50 border border-surface-200 rounded-lg px-3 py-2 text-xs text-surface-600 font-mono truncate">
          {url}
        </div>
        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${c.btn}`}
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  );
}
