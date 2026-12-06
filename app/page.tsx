'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Code2, Sparkles, ArrowRight, Users, Terminal, Cpu } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [roomInput, setRoomInput] = useState('');

  const createRoom = () => {
    const newRoomId = Math.random().toString(36).substring(2, 9);
    router.push(`/room/${newRoomId}`);
  };

  const joinRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomInput.trim()) {
      router.push(`/room/${roomInput.trim()}`);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-2xl w-full space-y-8 text-center">
        <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 px-4 py-1.5 rounded-full text-xs text-indigo-300 font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>IntelliSense, Diagnostics &amp; Live Code Execution</span>
        </div>

        <div className="space-y-4">
          <div className="inline-flex p-4 bg-indigo-600/20 border border-indigo-500/30 rounded-3xl">
            <Code2 className="w-12 h-12 text-indigo-400" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
            Code Together in Real Time.
          </h1>
          <p className="text-slate-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Zero-latency CRDT collaborative editing powered by Yjs and Monaco Editor, complete with syntax diagnostics, smart autocompletion, and an integrated execution sandbox.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-2xl shadow-2xl max-w-md mx-auto space-y-5">
          <button
            onClick={createRoom}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3.5 px-6 rounded-xl transition shadow-lg shadow-indigo-600/25 flex items-center justify-center space-x-2"
          >
            <span>Create Instant Coding Room</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800" />
            <span className="flex-shrink mx-3 text-xs text-slate-500 uppercase">or join existing</span>
            <div className="flex-grow border-t border-slate-800" />
          </div>

          <form onSubmit={joinRoom} className="flex space-x-2">
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="Enter Room ID..."
              className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition"
            />
            <button
              type="submit"
              disabled={!roomInput.trim()}
              className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 font-medium px-5 py-3 rounded-xl border border-slate-700 transition text-sm"
            >
              Join
            </button>
          </form>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg mx-auto text-xs text-slate-400">
          <div className="flex flex-col items-center space-y-1.5">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <span>Monaco IntelliSense</span>
          </div>
          <div className="flex flex-col items-center space-y-1.5">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <span>Multi-Lang Sandbox</span>
          </div>
          <div className="flex flex-col items-center space-y-1.5">
            <Users className="w-5 h-5 text-cyan-400" />
            <span>CRDT Live Sync</span>
          </div>
        </div>
      </div>
    </main>
  );
}
