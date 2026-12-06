'use client';

import React, { useState, useEffect, useRef } from 'react';
import { User } from '@/types';
import Avatars from './Avatars';
import { X, Send, MessageSquare } from 'lucide-react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  users: User[];
  doc: Y.Doc | null;
  provider: WebsocketProvider | null;
  username: string;
}

interface Message {
  sender: string;
  text: string;
  timestamp: string;
}

export default function ChatSidebar({
  isOpen,
  onClose,
  users,
  doc,
  username,
}: ChatSidebarProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!doc) return;
    const yarray = doc.getArray<Message>('chat-messages');

    const updateMessages = () => {
      setMessages(yarray.toArray());
    };

    yarray.observe(updateMessages);
    updateMessages();

    return () => {
      yarray.unobserve(updateMessages);
    };
  }, [doc]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !doc) return;

    const yarray = doc.getArray<Message>('chat-messages');
    const newMessage: Message = {
      sender: username,
      text: input.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    yarray.insert(yarray.length, [newMessage]);
    setInput('');
  };

  if (!isOpen) return null;

  return (
    <aside className="w-80 border-l border-slate-800 bg-slate-900 flex flex-col h-[calc(100vh-4rem)] shadow-2xl z-20 shrink-0">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <MessageSquare className="w-4 h-4 text-indigo-400" />
          <h2 className="font-semibold text-slate-200 text-sm">Room Discussion & Users</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-slate-800 rounded-md text-slate-400 hover:text-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-4 border-b border-slate-800 bg-slate-900/50">
        <Avatars users={users} />
      </div>

      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Live Chat Stream</h3>
        {messages.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <p className="text-xs text-slate-500 italic">No messages in this room yet.</p>
            <p className="text-[11px] text-slate-600">Send a message below to start collaborating!</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender === username;
            return (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-sm space-y-1 ${
                  isMe
                    ? 'bg-indigo-950/30 border-indigo-800/40 ml-4'
                    : 'bg-slate-800/40 border-slate-800 mr-4'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`font-semibold text-xs ${isMe ? 'text-indigo-400' : 'text-cyan-400'}`}>
                    {msg.sender} {isMe && '(You)'}
                  </span>
                  <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                </div>
                <p className="text-slate-200 text-xs break-words leading-relaxed">{msg.text}</p>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="p-3 border-t border-slate-800 bg-slate-900 flex space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-indigo-500 transition"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-500 text-white p-2.5 rounded-lg transition shadow-md shadow-indigo-600/20 flex items-center justify-center"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
}
