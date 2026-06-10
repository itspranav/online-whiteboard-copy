import { AlertTriangle } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex items-center justify-center h-screen bg-surface-50">
      <div className="flex flex-col items-center gap-4 text-center px-6">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-surface-800">Page Not Found</h1>
        <p className="text-surface-500 max-w-md">
          The page you're looking for doesn't exist. Check the URL and try again.
        </p>
      </div>
    </div>
  );
}
