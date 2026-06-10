import { useParams } from 'react-router-dom';
import WhiteboardContainer from '../components/WhiteboardContainer';

export default function BoardPage() {
  const { token } = useParams();
  return <WhiteboardContainer token={token} mode="edit" />;
}
