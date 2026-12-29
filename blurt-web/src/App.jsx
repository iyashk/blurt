import React from 'react';
import { MotionConfig } from 'framer-motion';
import AmbientBackdrop from './components/AmbientBackdrop';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WorksEverywhereSection from './components/WorksEverywhereSection';
import MessyToCrispSection from './components/MessyToCrispSection';
import ControlCenterSection from './components/ControlCenterSection';
import CostComparisonSection from './components/CostComparisonSection';
import SetupSection from './components/SetupSection';
import PrivacySection from './components/PrivacySection';
import FinalCta from './components/FinalCta';
import Footer from './components/Footer';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#07080A] text-[#F8FAFC] relative">
        <AmbientBackdrop />
        <div className="relative z-10">
          <Navbar />
          <main>
            <Hero />
            <WorksEverywhereSection />
            <MessyToCrispSection />
            <ControlCenterSection />
            <CostComparisonSection />
            <SetupSection />
            <PrivacySection />
            <FinalCta />
          </main>
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
