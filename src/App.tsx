import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PremiumAuthPage } from './components/Auth/PremiumAuthPage';
import { Dashboard } from './components/Dashboard/Dashboard';
import { SettingsPage } from './components/Settings/SettingsPage';
import { LoadingScreen } from './components/LoadingScreen';


function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'settings'>('dashboard');

  useEffect(() => {
    const path = window.location.pathname;
    if (path.includes('settings')) {
      setCurrentPage('settings');
    } else {
      setCurrentPage('dashboard');
    }

    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.includes('settings')) {
        setCurrentPage('settings');
      } else {
        setCurrentPage('dashboard');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <PremiumAuthPage />;
  }

  if (currentPage === 'settings') {
    return (
      <SettingsPage
        onBack={() => {
          window.history.pushState({}, '', '/');
          setCurrentPage('dashboard');
        }}
      />
    );
  }

  return <Dashboard />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
