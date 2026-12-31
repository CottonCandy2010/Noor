import { useNavigate } from 'react-router-dom';
import { FollowAlong } from './NamazWorld.jsx';
import { WUDHU_STEPS, SALAH_STEPS } from '../data/worship.js';

export function Wudhu() {
  const navigate = useNavigate();
  return <FollowAlong title="Wudhu" steps={WUDHU_STEPS} closing={true} onBack={() => navigate('/app/namaz')} />;
}

export function Salah() {
  const navigate = useNavigate();
  return <FollowAlong title="Salah — One Rak'ah" steps={SALAH_STEPS} closing={false} onBack={() => navigate('/app/namaz')} />;
}
