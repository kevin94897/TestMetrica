import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useThemeStore } from './store/useThemeStore.js';
import { useAuthStore } from './store/useAuthStore.js';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Header from './components/Header.jsx';
import Toast from './components/Toast.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import DetailPage from './pages/DetailPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';

function Layout({ children }) {
  return (
    <div className="app">
      <Header />
      <main className="main">{children}</main>
      <Toast />
    </div>
  );
}

export default function App() {
  const theme = useThemeStore((s) => s.theme);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    AOS.init({ duration: 550, easing: 'ease-out-cubic', once: true, offset: 30 });
  }, []);

  useEffect(() => {
    AOS.refreshHard();
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <Home />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pokemon/:id"
        element={
          <ProtectedRoute>
            <Layout>
              <DetailPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/historial"
        element={
          <ProtectedRoute>
            <Layout>
              <HistoryPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
