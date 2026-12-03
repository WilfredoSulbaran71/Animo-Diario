import { useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { MoodSelectionScreen } from './components/MoodSelectionScreen';
import { MotivationScreen } from './components/MotivationScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnboardingScreen } from './components/OnboardingScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { MOOD_OPTIONS } from './data/moods';
import { MoodId, ScreenStep } from './types/mood';
import { pickRandomUnseenQuoteIndex } from './utils/motivation';
import {
  getStoredLastMood,
  getStoredPreferences,
  getStoredUserName,
  saveLastMood,
  saveUserName,
} from './utils/storage';

export default function App() {
  const [userName, setUserName] = useState<string>(() => getStoredUserName() ?? '');
  const [currentStep, setCurrentStep] = useState<ScreenStep>(() =>
    getStoredUserName() ? 'welcome' : 'setup'
  );
  const [selectedMoodId, setSelectedMoodId] = useState<MoodId | null>(() =>
    getStoredLastMood()
  );
  const [quoteIndex, setQuoteIndex] = useState<number>(0);
  const [seenQuotesByMood, setSeenQuotesByMood] = useState<
    Partial<Record<MoodId, number[]>>
  >({});

  // Initialize basic user preferences once on startup if needed
  useState(() => {
    getStoredPreferences();
  });

  const selectedMood =
    MOOD_OPTIONS.find((item) => item.id === selectedMoodId) ?? MOOD_OPTIONS[0];

  function handleCompleteSetup(name: string) {
    const saved = saveUserName(name);
    if (!saved) {
      return;
    }
    setUserName(saved);
    setCurrentStep('welcome');
  }

  function handleUpdateName(newName: string) {
    const saved = saveUserName(newName);
    if (!saved) {
      return;
    }
    setUserName(saved);
  }

  function handleSelectMood(moodId: MoodId) {
    const mood = MOOD_OPTIONS.find((item) => item.id === moodId);
    if (!mood) {
      return;
    }

    const seenForMood = seenQuotesByMood[moodId] ?? [];
    const currentForMood = selectedMoodId === moodId ? quoteIndex : null;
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
          currentStep === 'setup' || currentStep === 'welcome'
            ? undefined
            : handleBack
        }
      />

      <main className="main-stage">
        {currentStep === 'setup' && (
          <OnboardingScreen onComplete={handleCompleteSetup} />
        )}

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
