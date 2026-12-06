'use client';

import React, { useState } from 'react';
import { SupportedLanguage } from '@/types';
import {
  Code2,
  Copy,
  Check,
  Users,
  Wifi,
  WifiOff,
  Play,
  Loader2,
  FileCode2,
} from 'lucide-react';

interface ToolbarProps {
  roomId: string;
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  connected: boolean;
  userCount: number;
  onToggleSidebar: () => void;
  onRunCode: () => void;
  isRunning: boolean;
  onLoadTemplate: () => void;
}

const LANGUAGES: { value: SupportedLanguage; label: string }[] = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python 3' },
  { value: 'html', label: 'HTML5' },
  { value: 'css', label: 'CSS3' },
  { value: 'json', label: 'JSON' },
];

export default function Toolbar({
  roomId,
  language,
  onLanguageChange,
  connected,
  userCount,
  onToggleSidebar,
  onRunCode,
  isRunning,
  onLoadTemplate,
}: ToolbarProps) {
  const [copied, setCopied] = useState(false);

  const copyRoomLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900 px-5 flex items-center justify-between shrink-0 z-10">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-indigo-600/20 border border-indigo-500/30 rounded-xl">
            <Code2 className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <span className="font-bold text-slate-100 tracking-tight block">DevSync</span>
            <p className="text-[11px] text-slate-400 font-mono">Room: {roomId}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={copyRoomLink}
          className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs px-3 py-1.5 rounded-lg border border-slate-700 transition"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Share Link</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center space-x-3">
        <select
          value={language}
          onChange={(e) => onLanguageChange(e.target.value as SupportedLanguage)}
          className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500 cursor-pointer"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onLoadTemplate}
          title="Load starter code example for the active language"
          className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium px-3 py-2 rounded-lg border border-slate-700 transition"
        >
          <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
          <span>Snippet</span>
        </button>

        <button
          type="button"
          onClick={onRunCode}
          disabled={isRunning}
          className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-lg shadow-emerald-600/20 transition"
        >
          {isRunning ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Running...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Run Code</span>
            </>
          )}
        </button>
      </div>

      <div className="flex items-center space-x-3">
        <div className="hidden md:flex items-center space-x-1.5 bg-slate-800/80 px-3 py-1.5 rounded-lg text-xs border border-slate-800">
          {connected ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Synced</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-rose-400 font-medium">Offline</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition shadow-md shadow-indigo-600/20"
        >
          <Users className="w-4 h-4" />
          <span>Users & Chat ({userCount})</span>
        </button>
      </div>
    </header>
  );
}
