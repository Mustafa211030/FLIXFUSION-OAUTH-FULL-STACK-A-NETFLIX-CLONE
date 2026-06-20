import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import AppShell from '../components/layout/AppShell.jsx';
import Spinner from '../components/common/Spinner.jsx';

// FlixFusion: route-level code splitting (Step 16) — each page becomes
// its own JS chunk, downloaded only when the user actually navigates
// there. Without this, a first-time visitor's very first page load would
// ship the ENTIRE app — Browse, Search, MyList, ProfileSelect — in one
// bundle, even though they only ever see Login at that point.
const Login = lazy(() => import('../pages/Login.jsx'));
const ProfileSelect = lazy(() => import('../pages/ProfileSelect.jsx'));
const Browse = lazy(() => import('../pages/Browse.jsx'));
const Search = lazy(() => import('../pages/Search.jsx'));
const MyList = lazy(() => import('../pages/MyList.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

const PageFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <Spinner size={32} />
  </div>
);

const AppRouter = () => (
  <Suspense fallback={<PageFallback />}>
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/profiles" element={<ProfileSelect />} />
      </Route>

      <Route element={<ProtectedRoute requireProfile />}>
        <Route element={<AppShell />}>
          <Route path="/browse" element={<Browse />} />
          <Route path="/search" element={<Search />} />
          <Route path="/my-list" element={<MyList />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/browse" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default AppRouter;
