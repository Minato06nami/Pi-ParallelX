import { ExecutionStep, BigProof, SmallProof } from '../types';
import { SEMANTICS_VERSION } from '../constants';

/**
 * Simulates the LLVM-K execution engine.
 * Parses a simple pseudo-code subset and generates a deterministic trace.
 */
export const generateTrace = (code: string): ExecutionStep[] => {
  const lines = code.split('\n');
  const trace: ExecutionStep[] = [];
  let state: Record<string, any> = {};
  
  // Simple regex-based mock interpreter
  // Supports: let var = val, simple math, if/else (basic)
  
  let skipMode = false;

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) return;

    const currentStep: ExecutionStep = {
      id: index,
      line: index + 1,
      code: trimmed,
      state: { ...state }, // Snapshot
      explanation: "Executing instruction..."
    };

    if (skipMode) {
      if (trimmed === '}') {
        skipMode = false;
        currentStep.explanation = "Exiting conditional block.";
      } else {
        currentStep.explanation = "Skipped (branch not taken).";
      }
      trace.push(currentStep);
      return;
    }

    // Variable declaration/assignment: let x = 10 or x = x - 5
    const assignmentMatch = trimmed.match(/^(?:let\s+)?(\w+)\s*=\s*(.+);?$/);
    if (assignmentMatch) {
      const [, varName, expression] = assignmentMatch;
      try {
        // Safe evaluation of simple math using Function, bound to state keys
        // NOTE: In a real app, use a proper parser. This is a demo.
        const keys = Object.keys(state);
        const values = Object.values(state);
        // eslint-disable-next-line
        const evalFunc = new Function(...keys, `return ${expression.replace(';', '')}`);
        const result = evalFunc(...values);
        
        state[varName] = result;
        currentStep.state = { ...state };
        currentStep.explanation = `Updated variable '${varName}' to ${result}.`;
      } catch (e) {
        currentStep.explanation = `Failed to evaluate: ${expression}`;
      }
    }
    // Conditionals: if (cond) {
    else if (trimmed.startsWith('if')) {
      const condMatch = trimmed.match(/^if\s*\((.+)\)\s*\{$/);
      if (condMatch) {
        const [, condition] = condMatch;
        try {
          const keys = Object.keys(state);
          const values = Object.values(state);
          // eslint-disable-next-line
          const evalFunc = new Function(...keys, `return ${condition}`);
          const isTrue = evalFunc(...values);
          
          currentStep.state = { ...state };
          currentStep.explanation = `Condition (${condition}) evaluated to ${isTrue}.`;
          
          if (!isTrue) {
            skipMode = true; // Skip until closing brace
            // Note: This is a very naive parser that assumes simple if/else blocks without nesting
          }
        } catch (e) {
          currentStep.explanation = "Error evaluating condition.";
        }
      }
    }
    // Else block
    else if (trimmed.startsWith('} else {')) {
        // If we were skipping, we might stop skipping now (if the IF was false)
        // If we were NOT skipping, it means the IF was true, so we MUST skip the ELSE
        skipMode = !skipMode;
        currentStep.explanation = skipMode ? "Skipping else block." : "Entering else block.";
    }
    // Closing brace
    else if (trimmed === '}') {
      skipMode = false;
      currentStep.explanation = "End of block.";
    }
    // Notify/Print mock
    else if (trimmed.startsWith('notify')) {
       currentStep.explanation = "Emitting event notification.";
    }
    // Return
    else if (trimmed.startsWith('return')) {
       currentStep.explanation = "Execution complete. Returning value.";
    }

    trace.push(currentStep);
  });

  return trace;
};

/**
 * Generates the Big Proof (Π) which includes the full trace and witnesses.
 */
export const generateBigProof = (trace: ExecutionStep[]): BigProof => {
  return {
    id: `PROOF-BIG-${Date.now()}`,
    trace,
    witnesses: trace.map(t => `sig_trace_${t.id}_${Math.random().toString(36).substring(7)}`),
    metadata: {
      compilerVersion: SEMANTICS_VERSION,
      semanticsHash: "0x" + Math.random().toString(16).substring(2),
      timestamp: Date.now()
    }
  };
};

/**
 * Compresses the Big Proof into a Small Proof (π) using ZK-mock logic.
 */
export const compressProof = (bigProof: BigProof): SmallProof => {
  const inputState = bigProof.trace[0]?.state || {};
  const outputState = bigProof.trace[bigProof.trace.length - 1]?.state || {};
  
  return {
    id: `PROOF-SMALL-${Date.now()}`,
    pi_hash: "0x" + Math.floor(Math.random() * 10e16).toString(16),
    inputStateHash: JSON.stringify(inputState).length.toString(16),
    outputStateHash: JSON.stringify(outputState).length.toString(16),
    zkSnarkMock: "zk-snark-blob-xyz-789"
  };
};
