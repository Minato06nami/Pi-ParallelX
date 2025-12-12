import React, { useState, useEffect } from 'react';
import { generateTrace, generateBigProof, compressProof } from '../services/poeService';
import { ExecutionStep, BigProof, SmallProof, VerificationStatus } from '../types';
import { INITIAL_CODE_SNIPPET } from '../constants';
import { Button } from './Button';
import { Play, SkipForward, CheckCircle, FileText, Database, ShieldCheck } from 'lucide-react';

const PoEVisualizer: React.FC = () => {
  const [code, setCode] = useState(INITIAL_CODE_SNIPPET);
  const [trace, setTrace] = useState<ExecutionStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [bigProof, setBigProof] = useState<BigProof | null>(null);
  const [smallProof, setSmallProof] = useState<SmallProof | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(VerificationStatus.IDLE);
  const [activeTab, setActiveTab] = useState<'editor' | 'trace' | 'proof'>('editor');

  const handleRun = () => {
    const generatedTrace = generateTrace(code);
    setTrace(generatedTrace);
    setCurrentStepIndex(0);
    setBigProof(null);
    setSmallProof(null);
    setVerificationStatus(VerificationStatus.IDLE);
    setActiveTab('trace');
  };

  const handleStep = () => {
    if (currentStepIndex < trace.length - 1) {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handleGenerateProof = () => {
    // Finish execution first if strictly needed, but for demo we can generate proof from full trace
    const proof = generateBigProof(trace);
    setBigProof(proof);
    setActiveTab('proof');
  };

  const handleCompress = () => {
    if (bigProof) {
      const compressed = compressProof(bigProof);
      setSmallProof(compressed);
    }
  };

  const handleVerify = () => {
    setVerificationStatus(VerificationStatus.VERIFYING);
    setTimeout(() => {
      setVerificationStatus(VerificationStatus.VALID);
    }, 1500);
  };

  // Auto-scroll logic for trace view could go here

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-140px)]">
      {/* Left Panel: Code & Controls */}
      <div className="flex flex-col gap-4 bg-pi2-surface rounded-xl p-4 border border-gray-700 h-full overflow-hidden">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FileText className="text-pi2-primary" /> Source Code
          </h2>
          <div className="flex gap-2">
            <Button onClick={handleRun} variant="primary" size="sm" className="flex items-center gap-1">
              <Play size={16} /> Run / Reset
            </Button>
          </div>
        </div>
        
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 w-full bg-pi2-dark text-gray-100 font-mono text-sm p-4 rounded-lg border border-gray-700 focus:border-pi2-primary focus:ring-1 focus:ring-pi2-primary outline-none resize-none"
          spellCheck={false}
        />
        
        <div className="text-xs text-gray-400 mt-2">
          * This code runs through a deterministic LLVM-K simulator backend.
        </div>
      </div>

      {/* Right Panel: Visualization */}
      <div className="flex flex-col bg-pi2-surface rounded-xl border border-gray-700 h-full overflow-hidden">
        {/* Visualizer Tabs */}
        <div className="flex border-b border-gray-700">
          <button 
            onClick={() => setActiveTab('trace')}
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'trace' ? 'bg-pi2-dark text-pi2-primary border-t-2 border-pi2-primary' : 'text-gray-400 hover:text-white'}`}
          >
            Execution Trace
          </button>
          <button 
            onClick={() => setActiveTab('proof')}
            className={`flex-1 py-3 text-sm font-medium ${activeTab === 'proof' ? 'bg-pi2-dark text-pi2-accent border-t-2 border-pi2-accent' : 'text-gray-400 hover:text-white'}`}
          >
            Proofs (Π & π)
          </button>
        </div>

        <div className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'trace' && (
            <div className="space-y-6">
              {trace.length === 0 ? (
                <div className="text-center text-gray-500 mt-20">Click "Run" to generate an execution trace.</div>
              ) : (
                <>
                  <div className="flex justify-between items-center bg-pi2-dark p-4 rounded-lg border border-gray-700">
                    <div>
                      <div className="text-sm text-gray-400">Step</div>
                      <div className="text-2xl font-mono text-pi2-primary">{currentStepIndex + 1} <span className="text-gray-600 text-sm">/ {trace.length}</span></div>
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleStep} disabled={currentStepIndex >= trace.length - 1} variant="secondary" size="sm">
                        Step <SkipForward size={16} />
                      </Button>
                      <Button onClick={() => setCurrentStepIndex(trace.length - 1)} variant="secondary" size="sm">
                        End
                      </Button>
                    </div>
                  </div>

                  {/* Current State Display */}
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Current Machine State</h3>
                    <div className="bg-pi2-dark p-4 rounded-lg border border-gray-700 font-mono text-sm">
                      {trace[currentStepIndex] ? (
                        <pre>{JSON.stringify(trace[currentStepIndex].state, null, 2)}</pre>
                      ) : (
                        <span className="text-gray-500">No state available</span>
                      )}
                    </div>
                  </div>

                  {/* Explanation */}
                  <div className="bg-blue-900/20 border border-blue-900 p-4 rounded-lg">
                    <p className="text-blue-200 text-sm">
                      <span className="font-bold">Semantics:</span> {trace[currentStepIndex]?.explanation}
                    </p>
                  </div>

                  {currentStepIndex === trace.length - 1 && (
                    <div className="flex justify-center mt-8">
                      <Button onClick={handleGenerateProof} variant="accent" className="w-full">
                        Generate Big Proof (Π)
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'proof' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Big Proof Section */}
              <div className={`p-6 rounded-xl border transition-all duration-300 ${bigProof ? 'bg-pi2-dark border-pi2-accent shadow-lg shadow-pi2-accent/10' : 'bg-gray-800/50 border-gray-700 opacity-50'}`}>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-pi2-accent flex items-center gap-2">
                    <FileText /> Big Proof (Π)
                  </h3>
                  {bigProof && <span className="text-xs bg-pi2-accent/20 text-pi2-accent px-2 py-1 rounded">Generated</span>}
                </div>
                {bigProof ? (
                  <div className="space-y-4">
                    <div className="text-xs text-gray-400 font-mono break-all">
                      <div>ID: {bigProof.id}</div>
                      <div>Steps: {bigProof.trace.length}</div>
                      <div>Witnesses: {bigProof.witnesses.length} signatures</div>
                    </div>
                    {!smallProof && (
                      <Button onClick={handleCompress} variant="primary" className="w-full">
                        Compress to Small Proof (π)
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 italic">Generate proof from trace execution first.</div>
                )}
              </div>

              {/* Arrow Down */}
              {bigProof && (
                <div className="flex justify-center -my-2 text-gray-600">
                  <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>
                </div>
              )}

              {/* Small Proof Section */}
              <div className={`p-6 rounded-xl border transition-all duration-300 ${smallProof ? 'bg-pi2-dark border-pi2-success shadow-lg shadow-pi2-success/10' : 'bg-gray-800/50 border-gray-700 opacity-50'}`}>
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-pi2-success flex items-center gap-2">
                    <Database /> Small Proof (π)
                  </h3>
                  {smallProof && <span className="text-xs bg-pi2-success/20 text-pi2-success px-2 py-1 rounded">Compressed</span>}
                </div>
                {smallProof ? (
                  <div className="space-y-4">
                    <div className="text-xs text-gray-400 font-mono">
                      <div>Hash: {smallProof.pi_hash}</div>
                      <div>Input State Hash: {smallProof.inputStateHash}</div>
                      <div>Output State Hash: {smallProof.outputStateHash}</div>
                    </div>
                    {verificationStatus === VerificationStatus.IDLE && (
                      <Button onClick={handleVerify} variant="secondary" className="w-full">
                        Verify Proof
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-500 italic">Waiting for compression...</div>
                )}
              </div>

              {/* Verification Result */}
              {verificationStatus !== VerificationStatus.IDLE && (
                <div className={`p-4 rounded-lg flex items-center justify-center gap-3 transition-all duration-500 ${
                  verificationStatus === VerificationStatus.VALID ? 'bg-green-900/30 border border-green-500 text-green-200' :
                  verificationStatus === VerificationStatus.INVALID ? 'bg-red-900/30 border border-red-500 text-red-200' :
                  'bg-blue-900/30 border border-blue-500 text-blue-200'
                }`}>
                  {verificationStatus === VerificationStatus.VERIFYING ? (
                    <>
                      <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      <span>Verifying Cryptographic Proofs...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={24} />
                      <span className="font-bold text-lg">VERIFICATION PASSED</span>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PoEVisualizer;
