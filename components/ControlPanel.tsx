
import React from 'react';

interface ControlPanelProps {
  onGenerate: () => void;
  isLoading: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ onGenerate, isLoading }) => {
  return (
    <div className="flex justify-center p-4">
      <button
        onClick={onGenerate}
        disabled={isLoading}
        className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none disabled:scale-100"
      >
        {isLoading ? 'Generating Signature...' : 'Generate RAE Signature'}
      </button>
    </div>
  );
};

export default ControlPanel;
