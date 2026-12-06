'use client';

import React, { useState, useMemo, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { useRoomSync } from '@/hooks/useRoomSync';
import CollaborativeEditor from '@/components/Editor';
import Toolbar from '@/components/Toolbar';
import ChatSidebar from '@/components/ChatSidebar';
import TerminalPanel from '@/components/TerminalPanel';
import { ExecutionResult } from '@/types';
import { STARTER_TEMPLATES } from '@/lib/monacoConfig';
import { runPythonInBrowser } from '@/lib/pythonRunner';

export default function RoomPage() {
  const params = useParams();
  const roomId = (params?.roomId as string) || 'default-room';

  const username = useMemo(() => {
    return `Dev-${Math.floor(1000 + Math.random() * 9000)}`;
  }, []);

  const {
    doc,
    provider,
    users,
    connected,
    sharedLanguage,
    updateRoomLanguage,
  } = useRoomSync(roomId, username);

  const editorInstanceRef = useRef<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentCode, setCurrentCode] = useState<string>(STARTER_TEMPLATES.javascript);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const handleRunCode = useCallback(async () => {
    setIsRunning(true);
    try {
      const editorValue = editorInstanceRef.current?.getValue?.();
      const ytextValue = doc ? doc.getText('monaco-content').toString() : '';
      const codeToRun =
        typeof editorValue === 'string' && editorValue.length > 0
          ? editorValue
          : ytextValue.length > 0
          ? ytextValue
          : currentCode;

      // Execute Python directly in-browser via Pyodide WebAssembly (zero local Python install required)
      if (sharedLanguage === 'python') {
        const pyResult = await runPythonInBrowser(codeToRun);
        setExecutionResult(pyResult);
        return;
      }

      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeToRun, language: sharedLanguage }),
      });

      const data: ExecutionResult = await res.json();
      setExecutionResult(data);
    } catch (err: any) {
      setExecutionResult({
        stdout: '',
        stderr: `Execution request failed: ${err?.message || 'Network error'}`,
        exitCode: 1,
        executionTimeMs: 0,
        language: sharedLanguage,
      });
    } finally {
      setIsRunning(false);
    }
  }, [doc, currentCode, sharedLanguage]);

  const handleLoadTemplate = useCallback(() => {
    const template = STARTER_TEMPLATES[sharedLanguage] ?? '';
    setCurrentCode(template);

    // 1. Update Monaco model directly so the editor populates immediately regardless of WebSocket state
    const editor = editorInstanceRef.current;
    if (editor) {
      const model = editor.getModel();
      if (model) {
        model.setValue(template);
      } else {
        editor.setValue(template);
      }
      editor.focus();
    }

    // 2. Also synchronize the shared Yjs document if it differs from the template
    if (doc) {
      const ytext = doc.getText('monaco-content');
      if (ytext.toString() !== template) {
        doc.transact(() => {
          if (ytext.length > 0) {
            ytext.delete(0, ytext.length);
          }
          ytext.insert(0, template);
        });
      }
    }
  }, [doc, sharedLanguage]);

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <Toolbar
        roomId={roomId}
        language={sharedLanguage}
        onLanguageChange={updateRoomLanguage}
        connected={connected}
        userCount={users.length}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onRunCode={handleRunCode}
        isRunning={isRunning}
        onLoadTemplate={handleLoadTemplate}
      />

      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden">
          <CollaborativeEditor
            doc={doc}
            provider={provider}
            language={sharedLanguage}
            onCodeChange={setCurrentCode}
            editorInstanceRef={editorInstanceRef}
          />
          <TerminalPanel
            result={executionResult}
            isRunning={isRunning}
            onClear={() => setExecutionResult(null)}
            onRun={handleRunCode}
          />
        </div>

        <ChatSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          users={users}
          doc={doc}
          provider={provider}
          username={username}
        />
      </div>
    </div>
  );
}
