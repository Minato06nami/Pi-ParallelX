import React, { useState } from 'react';
import PoEVisualizer from './components/PoEVisualizer';
import FastSetVisualizer from './components/FastSetVisualizer';
import { Zap, Code2, Info } from 'lucide-react';

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<'poe' | 'fastset'>('poe');

  return (
    <div className="min-h-screen bg-pi2-dark text-gray-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-gray-800 bg-pi2-surface/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-pi2-primary to-pi2-accent w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold">
              π²
            </div>
            <h1 className="text-xl font-bold tracking-tight">Pi² ParallelX <span className="font-normal text-gray-400 text-sm ml-2">Tech Demo</span></h1>
          </div>
          
          <nav className="flex bg-pi2-dark rounded-lg p-1 border border-gray-700">
            <button
              onClick={() => setActiveModule('poe')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                activeModule === 'poe' ? 'bg-pi2-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Code2 size={16} /> PoE Visualizer
            </button>
            <button
              onClick={() => setActiveModule('fastset')}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                activeModule === 'fastset' ? 'bg-pi2-primary text-white shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Zap size={16} /> FastSet Conflict Detector
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
        {activeModule === 'poe' ? (
          <div className="animate-in fade-in duration-500">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">Proof-of-Execution (PoE)</h2>
              <p className="text-gray-400 max-w-3xl">
                Experience the "Correct-by-Construction" paradigm. See how Pi² executes code via formal semantics, 
                generates a full trace (Big Proof), and compresses it into a succinct cryptographic certificate (Small Proof).
              </p>
            </div>
            <PoEVisualizer />
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-2">FastSet Conflict Detector</h2>
              <p className="text-gray-400 max-w-3xl">
                Visualize parallel claim settlement. FastSet abandons global ordering for "Weak Independence", 
                allowing non-conflicting transactions (different senders) to be settled concurrently by validators.
              </p>
            </div>
            <FastSetVisualizer />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-pi2-surface py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
          <Info size={14} />
          <span>Powered by Pi² Formal Semantics & LLVM-K Backend Simulation</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
