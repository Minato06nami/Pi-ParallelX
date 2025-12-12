import { Transaction, ClaimType } from './types';

// --- PoE Constants ---

export const INITIAL_CODE_SNIPPET = `// Simple Pi2 Logic
let balance = 100;
let transfer = 20;

if (balance >= transfer) {
  balance = balance - transfer;
  notify("Transfer successful");
} else {
  notify("Insufficient funds");
}
return balance;`;

export const SEMANTICS_VERSION = "LLVM-K-v1.4.2";

// --- FastSet Constants ---

export const MOCK_ACCOUNTS = [
  "Alice", "Bob", "Charlie", "Dave", "Eve"
];

export const VALIDATORS = [
  "Val_Alpha", "Val_Beta", "Val_Gamma", "Val_Delta"
];

// Helper to generate mock transaction ID
export const generateTxId = (): string => {
  return Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "tx_init_1",
    sender: "Alice",
    recipient: "Bob",
    amount: 50,
    nonce: 1,
    claimType: ClaimType.TokenTransfer,
    timestamp: Date.now()
  },
  {
    id: "tx_init_2",
    sender: "Charlie",
    recipient: "Dave",
    amount: 30,
    nonce: 1,
    claimType: ClaimType.TokenTransfer,
    timestamp: Date.now() + 10
  }
];
