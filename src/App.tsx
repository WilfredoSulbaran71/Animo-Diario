
import { useEffect, useState, type ReactNode } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { AuthScreen } from './components/AuthScreen';
import { HeaderBar } from './components/HeaderBar';
import { MoodSelectionScreen } from './components/MoodSelectionScreen';
import { MotivationScreen } from './components/MotivationScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WelcomeScreen } from './components/WelcomeScreen';

import { LandingPage } from './pages/LandingPage';
import { AdminPage } from './pages/AdminPage';

import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';

import { MOOD_OPTIONS } from './data/moods';
import type { MoodId, ScreenStep } from './types/mood';

import { pickRandomUnseenQuoteIndex } from './utils/motivation';
import {
  getStoredLastMood,
  saveLastMood,
} from './utils/storage';

function LoadingScreen({ message }: { message: string }) {
  return (
    <div className="app-shell">
      <main className="main-stage">
        <p role="status">{message}</p>
      </main>
    </div>
  );
}

function getRedirectPath(state: unknown): string | null {
  if (
    typeof state !== 'object' ||
    state === null ||
    !('from' in state)
  ) {
    return null;
  }

  const from = state.from;

  if (
    typeof from !== 'string' ||
    !from.startsWith('/') ||
    from.startsWith('//')
  ) {
    return null;
  }

  return from;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen message="Verificando tu sesión..." />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin, adminLoading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen message="Verificando tu sesión..." />;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (adminLoading) {
    return (
      <LoadingScreen message="Verificando permisos administrativos..." />
    );
  }

  if (!isAdmin) {
    return <Navigate to="/app" replace />;
  }

  return <>{children}</>;
}

function PublicHome() {
  const { user, loading, isAdmin, adminLoading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <LoadingScreen message="Verificando tu sesión..." />;
  }

  if (user && adminLoading) {
    return (
      <LoadingScreen message="Verificando permisos administrativos..." />
    );
  }

  if (user) {
    return <Navigate to={isAdmin ? '/admin' : '/app'} replace />;
  }

  return <LandingPage onLogin={() => navigate('/login')} />;
}

function LoginPage() {
  const {
    user,
    loading,
    isAdmin,
    adminLoading,
  } = useAuth();

  const location = useLocation();

  const requestedRedirect = getRedirectPath(location.state);

  if (loading) {
    return <LoadingScreen message="Verificando tu sesión..." />;
  }

  if (user) {
    if (adminLoading) {
      return (
        <LoadingScreen message="Verificando permisos administrativos..." />
      );
    }

    // El rol administrativo tiene prioridad sobre rutas anteriores.
    const redirectTo = isAdmin
      ? '/admin'
      : requestedRedirect === '/admin'
        ? '/app'
        : requestedRedirect ?? '/app';

    return <Navigate to={redirectTo} replace />;
  }

  return <AuthScreen />;
}

function MoodApp() {
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState<ScreenStep>('welcome');

  const [selectedMoodId, setSelectedMoodId] = useState<MoodId | null>(() =>
    getStoredLastMood()
  );

  const [quoteIndex, setQuoteIndex] = useState<number>(0);

  const [seenQuotesByMood, setSeenQuotesByMood] = useState<
    Partial<Record<MoodId, number[]>>
  >({});

  const userName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : user?.email?.split('@')[0] ?? '';

  useEffect(() => {
    setCurrentStep('welcome');
    setSelectedMoodId(getStoredLastMood());
    setQuoteIndex(0);
    setSeenQuotesByMood({});
  }, [user?.id]);

  const selectedMood =
    MOOD_OPTIONS.find((item) => item.id === selectedMoodId) ??
    MOOD_OPTIONS[0];

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Error al cerrar sesión:', error.message);
    }
  }

  async function handleUpdateName(newName: string) {
    const cleanName = newName.trim();

    if (cleanName.length < 2) {
      return;
    }

    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: cleanName,
      },
    });

    if (error) {
      console.error(
        'No se pudo actualizar el nombre:',
        error.message
      );
    }
  }

  function handleSelectMood(moodId: MoodId) {
    const mood = MOOD_OPTIONS.find((item) => item.id === moodId);

    if (!mood) {
      return;
    }

    const seenForMood = seenQuotesByMood[moodId] ?? [];

    const currentForMood =
      selectedMoodId === moodId ? quoteIndex : null;

    const { nextIndex, updatedSeenIndices } = pickRandomUnseenQuoteIndex(
      mood.quotes.length,
      seenForMood,
      currentForMood
    );

    setSelectedMoodId(moodId);
    saveLastMood(moodId);
    setQuoteIndex(nextIndex);

    setSeenQuotesByMood((prev) => ({
      ...prev,
      [moodId]: updatedSeenIndices,
    }));
  }

  function handleConfirmMood() {
    if (!selectedMoodId) {
      return;
    }

    setCurrentStep('motivation');
  }

  function handleNextQuote() {
    const moodId = selectedMood.id;

    const seenForMood = seenQuotesByMood[moodId] ?? [quoteIndex];

    const { nextIndex, updatedSeenIndices } = pickRandomUnseenQuoteIndex(
      selectedMood.quotes.length,
      seenForMood,
      quoteIndex
    );

    setQuoteIndex(nextIndex);

    setSeenQuotesByMood((prev) => ({
      ...prev,
      [moodId]: updatedSeenIndices,
    }));
  }

  function handleBack() {
    if (currentStep === 'motivation') {
      setCurrentStep('selection');
      return;
    }

    if (currentStep === 'selection') {
      setCurrentStep('welcome');
    }
  }

  return (
    <div className="app-shell">
      <HeaderBar
        currentStep={currentStep}
        onBack={
          currentStep === 'welcome'
            ? undefined
            : handleBack
        }
        onSignOut={handleSignOut}
      />

      <main className="main-stage">
        {currentStep === 'welcome' && (
          <WelcomeScreen
            userName={userName}
            onUpdateName={handleUpdateName}
            onContinue={() => setCurrentStep('selection')}
          />
        )}

        {currentStep === 'selection' && (
          <MoodSelectionScreen
            userName={userName}
            selectedMoodId={selectedMoodId}
            onSelectMood={handleSelectMood}
            onConfirmMood={handleConfirmMood}
          />
        )}

        {currentStep === 'motivation' && (
          <MotivationScreen
            mood={selectedMood}
            quoteIndex={quoteIndex}
            onNextQuote={handleNextQuote}
            onChooseAnotherMood={() => setCurrentStep('selection')}
          />
        )}
      </main>

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  const { recoveryPending } = useAuth();

  // La recuperación tiene prioridad sobre cualquier ruta.
  if (recoveryPending) {
    return <AuthScreen />;
  }

  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />

      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <MoodApp />
          </RequireAuth>
        }
      />

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminPage />
          </RequireAdmin>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
