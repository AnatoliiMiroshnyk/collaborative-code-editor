'use client';

import React, { useEffect, useRef, useState } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { SupportedLanguage } from '@/types';
import { configureMonacoIntelligence, STARTER_TEMPLATES } from '@/lib/monacoConfig';
import { AlertCircle } from 'lucide-react';

interface CollaborativeEditorProps {
  doc: Y.Doc | null;
  provider: WebsocketProvider | null;
  language: SupportedLanguage;
  onCodeChange?: (code: string) => void;
  editorInstanceRef?: React.MutableRefObject<any>;
}

export default function CollaborativeEditor({
  doc,
  provider,
  language,
  onCodeChange,
  editorInstanceRef,
}: CollaborativeEditorProps) {
  const localEditorRef = useRef<any>(null);
  const bindingRef = useRef<any>(null);
  const [diagnosticCount, setDiagnosticCount] = useState<number>(0);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    localEditorRef.current = editor;
    if (editorInstanceRef) {
      editorInstanceRef.current = editor;
    }

    configureMonacoIntelligence(monaco);

    const updateMarkers = () => {
      const model = editor.getModel();
      if (model) {
        const markers = monaco.editor.getModelMarkers({ resource: model.uri });
        setDiagnosticCount(markers.length);
      }
    };

    const markerDisposable = monaco.editor.onDidChangeMarkers(updateMarkers);

    if (doc && provider) {
      import('y-monaco').then(({ MonacoBinding }) => {
        const ytext = doc.getText('monaco-content');
        const model = editor.getModel();
        if (!model) return;

        // Destroy any existing binding before creating a new one
        if (bindingRef.current) {
          bindingRef.current.destroy();
          bindingRef.current = null;
        }

        // Preserve existing editor text into Yjs if Yjs is currently empty
        const initialEditorValue = model.getValue();
        if (ytext.length === 0 && initialEditorValue.length > 0) {
          ytext.insert(0, initialEditorValue);
        } else if (ytext.length === 0) {
          ytext.insert(0, STARTER_TEMPLATES[language] || '');
        }

        const binding = new MonacoBinding(
          ytext,
          model,
          new Set([editor]),
          provider.awareness
        );
        bindingRef.current = binding;

        if (onCodeChange) {
          onCodeChange(editor.getValue());
        }
      });
    } else if (onCodeChange) {
      onCodeChange(editor.getValue());
    }

    return () => {
      markerDisposable.dispose();
    };
  };

  useEffect(() => {
    return () => {
      if (bindingRef.current) {
        bindingRef.current.destroy();
        bindingRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative flex-1 w-full h-full bg-[#1e1e1e] overflow-hidden flex flex-col">
      <div className="flex-1">
        <Editor
          height="100%"
          language={language}
          defaultValue={STARTER_TEMPLATES[language]}
          theme="vs-dark"
          onMount={handleEditorDidMount}
          onChange={(val) => onCodeChange && onCodeChange(val || '')}
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            fontFamily: "'Fira Code', 'JetBrains Mono', Consolas, monospace",
            fontLigatures: true,
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            padding: { top: 16, bottom: 16 },
            quickSuggestions: { other: true, comments: true, strings: true },
            suggestOnTriggerCharacters: true,
            parameterHints: { enabled: true },
            tabCompletion: 'on',
            formatOnPaste: true,
            formatOnType: true,
            renderValidationDecorations: 'on',
          }}
        />
      </div>

      <div className="h-7 bg-slate-900 border-t border-slate-800 px-4 flex items-center justify-between text-[11px] text-slate-400 select-none">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1.5">
            <AlertCircle className={`w-3.5 h-3.5 ${diagnosticCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`} />
            <span>
              {diagnosticCount === 0
                ? 'No syntax or type issues detected'
                : `${diagnosticCount} diagnostic issue${diagnosticCount > 1 ? 's' : ''} found`}
            </span>
          </span>
        </div>
        <div className="flex items-center space-x-4 font-mono">
          <span>IntelliSense: Active</span>
          <span className="uppercase text-indigo-400 font-semibold">{language}</span>
        </div>
      </div>
    </div>
  );
}
