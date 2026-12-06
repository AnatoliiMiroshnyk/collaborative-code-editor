'use client';

import React from 'react';
import { User } from '@/types';

interface AvatarsProps {
  users: User[];
}

export default function Avatars({ users }: AvatarsProps) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
        Active Collaborators ({users.length})
      </h3>
      <div className="flex flex-wrap gap-2">
        {users.map((u) => (
          <div
            key={u.clientId}
            className="flex items-center space-x-2 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-full text-xs text-slate-200"
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: u.color }}
            />
            <span className="font-medium truncate max-w-[120px]">{u.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
