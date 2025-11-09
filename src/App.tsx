import { useState } from 'react';
import { AuthProvider, useAuth } from './components/AuthContext';
import { Login } from './components/Login';
import { Signup } from './components/Signup';
import { Homepage } from './components/Homepage';
import { BookingPage } from './components/BookingPage';
import { MyBookings } from './components/MyBookings';

type View = 'login' | 'signup' | 'home' | 'booking' | 'my-bookings';

function AppContent() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<View>('login');
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, show login/signup
  if (!user) {
    if (view === 'signup') {
      return <Signup onSwitchToLogin={() => setView('login')} />;
    }
    return <Login onSwitchToSignup={() => setView('signup')} />;
  }

  // User is logged in, show appropriate view
  if (view === 'booking' && selectedCategory) {
    return (
      <BookingPage
        category={selectedCategory}
        onBack={() => setView('home')}
      />
    );
  }

  if (view === 'my-bookings') {
    return <MyBookings onBack={() => setView('home')} />;
  }

  // Default: show homepage
  return (
    <Homepage
      onSelectCategory={(category) => {
        setSelectedCategory(category);
        setView('booking');
      }}
      onViewBookings={() => setView('my-bookings')}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
