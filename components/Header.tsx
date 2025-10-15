
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-6 bg-gray-900/50 backdrop-blur-sm border-b border-gray-700/50 sticky top-0 z-10">
      <div className="container mx-auto text-center">
        <h1 className="text-3xl md:text-4xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
          Radiant Energy Attestation
        </h1>
        <p className="text-sm text-gray-500 tracking-widest mt-1">RAE SIMULATOR</p>
      </div>
    </header>
  );
};

export default Header;
