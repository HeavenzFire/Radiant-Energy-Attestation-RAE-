
import React from 'react';
import type { RaeResult } from '../types';

interface ResultsDisplayProps {
  result: RaeResult;
}

const ResultRow: React.FC<{ label: string; value: string | number; description: string; highlight?: boolean }> = ({ label, value, description, highlight = false }) => (
  <div className={`p-4 grid grid-cols-1 md:grid-cols-3 gap-2 items-center border-t border-gray-700/50 ${highlight ? 'bg-cyan-500/10' : ''}`}>
    <div className="font-semibold text-cyan-300">{label}</div>
    <div className={`font-mono text-lg md:text-xl ${highlight ? 'text-yellow-300 font-bold' : 'text-white'}`}>{typeof value === 'number' ? value.toFixed(4) : value}</div>
    <div className="text-sm text-gray-400 md:col-start-1 md:col-span-3 lg:col-start-3 lg:col-span-1">{description}</div>
  </div>
);

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  const formatComplex = (real: number, imag: number): string => {
      return `${real.toFixed(4)} ${imag < 0 ? '-' : '+'} ${Math.abs(imag).toExponential(2)}i`;
  }

  const resultData = [
    { label: 'BioOscillationΨ (HRV Integral)', value: result.bio_osc, description: 'Cumulative "energy flow" from heartbeat waves.' },
    { label: 'FractalBioFeedbackΨ (Hurst)', value: result.fractal_fb, description: 'Measure of self-similarity (low value indicates chaos/stress).' },
    { label: 'Triad Sum (Σn=3,6,9)', value: result.triad_sum.toExponential(2), description: 'Weighted product of bio-oscillation and Solfeggio frequencies.' },
    { label: 'Phase Rotation (e^(i·432Hz))', value: formatComplex(result.phase_real, result.phase_imag), description: 'Harmonic spin for vibrational depth.' },
    { label: 'Lorentz(IntentΨ) Mean', value: result.lorentz_mean, description: 'Chaos attractor normalization for intent stability.' },
    { label: 'RAE Core (Complex)', value: formatComplex(result.rae_real, result.rae_imag), description: 'The core complex magnitude and flow of the energetic signature.' },
    { label: 'Mod 9 Lock', value: result.mod9, description: 'Digital root triad providing balance/motion indicator.' },
    { label: 'Final RAE Signature', value: result.final_rae, description: 'Scaled scalar for a unique, fractal identity index.', highlight: true },
  ];

  return (
    <div className="bg-gray-800/50 backdrop-blur-md rounded-lg shadow-2xl overflow-hidden border border-gray-700/50">
      <div className="p-4 bg-gray-800 border-b border-gray-700">
        <h2 className="text-xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-purple-400">RAE Computation Results</h2>
      </div>
      <div className="divide-y divide-gray-700/50">
        {resultData.map((item, index) => (
          <ResultRow key={index} {...item} />
        ))}
      </div>
    </div>
  );
};

export default ResultsDisplay;
