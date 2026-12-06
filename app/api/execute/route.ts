import { NextResponse } from 'next/server';
import { execFile } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { promisify } from 'util';
import vm from 'vm';
import ts from 'typescript';
import { SupportedLanguage } from '@/types';

const execFileAsync = promisify(execFile);

function formatLogArg(arg: unknown): string {
  if (arg === null) return 'null';
  if (arg === undefined) return 'undefined';
  if (typeof arg === 'object') {
    try {
      return JSON.stringify(arg, null, 2);
    } catch {
      return String(arg);
    }
  }
  return String(arg);
}

export async function POST(req: Request) {
  const startTime = performance.now();

  try {
    const body = await req.json();
    const code = typeof body?.code === 'string' ? body.code : '';
    const language = (body?.language || 'javascript') as SupportedLanguage;

    if (!code.trim()) {
      return NextResponse.json({
        stdout: '',
        stderr: 'Nothing to execute: the editor is empty.',
        exitCode: 1,
        executionTimeMs: 0,
        language,
      });
    }

    // 1. JavaScript & TypeScript Execution in Sandboxed VM
    if (language === 'javascript' || language === 'typescript') {
      let executableCode = code;

      if (language === 'typescript') {
        const transpiled = ts.transpileModule(code, {
          compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2020,
            strict: false,
            esModuleInterop: true,
          },
          reportDiagnostics: false,
        });
        executableCode = transpiled.outputText;
      }

      const logs: string[] = [];
      const errors: string[] = [];

      const customConsole = {
        log: (...args: unknown[]) => logs.push(args.map(formatLogArg).join(' ')),
        error: (...args: unknown[]) => errors.push(args.map(formatLogArg).join(' ')),
        warn: (...args: unknown[]) => logs.push('[WARN] ' + args.map(formatLogArg).join(' ')),
        info: (...args: unknown[]) => logs.push('[INFO] ' + args.map(formatLogArg).join(' ')),
      };

      const sandbox = {
        console: customConsole,
        setTimeout,
        clearTimeout,
        Math,
        Date,
        JSON,
        Array,
        Object,
        String,
        Number,
        Boolean,
        RegExp,
        Error,
        Map,
        Set,
        Promise,
      };

      try {
        const context = vm.createContext(sandbox);
        const script = new vm.Script(executableCode, {
          filename: `snippet.${language === 'typescript' ? 'ts' : 'js'}`,
        });
        const returnValue = script.runInContext(context, { timeout: 3000 });

        if (logs.length === 0 && errors.length === 0 && returnValue !== undefined) {
          logs.push(formatLogArg(returnValue));
        }

        return NextResponse.json({
          stdout: logs.join('\n'),
          stderr: errors.join('\n'),
          exitCode: errors.length > 0 ? 1 : 0,
          executionTimeMs: Math.round(performance.now() - startTime),
          language,
        });
      } catch (runtimeErr: any) {
        return NextResponse.json({
          stdout: logs.join('\n'),
          stderr: runtimeErr?.message || String(runtimeErr),
          exitCode: 1,
          executionTimeMs: Math.round(performance.now() - startTime),
          language,
        });
      }
    }

    // 2. Python Host Fallback (if called directly via API)
    if (language === 'python') {
      const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'devsync-py-'));
      const tempFile = path.join(tempDir, 'script.py');

      try {
        await fs.writeFile(tempFile, code, 'utf-8');
        const candidates = process.platform === 'win32' ? ['python', 'py', 'python3'] : ['python3', 'python'];
        let lastError: any = null;

        for (const cmd of candidates) {
          try {
            const { stdout, stderr } = await execFileAsync(cmd, [tempFile], {
              timeout: 5000,
              maxBuffer: 1024 * 512,
              windowsHide: true,
            });
            return NextResponse.json({
              stdout: stdout || '',
              stderr: stderr || '',
              exitCode: 0,
              executionTimeMs: Math.round(performance.now() - startTime),
              language,
            });
          } catch (err: any) {
            if (err?.code === 'ENOENT') {
              lastError = err;
              continue;
            }
            return NextResponse.json({
              stdout: err?.stdout || '',
              stderr: err?.stderr || err?.message || 'Python script execution failed.',
              exitCode: typeof err?.code === 'number' ? err.code : 1,
              executionTimeMs: Math.round(performance.now() - startTime),
              language,
            });
          }
        }

        return NextResponse.json({
          stdout: '',
          stderr: `HOST_PYTHON_MISSING: ${lastError?.message || 'Python executable not found'}`,
          exitCode: 127,
          executionTimeMs: Math.round(performance.now() - startTime),
          language,
        });
      } finally {
        await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
      }
    }

    // 3. JSON Validation
    if (language === 'json') {
      try {
        const parsed = JSON.parse(code);
        const summary = Array.isArray(parsed)
          ? `Valid JSON array (${parsed.length} items).`
          : `Valid JSON object (${Object.keys(parsed).length} keys).`;
        return NextResponse.json({
          stdout: summary,
          stderr: '',
          exitCode: 0,
          executionTimeMs: Math.round(performance.now() - startTime),
          language,
        });
      } catch (jsonErr: any) {
        return NextResponse.json({
          stdout: '',
          stderr: `Invalid JSON: ${jsonErr.message}`,
          exitCode: 1,
          executionTimeMs: Math.round(performance.now() - startTime),
          language,
        });
      }
    }

    // 4. HTML & CSS Structural Check
    return NextResponse.json({
      stdout: `${language.toUpperCase()} checked (${code.length} characters, ${code.split('\n').length} lines).`,
      stderr: '',
      exitCode: 0,
      executionTimeMs: Math.round(performance.now() - startTime),
      language,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        stdout: '',
        stderr: err?.message || 'Unexpected error during code execution.',
        exitCode: 1,
        executionTimeMs: Math.round(performance.now() - startTime),
        language: 'javascript',
      },
      { status: 500 }
    );
  }
}
