# Pi² ParallelX

This project is a production-quality demonstration of the core technologies behind the **Pi² Network**: the Proof-of-Execution (PoE) system and the FastSet consensus protocol.

## 🚀 Features

### 1. Proof-of-Execution (PoE) Visualizer
Demonstrates "Correct-by-Construction" computing.
- **Deterministic Simulator**: Runs pseudo-code using formal semantics logic (mocked via LLVM-K structure).
- **Trace Generation**: Visualizes step-by-step state changes.
- **Proof Lifecycle**: 
  1. Generates a **Big Proof (Π)** containing the full execution trace and witnesses.
  2. Compresses it into a **Small Proof (π)** (mock ZK-SNARK).
  3. Verifies the proof validity.

### 2. FastSet Conflict Detector
Demonstrates parallel transaction settlement based on **Weak Independence**.
- **Conflict Graph**: Visualizes dependencies between transactions.
- **Parallel Lanes**: Shows how non-conflicting transactions (different senders) are processed concurrently by different validators.
- **Ordering Rules**: Enforces sequential ordering only for the same sender (Nonce ordering).

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: TailwindCSS
- **Icons**: Lucide React
- **Architecture**: Monorepo-style structure within a single `src` root.

## 🏃‍♂️ How to Run

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

3. **Open the app**:
   Visit `http://localhost:5173` in your browser.

## 📚 Concepts

### Proof-of-Execution (PoE)
In Pi², the correctness of a program is derived directly from the formal definition of the language semantics. We do not rely on a consensus of voters to determine the result; we rely on a mathematical proof that the state transition followed the axioms of the language.

### FastSet & Weak Independence
FastSet does not require a global total order for all transactions. It only requires:
1. **Nonce Ordering**: Transactions from the *same* account must be ordered.
2. **Weak Independence**: Transactions from *different* accounts do not conflict and can be settled in any order (or in parallel).

This allows the network to achieve massive throughput by utilizing parallel settlement lanes.
