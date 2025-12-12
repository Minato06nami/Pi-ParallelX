import { Transaction, SettlementLane, ConflictGraphNode } from '../types';
import { VALIDATORS } from '../constants';

/**
 * Generates a batch of random transactions.
 */
export const generateRandomBatch = (count: number): Transaction[] => {
  const senders = ["Alice", "Bob", "Charlie", "Dave"];
  const recipients = ["Eve", "Frank", "Mallory", "Oscar"];
  const batch: Transaction[] = [];
  
  // Track nonces per sender to ensure valid sequences
  const nonceTracker: Record<string, number> = {};

  for (let i = 0; i < count; i++) {
    const sender = senders[Math.floor(Math.random() * senders.length)];
    const recipient = recipients[Math.floor(Math.random() * recipients.length)];
    
    const currentNonce = nonceTracker[sender] || 1;
    nonceTracker[sender] = currentNonce + 1;

    batch.push({
      id: `tx_${Date.now()}_${i}`,
      sender,
      recipient,
      amount: Math.floor(Math.random() * 100) + 1,
      nonce: currentNonce,
      claimType: 'TokenTransfer' as any, // casting for simplicity
      timestamp: Date.now() + i * 100
    });
  }
  return batch;
};

/**
 * Detects conflicts based on FastSet rules:
 * - Claims from the SAME account must be ordered by Nonce.
 * - Claims from DIFFERENT accounts are Weakly Independent (can be parallel).
 */
export const buildConflictGraph = (transactions: Transaction[]): ConflictGraphNode[] => {
  const nodes: ConflictGraphNode[] = transactions.map(tx => ({
    tx,
    dependencies: []
  }));

  // Identify dependencies
  // A transaction T2 depends on T1 if T2.sender == T1.sender AND T2.nonce > T1.nonce
  for (let i = 0; i < nodes.length; i++) {
    const nodeA = nodes[i];
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue;
      const nodeB = nodes[j];

      if (nodeA.tx.sender === nodeB.tx.sender) {
        if (nodeA.tx.nonce > nodeB.tx.nonce) {
          nodeA.dependencies.push(nodeB.tx.id);
        }
      }
    }
  }

  return nodes;
};

/**
 * Schedules transactions into parallel settlement lanes.
 * Strategy: Group by Sender. Each Sender's chain acts as a unit of work.
 * Different Sender chains can be processed in parallel lanes.
 */
export const scheduleSettlement = (transactions: Transaction[]): SettlementLane[] => {
  // Group by sender
  const senderGroups: Record<string, Transaction[]> = {};
  transactions.forEach(tx => {
    if (!senderGroups[tx.sender]) {
      senderGroups[tx.sender] = [];
    }
    senderGroups[tx.sender].push(tx);
  });

  // Sort each group by nonce (asc)
  Object.keys(senderGroups).forEach(sender => {
    senderGroups[sender].sort((a, b) => a.nonce - b.nonce);
  });

  // Assign groups to lanes (Round Robin for demo purposes)
  const lanes: SettlementLane[] = VALIDATORS.map((val, idx) => ({
    id: idx,
    validator: val,
    transactions: []
  }));

  const senders = Object.keys(senderGroups);
  senders.forEach((sender, index) => {
    const laneIndex = index % lanes.length;
    lanes[laneIndex].transactions.push(...senderGroups[sender]);
  });

  return lanes;
};
