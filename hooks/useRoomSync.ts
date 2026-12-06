'use client';

import { useEffect, useState } from 'react';
import * as Y from 'yjs';
import { WebsocketProvider } from 'y-websocket';
import { User, SupportedLanguage } from '@/types';

const USER_COLORS = [
  '#6366f1',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#f43f5e',
];

export function useRoomSync(roomId: string, username: string) {
  const [doc, setDoc] = useState<Y.Doc | null>(null);
  const [provider, setProvider] = useState<WebsocketProvider | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [connected, setConnected] = useState(false);
  const [sharedLanguage, setSharedLanguage] = useState<SupportedLanguage>('javascript');

  useEffect(() => {
    const ydoc = new Y.Doc();
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:1234';
    const wsProvider = new WebsocketProvider(wsUrl, roomId, ydoc);

    const randomColor = USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];

    wsProvider.awareness.setLocalStateField('user', {
      name: username,
      color: randomColor,
    });

    wsProvider.on('status', (event: { status: string }) => {
      setConnected(event.status === 'connected');
    });

    const handleAwarenessChange = () => {
      const states = wsProvider.awareness.getStates();
      const activeUsers: User[] = [];
      states.forEach((state, clientId) => {
        if (state.user) {
          activeUsers.push({
            clientId,
            name: state.user.name,
            color: state.user.color,
          });
        }
      });
      setUsers(activeUsers);
    };

    wsProvider.awareness.on('change', handleAwarenessChange);
    handleAwarenessChange();

    const metaMap = ydoc.getMap<string>('room-metadata');
    const handleMetaChange = () => {
      const lang = metaMap.get('language') as SupportedLanguage | undefined;
      if (lang) {
        setSharedLanguage(lang);
      }
    };
    metaMap.observe(handleMetaChange);

    setDoc(ydoc);
    setProvider(wsProvider);

    return () => {
      wsProvider.awareness.off('change', handleAwarenessChange);
      metaMap.unobserve(handleMetaChange);
      wsProvider.disconnect();
      ydoc.destroy();
    };
  }, [roomId, username]);

  const updateRoomLanguage = (lang: SupportedLanguage) => {
    setSharedLanguage(lang);
    if (doc) {
      doc.getMap<string>('room-metadata').set('language', lang);
    }
  };

  return { doc, provider, users, connected, sharedLanguage, updateRoomLanguage };
}
