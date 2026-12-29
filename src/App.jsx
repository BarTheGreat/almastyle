// App.jsx - Main Application Container for AlmaStyle
import React, { useEffect } from 'react';
import { DormProvider, useDorm } from './context/DormContext';
import Header from './components/Header';
import Step1_RoomSelection from './components/Step1_RoomSelection';
import Step3_StyleMatch from './components/Step3_StyleMatch';
import Step4_InventoryBudget from './components/Step4_InventoryBudget';
import Step6_Studio from './components/Step6_Studio';
import ExportPlanModal from './components/ExportPlanModal';

function MainContent() {
  const { currentStep } = useDorm();
  useEffect(() => { window.scrollTo(0, 0); }, [currentStep]); // each step starts at its top

  return (
    <main className="flex-1 overflow-y-auto">
      {currentStep === 1 && <Step1_RoomSelection />}
      {currentStep === 3 && <Step3_StyleMatch />}
      {currentStep === 4 && <Step4_InventoryBudget />}
      {currentStep === 6 && <Step6_Studio />}
      <ExportPlanModal />
    </main>
  );
}

export default function App() {
  return (
    <DormProvider>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
        <Header />
        <MainContent />
      </div>
    </DormProvider>
  );
}
