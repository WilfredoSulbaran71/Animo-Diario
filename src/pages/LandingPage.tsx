import { HeroSection } from '../components/landing/HeroSection';
import { MoodIntroduction } from '../components/landing/MoodIntroduction';
import { HowItWorks } from '../components/landing/HowItWorks';
import { PhilosophySection } from '../components/landing/PhilosophySection';
import { GiftCardSection } from '../components/landing/GiftCardSection';
import { InvitationCTA } from '../components/landing/InvitationCTA';
import { InvitationRequestForm } from '../components/landing/InvitationRequestForm';
import { LandingFooter } from '../components/landing/LandingFooter';
import { Reveal } from '../components/animation/Reveal';

interface LandingPageProps {
  onLogin: () => void;
}

export function LandingPage({ onLogin }: LandingPageProps) {
  function handleDiscoverInvitation() {
    document
      .getElementById('como-funciona')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  }

  function handleRequestInvitation() {
    document
      .getElementById('solicitar-invitacion')
      ?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
  }

  return (
    <main className="min-h-screen bg-[#F7F7F4]">
      <HeroSection
        onDiscoverInvitation={handleDiscoverInvitation}
        onLogin={onLogin}
      />

      <Reveal><MoodIntroduction /></Reveal>

      <div id="como-funciona" className="scroll-mt-6">
        <Reveal><HowItWorks /></Reveal>
      </div>

      <Reveal><PhilosophySection /></Reveal>

      <Reveal><GiftCardSection /></Reveal>

      <Reveal><InvitationCTA onRequestInvitation={handleRequestInvitation} /></Reveal>

      <Reveal><InvitationRequestForm /></Reveal>

      <LandingFooter />
    </main>
  );
}
