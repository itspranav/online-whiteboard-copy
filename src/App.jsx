import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BoardPage from './pages/BoardPage';
import ViewPage from './pages/ViewPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/b/:token" element={<BoardPage />} />
      <Route path="/v/:token" element={<ViewPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
