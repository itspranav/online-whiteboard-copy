import { AlertTriangle } from 'lucide-react';

export default function ErrorState() {
  return (
    <div className="flex items-center justify-center h-screen bg-surface-50">
      <div className="flex flex-col items-center gap-4 text-center px-6">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-surface-800">Board Not Found</h1>
        <p className="text-surface-500 max-w-md">
          This board doesn't exist or the link is invalid. Please check the URL and try again.
        </p>
        <a
          href="/"
          className="mt-2 px-6 py-2.5 rounded-xl bg-blue-500 text-white font-medium text-sm hover:bg-blue-600 transition-colors shadow-md shadow-blue-500/25"
        >
          Create New Board
        </a>
      </div>
    </div>
  );
}
