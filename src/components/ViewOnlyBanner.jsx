import { Eye } from 'lucide-react';

export default function ViewOnlyBanner() {
  return (
    <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-surface-800/80 backdrop-blur-sm text-white text-xs font-medium shadow-lg">
      <Eye size={14} />
      <span>View Only</span>
    </div>
  );
}
