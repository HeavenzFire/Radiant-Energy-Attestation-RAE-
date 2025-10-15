
import React, { useState, useCallback, useMemo } from 'react';
import { computeRae } from './services/raeService';
import type { RaeResult, HrvDataPoint } from './types';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import ResultsDisplay from './components/ResultsDisplay';
import HrvChart from './components/HrvChart';
import { generateMockHrvData } from './services/raeService';

const App: React.FC = () => {
  const [raeResult, setRaeResult] = useState<RaeResult | null>(null);
  const [hrvData, setHrvData] = useState<HrvDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const mockHrvData = useMemo(() => generateMockHrvData(), []);

  const handleGenerate = useCallback(() => {
    setIsLoading(true);
    setRaeResult(null);

    // Simulate async calculation
    setTimeout(() => {
      const result = computeRae(mockHrvData.rrIntervals);
      setRaeResult(result);
      setHrvData(mockHrvData.chartData);
      setIsLoading(false);
    }, 500);
  }, [mockHrvData]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-lg text-gray-400 mb-8">
            This prototype simulates the Radiant Energy Attestation (RAE) formula using synthetic Heart Rate Variability (HRV) data to generate a unique energetic signature. Click below to run the simulation.
          </p>
          
          <ControlPanel onGenerate={handleGenerate} isLoading={isLoading} />

          {isLoading && (
            <div className="flex justify-center items-center mt-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
            </div>
          )}

          {raeResult && (
            <div className="mt-8 space-y-8 animate-fade-in">
              <HrvChart data={hrvData} />
              <ResultsDisplay result={raeResult} />
            </div>
          )}
        </div>
      </main>
      <footer className="text-center p-4 text-sm text-gray-600">
        <p>RAE Simulation Environment | Model: RAE-v1.0</p>
      </footer>
    </div>
  );
};

export default App;
