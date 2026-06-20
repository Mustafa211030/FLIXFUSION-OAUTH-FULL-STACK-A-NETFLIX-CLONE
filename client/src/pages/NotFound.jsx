import { Link } from 'react-router-dom';
import Logo from '../components/common/Logo.jsx';

const NotFound = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-6">
    <Logo className="h-8 mb-8" />
    <h1 className="text-6xl font-black mb-4">404</h1>
    <p className="text-flix-muted mb-8">This page doesn't exist — even our catalog has limits.</p>
    <Link to="/browse" className="px-5 py-2.5 rounded-md bg-flix-gradient text-white font-medium hover:opacity-90 transition">
      Back to Browse
    </Link>
  </div>
);

export default NotFound;
