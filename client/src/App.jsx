import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProfileProvider } from './context/ProfileContext.jsx';
import { WatchlistProvider } from './context/WatchlistContext.jsx';
import AppRouter from './routes/AppRouter.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';

// FlixFusion: provider nesting order is NOT arbitrary. ProfileProvider
// reads auth status internally (via useAuth), and WatchlistProvider
// reads the active profile id internally (via useProfiles). A provider
// can only see contexts that wrap it from OUTSIDE — so the order here
// mirrors the real dependency chain: Auth -> Profile -> Watchlist.
const App = () => (
  <ErrorBoundary>
    <BrowserRouter>
      <AuthProvider>
        <ProfileProvider>
          <WatchlistProvider>
            <Toaster
              position="top-right"
              toastOptions={{ style: { background: '#1f1c2c', color: '#f5f3fa' } }}
            />
            <AppRouter />
          </WatchlistProvider>
        </ProfileProvider>
      </AuthProvider>
    </BrowserRouter>
  </ErrorBoundary>
);

export default App;
