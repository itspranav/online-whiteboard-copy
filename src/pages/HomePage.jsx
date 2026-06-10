import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    async function create() {
      try {
        const res = await fetch('/api/boards', { method: 'POST' });
        const data = await res.json();
        navigate(`/b/${data.editToken}`, { replace: true });
      } catch {
        // retry after brief delay
        setTimeout(create, 1000);
      }
    }
    create();
  }, [navigate]);

  return (
    <div className="flex items-center justify-center h-screen bg-surface-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-4 border-surface-300 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-surface-500 font-medium">Creating your whiteboard…</p>
      </div>
    </div>
  );
}
