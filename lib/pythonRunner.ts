'use client';

import { ExecutionResult } from '@/types';

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<any>;
  }
}

let pyodideInstance: any = null;
let pyodideLoadingPromise: Promise<any> | null = null;

const PYODIDE_CDN_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

function loadPyodideScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Pyodide can only run in a browser environment.'));
      return;
    }

    if (window.loadPyodide) {
      resolve();
      return;
    }

    const existingScript = document.querySelector(`script[src="${PYODIDE_CDN_URL}pyodide.js"]`);
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve());
      existingScript.addEventListener('error', () => reject(new Error('Failed to load Python WebAssembly runtime.')));
      return;
    }

    const script = document.createElement('script');
    script.src = `${PYODIDE_CDN_URL}pyodide.js`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to download Python WebAssembly runtime from CDN.'));
    document.head.appendChild(script);
  });
}

async function getPyodideRuntime(): Promise<any> {
  if (pyodideInstance) {
    return pyodideInstance;
  }
  if (!pyodideLoadingPromise) {
    pyodideLoadingPromise = (async () => {
      await loadPyodideScript();
      if (!window.loadPyodide) {
        throw new Error('Python runtime initializer is unavailable.');
      }
      const instance = await window.loadPyodide({ indexURL: PYODIDE_CDN_URL });
      pyodideInstance = instance;
      return instance;
    })().catch((err) => {
      pyodideLoadingPromise = null;
      throw err;
    });
  }
  return pyodideLoadingPromise;
}

export async function runPythonInBrowser(code: string): Promise<ExecutionResult> {
  const startTime = performance.now();

  if (!code.trim()) {
    return {
      stdout: '',
      stderr: 'Nothing to execute: the editor is empty.',
      exitCode: 1,
      executionTimeMs: 0,
      language: 'python',
    };
  }

  try {
    const pyodide = await getPyodideRuntime();
    const stdoutLines: string[] = [];
    const stderrLines: string[] = [];

    pyodide.setStdout({
      batched: (text: string) => stdoutLines.push(text),
    });
    pyodide.setStderr({
      batched: (text: string) => stderrLines.push(text),
    });

    await pyodide.runPythonAsync(code);

    return {
      stdout: stdoutLines.join('\n'),
      stderr: stderrLines.join('\n'),
      exitCode: stderrLines.length > 0 ? 1 : 0,
      executionTimeMs: Math.round(performance.now() - startTime),
      language: 'python',
    };
  } catch (err: any) {
    return {
      stdout: '',
      stderr: err?.message || String(err),
      exitCode: 1,
      executionTimeMs: Math.round(performance.now() - startTime),
      language: 'python',
    };
  }
}
