
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { AuthScreen } from './components/AuthScreen';
import { HeaderBar } from './components/HeaderBar';
import {
  MoodHistoryScreen,
  type MoodHistoryEntry,
} from './components/MoodHistoryScreen';
import { MoodSelectionScreen } from './components/MoodSelectionScreen';
import { MotivationScreen } from './components/MotivationScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WelcomeScreen } from './components/WelcomeScreen';

import { LandingPage } from './pages/LandingPage';
import { AdminPage } from './pages/AdminPage';

import { useAuth } from './contexts/AuthContext';
import { supabase } from './lib/supabase';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import { MOOD_OPTIONS } from './data/moods';
import type { MoodId, ScreenStep } from './types/mood';

import { pickRandomUnseenQuoteIndex } from './utils/motivation';
import {
  getStoredLastMood,
  saveLastMood,
} from './utils/storage';

const HISTORY_RETENTION_DAYS = 90;
const HISTORY_PAGE_SIZE = 500;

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
  const reduceMotion = useReducedMotion();
  const { user } = useAuth();
  const userId = user?.id;

  const [currentStep, setCurrentStep] = useState<ScreenStep>('welcome');

  const [selectedMoodId, setSelectedMoodId] = useState<MoodId | null>(() =>
    getStoredLastMood()
  );

  const [quoteIndex, setQuoteIndex] = useState<number>(0);

  const [seenQuotesByMood, setSeenQuotesByMood] = useState<
    Partial<Record<MoodId, number[]>>
  >({});

  const [historyEnabled, setHistoryEnabled] = useState(false);
  const [historyPromptDismissed, setHistoryPromptDismissed] = useState(false);

  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [preferencesSaving, setPreferencesSaving] = useState(false);
  const [preferenceError, setPreferenceError] = useState<string | null>(null);

  const [activitySaveError, setActivitySaveError] = useState<string | null>(null);
  const [currentMoodSaved, setCurrentMoodSaved] = useState(false);
  const [moodSaving, setMoodSaving] = useState(false);

  const [historyEntries, setHistoryEntries] = useState<MoodHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Evita confirmar dos veces la transición a la pantalla de motivación.
  const moodConfirmationRef = useRef(false);

  // Evita insertar registros duplicados por clics repetidos.
  const moodSaveInProgressRef = useRef(false);

  const userName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : user?.email?.split('@')[0] ?? '';

  // Carga la preferencia del historial del usuario autenticado.
  useEffect(() => {
    let isActive = true;

    async function loadPreference() {
      setHistoryEnabled(false);
      setHistoryPromptDismissed(false);
      setPreferencesLoading(true);
      setPreferenceError(null);
      setActivitySaveError(null);

      if (!userId) {
        setPreferencesLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('user_preferences')
          .select('mood_history_enabled')
          .eq('user_id', userId)
          .maybeSingle();

        if (!isActive) {
          return;
        }

        if (error) {
          console.error(
            'Error cargando la preferencia del historial:',
            error.message
          );

          setPreferenceError(
            'No se pudo cargar tu preferencia de historial. Inténtalo nuevamente.'
          );
        } else {
          setHistoryEnabled(data?.mood_history_enabled ?? false);
        }
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error('Error inesperado cargando la preferencia:', error);

        setPreferenceError(
          'No se pudo cargar tu preferencia de historial. Inténtalo nuevamente.'
        );
      } finally {
        if (isActive) {
          setPreferencesLoading(false);
        }
      }
    }

    loadPreference();

    return () => {
      isActive = false;
    };
  }, [userId]);

  // Reinicia la experiencia cuando cambia la cuenta autenticada.
  useEffect(() => {
    setCurrentStep('welcome');
    setSelectedMoodId(getStoredLastMood());
    setQuoteIndex(0);
    setSeenQuotesByMood({});
    setHistoryEntries([]);
    setHistoryPromptDismissed(false);
    setCurrentMoodSaved(false);
    setMoodSaving(false);
    setActivitySaveError(null);

    moodConfirmationRef.current = false;
    moodSaveInProgressRef.current = false;
  }, [userId]);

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

  // Activa la función de historial, pero no registra ningún estado.
  async function handleEnableHistory() {
    if (
      !userId ||
      preferencesLoading ||
      preferencesSaving ||
      historyEnabled
    ) {
      return;
    }

    setPreferencesSaving(true);
    setPreferenceError(null);

    try {
      const { error } = await supabase
        .from('user_preferences')
        .upsert(
          {
            user_id: userId,
            mood_history_enabled: true,
          },
          {
            onConflict: 'user_id',
          }
        );

      if (error) {
        console.error(
          'Error activando el historial:',
          error.message
        );

        setPreferenceError(
          'No se pudo activar el historial. Inténtalo nuevamente.'
        );

        return;
      }

      setHistoryEnabled(true);
      setHistoryPromptDismissed(false);
      setActivitySaveError(null);
    } catch (error) {
      console.error('Error inesperado activando el historial:', error);

      setPreferenceError(
        'Ocurrió un problema al activar tu historial. Inténtalo nuevamente.'
      );
    } finally {
      setPreferencesSaving(false);
    }
  }

  // Guarda exclusivamente el estado que el usuario confirma.
  async function handleSaveMood() {
    if (
      !userId ||
      !selectedMoodId ||
      !historyEnabled ||
      currentMoodSaved ||
      moodSaveInProgressRef.current
    ) {
      return;
    }

    moodSaveInProgressRef.current = true;
    setMoodSaving(true);
    setActivitySaveError(null);

    try {
      const { error } = await supabase
        .from('mood_entries')
        .insert({
          id: crypto.randomUUID(),
          user_id: userId,
          mood_id: selectedMoodId,
          occurred_at: new Date().toISOString(),
        });

      if (error) {
        console.error(
          'No se pudo guardar el estado de ánimo:',
          error.message
        );

        setActivitySaveError(
          'No se pudo guardar este estado de ánimo. Puedes intentarlo nuevamente.'
        );

        return;
      }

      setCurrentMoodSaved(true);
    } catch (error) {
      console.error('Error inesperado guardando el estado de ánimo:', error);

      setActivitySaveError(
        'Ocurrió un problema al guardar este estado. Puedes intentarlo nuevamente.'
      );
    } finally {
      moodSaveInProgressRef.current = false;
      setMoodSaving(false);
    }
  }

  // Carga todos los registros del periodo de retención, sin límite de 100.
  async function loadMoodHistory() {
    if (!userId || !historyEnabled) {
      return;
    }

    setHistoryLoading(true);
    setHistoryError(null);

    try {
      const cutoffDate = new Date(
        Date.now() - HISTORY_RETENTION_DAYS * 24 * 60 * 60 * 1000
      ).toISOString();

      const allEntries: MoodHistoryEntry[] = [];
      let from = 0;

      while (true) {
        const { data, error } = await supabase
          .from('mood_entries')
          .select('id, mood_id, occurred_at')
          .eq('user_id', userId)
          .gte('occurred_at', cutoffDate)
          .order('occurred_at', { ascending: true })
          .order('id', { ascending: true })
          .range(from, from + HISTORY_PAGE_SIZE - 1);

        if (error) {
          throw error;
        }

        const page = (data ?? []) as MoodHistoryEntry[];

        allEntries.push(...page);

        if (page.length < HISTORY_PAGE_SIZE) {
          break;
        }

        from += HISTORY_PAGE_SIZE;
      }

      setHistoryEntries(allEntries);
    } catch (error) {
      console.error('Error cargando el historial de ánimo:', error);

      setHistoryError(
        'No se pudo cargar tu historial. Comprueba tu conexión e inténtalo nuevamente.'
      );
    } finally {
      setHistoryLoading(false);
    }
  }

  async function handleOpenHistory() {
    if (!historyEnabled) {
      return;
    }

    setCurrentStep('history');
    await loadMoodHistory();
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

    // Una nueva selección requiere una nueva decisión de guardado.
    setCurrentMoodSaved(false);
    setActivitySaveError(null);
    moodConfirmationRef.current = false;

    setSeenQuotesByMood((previous) => ({
      ...previous,
      [moodId]: updatedSeenIndices,
    }));
  }

  function handleConfirmMood(moodIdOverride?: MoodId) {
    const moodIdToConfirm = moodIdOverride ?? selectedMoodId;

    if (!moodIdToConfirm || moodConfirmationRef.current) {
      return;
    }

    moodConfirmationRef.current = true;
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

    setSeenQuotesByMood((previous) => ({
      ...previous,
      [moodId]: updatedSeenIndices,
    }));
  }

  function handleBack() {
    if (currentStep === 'history') {
      setCurrentStep('motivation');
      return;
    }

    if (currentStep === 'motivation') {
      moodConfirmationRef.current = false;
      setCurrentMoodSaved(false);
      setActivitySaveError(null);
      setCurrentStep('selection');
      return;
    }

    if (currentStep === 'selection') {
      setCurrentStep('welcome');
    }
  }

  function handleStartSelection() {
    moodConfirmationRef.current = false;
    setCurrentStep('selection');
  }

  function handleChooseAnotherMood() {
    moodConfirmationRef.current = false;
    setCurrentMoodSaved(false);
    setActivitySaveError(null);
    setCurrentStep('selection');
  }

  function handleDismissHistoryPrompt() {
    setHistoryPromptDismissed(true);
    setPreferenceError(null);
  }

  function handleReopenHistoryPrompt() {
    setHistoryPromptDismissed(false);
    setPreferenceError(null);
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
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentStep}
            className="w-full flex-1 flex flex-col"
            initial={reduceMotion ? false : { opacity: 0, y: 18, filter: 'blur(4px)' }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -10, filter: 'blur(3px)' }}
            transition={{ duration: reduceMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
        {currentStep === 'welcome' && (
          <WelcomeScreen
            userName={userName}
            onUpdateName={handleUpdateName}
            onContinue={handleStartSelection}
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
            onChooseAnotherMood={handleChooseAnotherMood}
            historyEnabled={historyEnabled}
            historyPromptDismissed={historyPromptDismissed}
            preferencesLoading={preferencesLoading}
            preferencesSaving={preferencesSaving}
            preferenceError={preferenceError}
            activitySaveError={activitySaveError}
            currentMoodSaved={currentMoodSaved}
            moodSaving={moodSaving}
            onSaveMood={handleSaveMood}
            onEnableHistory={handleEnableHistory}
            onDismissHistoryPrompt={handleDismissHistoryPrompt}
            onReopenHistoryPrompt={handleReopenHistoryPrompt}
            onOpenHistory={handleOpenHistory}
          />
        )}

        {currentStep === 'history' && (
          <MoodHistoryScreen
            entries={historyEntries}
            loading={historyLoading}
            error={historyError}
            onRetry={loadMoodHistory}
            onBack={handleBack}
          />
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  const { recoveryPending } = useAuth();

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
