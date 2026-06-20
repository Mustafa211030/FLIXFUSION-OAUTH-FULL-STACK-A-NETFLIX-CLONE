import { Outlet } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

// FlixFusion: shared chrome (navbar + footer) wrapping every authenticated
// page via React Router's <Outlet />, instead of importing <Navbar> into
// every single page component individually.
const AppShell = () => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default AppShell;
