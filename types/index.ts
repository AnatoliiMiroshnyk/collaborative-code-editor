export type SupportedLanguage = 'javascript' | 'typescript' | 'python' | 'html' | 'css' | 'json';

export interface User {
  clientId: number;
  name: string;
  color: string;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTimeMs: number;
  language: SupportedLanguage;
}
