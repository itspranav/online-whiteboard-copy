import { useParams } from 'react-router-dom';
import WhiteboardContainer from '../components/WhiteboardContainer';

export default function ViewPage() {
  const { token } = useParams();
  return <WhiteboardContainer token={token} mode="view" />;
}
