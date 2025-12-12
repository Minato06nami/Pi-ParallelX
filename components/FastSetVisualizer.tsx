import React, { useState, useMemo } from 'react';
import { generateRandomBatch, buildConflictGraph, scheduleSettlement } from '../services/fastSetService';
import { Transaction, SettlementStatus } from '../types';
import { Button } from './Button';
import { Activity, GitMerge, Layers, RefreshCw } from 'lucide-react';

const FastSetVisualizer: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settlementStatus, setSettlementStatus] = useState<SettlementStatus>(SettlementStatus.PENDING);

  // Derived state
  const conflictGraph = useMemo(() => buildConflictGraph(transactions), [transactions]);
  const settlementLanes = useMemo(() => scheduleSettlement(transactions), [transactions]);

  const handleGenerate = () => {
    const batch = generateRandomBatch(8); // Generate 8 random txs
    setTransactions(batch);
    setSettlementStatus(SettlementStatus.PENDING);
  };

  const handleSettle = () => {
    setSettlementStatus(SettlementStatus.VALIDATING);
    setTimeout(() => {
      setSettlementStatus(SettlementStatus.SETTLED);
    }, 2000);
  };

  return (
    <div className="flex flex-col gap-6 h-[calc(100vh-140px)]">
      {/* Controls */}
      <div className="flex justify-between items-center bg-pi2-surface p-4 rounded-xl border border-gray-700">
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold text-white">FastSet Mempool</h2>
          <p className="text-sm text-gray-400">Parallel settlement based on weak independence</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleGenerate} variant="secondary" className="flex items-center gap-2">
            <RefreshCw size={16} /> Generate Batch
          </Button>
          <Button 
            onClick={handleSettle} 
            disabled={transactions.length === 0 || settlementStatus === SettlementStatus.SETTLED}
            variant="primary"
            className="flex items-center gap-2"
          >
            <Activity size={16} /> Run Settlement
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Column 1: Transaction List */}
        <div className="bg-pi2-surface rounded-xl border border-gray-700 p-4 overflow-y-auto">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Layers size={16} /> Incoming Transactions
          </h3>
          <div className="space-y-3">
            {transactions.length === 0 && (
              <div className="text-gray-500 text-sm text-center mt-10">No transactions generated.</div>
            )}
            {transactions.map(tx => (
              <div key={tx.id} className="bg-pi2-dark p-3 rounded-lg border border-gray-700 text-sm hover:border-gray-500 transition-colors">
                <div className="flex justify-between mb-1">
                  <span className="font-mono text-pi2-primary">{tx.sender}</span>
                  <span className="text-gray-500">Nonce: {tx.nonce}</span>
                </div>
                <div className="flex justify-between text-gray-400 text-xs">
                  <span>→ {tx.recipient}</span>
                  <span>{tx.amount} Tokens</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Conflict Graph */}
        <div className="bg-pi2-surface rounded-xl border border-gray-700 p-4 flex flex-col">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <GitMerge size={16} /> Conflict Graph
          </h3>
          <div className="flex-1 bg-pi2-dark rounded-lg relative overflow-hidden flex items-center justify-center border border-gray-700 p-4">
            {transactions.length === 0 ? (
              <div className="text-gray-500 text-sm">Waiting for data...</div>
            ) : (
              <div className="w-full h-full flex flex-wrap content-center justify-center gap-4">
                {/* Simple visualized nodes. In a real app, use D3.js or ReactFlow */}
                {conflictGraph.map((node, i) => (
                  <div key={node.tx.id} className="relative group">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-500
                      ${node.dependencies.length > 0 ? 'border-orange-500 bg-orange-900/20 text-orange-200' : 'border-pi2-success bg-green-900/20 text-green-200'}
                    `}>
                      {node.tx.sender.charAt(0)}{node.tx.nonce}
                    </div>
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max bg-gray-900 text-xs p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-gray-700 z-10">
                      Dep: {node.dependencies.length}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="absolute bottom-2 right-2 text-[10px] text-gray-500">
              Nodes colored by dependency status.<br/>Green = Head of Chain (Ready)
            </div>
          </div>
        </div>

        {/* Column 3: Parallel Lanes */}
        <div className="bg-pi2-surface rounded-xl border border-gray-700 p-4 flex flex-col">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
            <Activity size={16} /> Settlement Lanes
          </h3>
          <div className="flex-1 space-y-4 overflow-y-auto">
            {settlementLanes.map((lane) => (
              <div key={lane.id} className="bg-pi2-dark rounded-lg p-3 border border-gray-700">
                <div className="text-xs font-mono text-gray-400 mb-2">{lane.validator}</div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {lane.transactions.map((tx, idx) => (
                    <div 
                      key={tx.id} 
                      className={`
                        min-w-[60px] h-10 rounded flex items-center justify-center text-xs font-bold border
                        transition-all duration-500
                        ${settlementStatus === SettlementStatus.SETTLED 
                          ? 'bg-pi2-primary border-pi2-primary text-white' 
                          : settlementStatus === SettlementStatus.VALIDATING 
                            ? 'bg-pi2-primary/20 border-pi2-primary text-pi2-primary animate-pulse'
                            : 'bg-gray-800 border-gray-600 text-gray-400'}
                      `}
                      style={{ transitionDelay: `${idx * 100}ms` }}
                    >
                      {tx.sender.charAt(0)}{tx.nonce}
                    </div>
                  ))}
                  {lane.transactions.length === 0 && (
                    <div className="text-xs text-gray-600 italic py-2">Idle</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FastSetVisualizer;
