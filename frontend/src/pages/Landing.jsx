import React, { useEffect } from 'react';
import { Navbar } from '../components/layout/Navbar';
import { HeroSection } from '../components/landing/HeroSection';
import { FeaturesSection } from '../components/landing/FeaturesSection';
import { ClubsPreview } from '../components/landing/ClubsPreview';
import { EventsPreview } from '../components/landing/EventsPreview';
import { AISection } from '../components/landing/AISection';
import { Footer } from '../components/landing/Footer';

export default function LandingPage() {
  
  // Update body styles for landing page
  useEffect(() => {
    document.body.style.backgroundColor = '#0A0A0F';
    document.body.style.color = '#ffffff';
    
    return () => {
      // Revert styles when unmounting
      document.body.style.backgroundColor = '';
      document.body.style.color = '';
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-violet-500/30 w-full overflow-hidden">
      {/* Global Grain Texture Overlay */}
      <div 
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      ></div>

      <Navbar />
      <main className="flex flex-col items-center justify-center w-full">
        <HeroSection />
        <FeaturesSection />
        <ClubsPreview />
        <EventsPreview />
        <AISection />
      </main>
      <Footer />
    </div>
  );
}
