import type { Monaco } from '@monaco-editor/react';
import { SupportedLanguage } from '@/types';

export const STARTER_TEMPLATES: Record<SupportedLanguage, string> = {
  javascript: `// Real-Time Collaborative JavaScript Environment
// Full IntelliSense, diagnostics, and live execution enabled.

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log("Fibonacci Sequence (10):", fibonacci(10));
`,
  typescript: `// TypeScript Live Environment with Static Type Checking
interface UserProfile {
  id: number;
  username: string;
  role: 'admin' | 'developer';
}

const greetUser = (user: UserProfile): string => {
  return \`Hello, \${user.username} [\${user.role.toUpperCase()}]!\`;
};

const dev: UserProfile = { id: 1, username: "Anatolii", role: "developer" };
console.log(greetUser(dev));
`,
  python: `# Python 3 Sandbox Environment
def calculate_primes(limit: int) -> list[int]:
    primes = []
    for num in range(2, limit + 1):
        if all(num % i != 0 for i in range(2, int(num ** 0.5) + 1)):
            primes.append(num)
    return primes

print("Primes up to 30:", calculate_primes(30))
`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>DevSync Live Markup</title>
</head>
<body>
  <h1>Hello from DevSync Collaborative IDE!</h1>
  <p>Edit HTML with instant tag autocompletion.</p>
</body>
</html>
`,
  css: `/* DevSync Stylesheet */
.container {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #0f172a;
  color: #38bdf8;
}
`,
  json: `{
  "project": "DevSync",
  "features": [
    "CRDT Real-Time Sync",
    "Monaco IntelliSense & Diagnostics",
    "Sandboxed Code Execution"
  ]
}
`
};

export function configureMonacoIntelligence(monaco: Monaco) {
  monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
  });

  monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
    noSemanticValidation: false,
    noSyntaxValidation: false,
  });

  monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    checkJs: true,
  });

  monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES2020,
    allowNonTsExtensions: true,
    strict: true,
  });

  monaco.languages.registerCompletionItemProvider('python', {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const suggestions = [
        {
          label: 'def',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'def ${1:function_name}(${2:params}):\n    ${3:pass}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a Python function',
          range,
        },
        {
          label: 'print',
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: 'print(${1:value})',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Print objects to the text stream',
          range,
        },
        {
          label: 'ifmain',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'if __name__ == "__main__":\n    ${1:main()}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Standard Python entry point guard',
          range,
        },
        {
          label: 'for',
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: 'for ${1:item} in ${2:iterable}:\n    ${3:pass}',
          insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'For loop block',
          range,
        },
      ];
      return { suggestions };
    },
  });
}
