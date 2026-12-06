'use client';

import React from 'react';
import { ExecutionResult } from '@/types';
import { Terminal, Trash2, CheckCircle2, XCircle, Clock, Play } from 'lucide-react';

interface TerminalPanelProps {
  result: ExecutionResult | null;
  isRunning: boolean;
  onClear: () => void;
  onRun: () => void;
}

export default function TerminalPanel({
  result,
  isRunning,
  onClear,
  onRun,
}: TerminalPanelProps) {
  return (
    <section className="h-56 border-t border-slate-800 bg-slate-950 flex flex-col shrink-0">
      <div className="h-10 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-slate-200 text-xs font-semibold">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Execution Console</span>
          </div>

          {result && (
            <div className="flex items-center space-x-3 text-[11px] pl-3 border-l border-slate-700">
              {result.exitCode === 0 ? (
                <span className="flex items-center space-x-1 text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Exit Code: 0</span>
                </span>
              ) : (
                <span className="flex items-center space-x-1 text-rose-400 font-medium">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Exit Code: {result.exitCode}</span>
                </span>
              )}
              <span className="flex items-center space-x-1 text-slate-400 font-mono">
                <Clock className="w-3 h-3" />
                <span>{result.executionTimeMs}ms</span>
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="flex items-center space-x-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded text-xs font-medium transition disabled:opacity-50"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{isRunning ? 'Running...' : 'Re-run'}</span>
          </button>
          <button
            type="button"
            onClick={onClear}
            title="Clear Console"
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-2 leading-relaxed">
        {isRunning ? (
          <div className="text-indigo-400 animate-pulse">
            &gt; Executing code in isolated sandbox...
          </div>
        ) : !result ? (
          <div className="text-slate-500 italic">
            Click &quot;Run Code&quot; in the top toolbar to execute your script and inspect stdout/stderr output here.
          </div>
        ) : (
          <>
            {result.stdout && (
              <pre className="text-slate-200 whitespace-pre-wrap break-words">
                {result.stdout}
              </pre>
            )}
            {result.stderr && (
              <pre className="text-rose-400 bg-rose-950/20 border border-rose-900/40 p-2.5 rounded-lg whitespace-pre-wrap break-words">
                {result.stderr}
              </pre>
            )}
            {!result.stdout && !result.stderr && (
              <div className="text-slate-500 italic">
                Program finished with no console output.
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
