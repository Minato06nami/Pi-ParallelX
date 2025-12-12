// --- Global Types ---

// --- PoE Module Types ---

export interface ExecutionStep {
  id: number;
  line: number;
  code: string;
  state: Record<string, any>;
  explanation: string;
}

export interface BigProof {
  id: string;
  trace: ExecutionStep[];
  witnesses: string[]; // Mock cryptographic witnesses
  metadata: {
    compilerVersion: string;
    semanticsHash: string;
    timestamp: number;
  };
}

export interface SmallProof {
  id: string;
  pi_hash: string; // Compressed hash of BigProof
  inputStateHash: string;
  outputStateHash: string;
  zkSnarkMock: string;
}

export enum VerificationStatus {
  IDLE = 'IDLE',
  VERIFYING = 'VERIFYING',
  VALID = 'VALID',
  INVALID = 'INVALID'
}

// --- FastSet Module Types ---

export interface FastSetAccount {
  address: string; // e.g., PublicKeyBytes
  nonce: number;
  balance: number;
}

export enum ClaimType {
  TokenTransfer = 'TokenTransfer',
  TokenCreation = 'TokenCreation',
  ExternalClaim = 'ExternalClaim'
}

export interface Transaction {
  id: string; // Hash
  sender: string;
  recipient: string;
  amount: number;
  nonce: number;
  claimType: ClaimType;
  timestamp: number;
}

export interface ConflictGraphNode {
  tx: Transaction;
  dependencies: string[]; // IDs of transactions that must precede this one
}

export interface SettlementLane {
  id: number;
  transactions: Transaction[];
  validator: string; // Mock validator ID
}

export enum SettlementStatus {
  PENDING = 'PENDING',
  VALIDATING = 'VALIDATING',
  SETTLED = 'SETTLED',
  REJECTED = 'REJECTED'
}
