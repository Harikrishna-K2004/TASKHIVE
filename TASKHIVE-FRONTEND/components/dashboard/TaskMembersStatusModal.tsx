'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { X, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ChatPanel from '@/components/dashboard/ChatPanel';
import { useAuth } from "@/lib/context/AuthContext";
import { useRouter } from "next/navigation";

type MemberProgress = {
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | string;
  updatedAt?: string | null;
};

type Props = {
  isOpen: boolean;
  onClose: () => void;
  task: any | null;
  projectMembers?: string[];
};

export default function TaskMembersStatusModal({
  isOpen,
  onClose,
  task,
  projectMembers = [],
}: Props) {
  const [activeTab, setActiveTab] = useState<'COMPLETED' | 'IN_PROGRESS' | 'PENDING'>('COMPLETED');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatPeer, setChatPeer] = useState<string | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUserEmail(localStorage.getItem("email"));
    }
  }, []);

  const getAuthToken = useCallback(() => {
    return typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (chatOpen) {
          setChatOpen(false);
          setChatPeer(null);
        } else {
          onClose();
        }
      }
    }
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, chatOpen, onClose]);

  useEffect(() => {
    if (!isLoggedIn) {
      router.push('/login');
    }
  }, [isLoggedIn, router]);

  if (!isOpen || !task) return null;

  const rawMap: Record<string, MemberProgress> = task.memberProgress || {};
  const allMemberEmails = Array.from(new Set([...(projectMembers || []), ...Object.keys(rawMap)]));

  const members = allMemberEmails.map((email) => {
    const p = rawMap[email] || { status: 'PENDING', updatedAt: null };
    return { email, status: p.status || 'PENDING', updatedAt: p.updatedAt || null };
  });

  const sortByUpdated = (list: typeof members) =>
    [...list].sort((a, b) => {
      const da = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const db = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return db - da;
    });

  const completed = sortByUpdated(members.filter((m) => m.status === 'COMPLETED'));
  const inProgress = sortByUpdated(members.filter((m) => m.status === 'IN_PROGRESS'));
  const pending = sortByUpdated(members.filter((m) => m.status === 'PENDING'));

  const formatDateTime = (iso?: string | null) => {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso || '—';
    }
  };

  const handleOpenChat = (peerEmail: string) => {
    if (peerEmail === currentUserEmail) return; // don’t open self-chat
    setChatPeer(peerEmail);
    setChatOpen(true);
  };


  if (!isLoggedIn) return null;

  const renderList = (list: typeof members) => {
    if (list.length === 0)
      return <div className="text-sm text-gray-500 p-4">No members here.</div>;
    return (
      <ul className="divide-y">
        {list.map((m) => (
          <li key={m.email} className="py-3 flex justify-between items-center">
            <div>
              <div className="text-sm font-medium">{m.email}</div>
              <div className="text-xs text-gray-500">
                Updated: {formatDateTime(m.updatedAt)}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-1 rounded text-white text-xs ${
                  m.status === 'COMPLETED'
                    ? 'bg-green-600'
                    : m.status === 'IN_PROGRESS'
                    ? 'bg-yellow-600'
                    : 'bg-gray-500'
                }`}
              >
                {m.status}
              </span>
              {currentUserEmail && m.email !== currentUserEmail && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenChat(m.email)}
                  title={`Chat with ${m.email}`}
                >
                  <MessageSquare className="w-4 h-4" />
                </Button>
              )}

            </div>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        aria-modal="true"
        role="dialog"
      >
        {/* backdrop */}
        <div className="absolute inset-0 bg-black/40" onClick={onClose} />

        <Card className="relative z-10 max-w-3xl w-full p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold">
              {task.taskName || 'Task Members Status'}
            </h3>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={onClose}>
                <X />
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-4">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('COMPLETED')}
                className={`px-3 py-1 rounded ${
                  activeTab === 'COMPLETED' ? 'bg-gray-900 text-white' : 'bg-gray-100'
                }`}
              >
                Completed ({completed.length})
              </button>
              <button
                onClick={() => setActiveTab('IN_PROGRESS')}
                className={`px-3 py-1 rounded ${
                  activeTab === 'IN_PROGRESS' ? 'bg-gray-900 text-white' : 'bg-gray-100'
                }`}
              >
                In Progress ({inProgress.length})
              </button>
              <button
                onClick={() => setActiveTab('PENDING')}
                className={`px-3 py-1 rounded ${
                  activeTab === 'PENDING' ? 'bg-gray-900 text-white' : 'bg-gray-100'
                }`}
              >
                Pending ({pending.length})
              </button>
            </div>
          </div>

          <div className="max-h-[60vh] overflow-auto">
            {activeTab === 'COMPLETED' && renderList(completed)}
            {activeTab === 'IN_PROGRESS' && renderList(inProgress)}
            {activeTab === 'PENDING' && renderList(pending)}
          </div>

          <div className="mt-4 flex justify-end">
            <Button onClick={onClose}>Close</Button>
          </div>
        </Card>
      </div>

      <ChatPanel
        isOpen={chatOpen}
        onClose={() => {
          setChatOpen(false);
          setChatPeer(null);
        }}
        currentUserEmail={currentUserEmail || ''}
        getAuthToken={getAuthToken}
        initialPeerEmail={chatPeer || undefined}
        wsUrl="http://localhost:8084/ws-chat"
      />
    </>
  );
}
