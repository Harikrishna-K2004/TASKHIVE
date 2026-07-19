// src/components/dashboard/ChatPanel.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Send } from 'lucide-react';

interface ChatMessage {
  id?: number | string;
  senderEmail: string;
  receiverEmail: string;
  content: string;
  status?: 'SENT' | 'DELIVERED' | 'READ';
  timestamp?: string; // ISO string
}

interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail?: string | null;
  wsUrl?: string;
  getAuthToken?: () => string | null;
  initialPeerEmail?: string | null;
}

export default function ChatPanel({
  isOpen,
  onClose,
  currentUserEmail,
  wsUrl = 'http://localhost:8000/ws-chat',
  getAuthToken,
  initialPeerEmail = null,
}: ChatPanelProps) {
  const [peerEmail, setPeerEmail] = useState<string | null>(initialPeerEmail);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [connected, setConnected] = useState(false);

  const clientRef = useRef<any>(null);
  const subscriptionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const resolvedEmail =
    currentUserEmail ||
    (typeof window !== 'undefined' && localStorage.getItem('email')) ||
    null;

  const resolveToken = () => {
    if (getAuthToken) return getAuthToken();
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token') || null;
    }
    return null;
  };

  // when initialPeerEmail changes
  useEffect(() => {
    setPeerEmail(initialPeerEmail ?? null);
  }, [initialPeerEmail]);

  // load history when panel opens and peer is set
  useEffect(() => {
    if (!isOpen || !peerEmail || !resolvedEmail) return;

    const token = resolveToken();
    console.log(resolvedEmail , " " , peerEmail);
    const gatewayUrl = 'http://localhost:8000';
    const url = `${gatewayUrl}/chat/history?user1=${encodeURIComponent(
      resolvedEmail
    )}&user2=${encodeURIComponent(peerEmail)}`;

    fetch(url, {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => {
        if (!r.ok) throw new Error(`History fetch failed: ${r.status}`);
        return r.json();
      })
      .then((history: ChatMessage[]) => {
        setMessages(history || []);
      })
      .catch((err) => {
        console.warn('Could not load chat history', err);
      });
  }, [isOpen, peerEmail, resolvedEmail]);

  // STOMP connect / subscribe
  useEffect(() => {
    if (!isOpen) {
      disconnectStomp();
      return;
    }
    if (!resolvedEmail) {
      console.warn('ChatPanel: no current user email — chat will not connect.');
      return;
    }

    let active = true;
    (async () => {
      try {
        const SockJS = (await import('sockjs-client')).default;
        const { Client } = await import('@stomp/stompjs');

        const token = resolveToken();
        const sockJsFactory = () => new SockJS(wsUrl);

        const client = new Client({
          webSocketFactory: sockJsFactory,
          connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
          reconnectDelay: 5000,
          heartbeatIncoming: 10000,
          heartbeatOutgoing: 10000,
          onConnect: () => {
            if (!active) return;
            setConnected(true);
            subscriptionRef.current = client.subscribe(
              `/topic/${resolvedEmail}`,
              (msg: any) => {
                if (!msg.body) return;
                try {
                  const payload = JSON.parse(msg.body);
                  setMessages((prev) => [...prev, payload]);
                } catch (e) {
                  console.warn('Failed to parse STOMP message body', e);
                }
              }
            );
          },
          onStompError: (frame: any) => {
            console.error('Broker error: ' + frame?.headers?.message, frame);
          },
          onWebSocketClose: () => setConnected(false),
          onDisconnect: () => setConnected(false),
        });

        client.activate();
        clientRef.current = client;
      } catch (e) {
        console.error('Failed to init STOMP client', e);
      }
    })();

    return () => {
      active = false;
      disconnectStomp();
    };
  }, [isOpen, resolvedEmail, wsUrl]);

  function disconnectStomp() {
    if (subscriptionRef.current) {
      try {
        subscriptionRef.current.unsubscribe();
      } catch {}
      subscriptionRef.current = null;
    }
    if (clientRef.current) {
      try {
        clientRef.current.deactivate();
      } catch {}
      clientRef.current = null;
    }
    setConnected(false);
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  function sendMessage() {
    const trimmed = draft.trim();
    if (!trimmed || !peerEmail || !resolvedEmail) return;

    const payload: ChatMessage = {
      senderEmail: resolvedEmail,
      receiverEmail: peerEmail,
      content: trimmed,
      timestamp: new Date().toISOString(),
      status: 'SENT',
    };

    setMessages((m) => [...m, payload]);
    setDraft('');

    try {
      if (clientRef.current && clientRef.current.publish) {
        clientRef.current.publish({
          destination: '/app/chat',
          body: JSON.stringify(payload),
        });
      }
    } catch (e) {
      console.error('Send error', e);
    }
  }

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, x: 400 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 400 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="fixed top-0 right-0 h-full z-50 flex"
            style={{ width: '360px', maxWidth: '100vw' }} // fixed width, never hidden
            role="dialog"
            aria-modal="true"
          >
            <div className="flex-1 h-full bg-white/95 dark:bg-slate-900 border-l border-white/20 shadow-lg flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b">
                <div className="flex items-center space-x-3">
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Chat
                  </div>
                  <div className="text-xs text-gray-500">
                    ({connected ? 'online' : 'offline'})
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {initialPeerEmail ? (
                    <div className="text-sm px-2 py-1 border rounded bg-transparent">
                      {peerEmail}
                    </div>
                  ) : (
                    <input
                      type="email"
                      placeholder="recipient@example.com"
                      value={peerEmail ?? ''}
                      onChange={(e) => setPeerEmail(e.target.value)}
                      className="text-sm px-2 py-1 border rounded bg-transparent"
                      style={{ minWidth: 220 }}
                    />
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                    aria-label="Close chat"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <div className="text-center text-sm text-gray-500 mt-6">
                    No messages yet. Say hello 👋
                  </div>
                )}

                {messages.map((m, idx) => {
                  const mine = m.senderEmail === resolvedEmail;
                  return (
                    <div
                      key={idx}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <Card
                        className={`${
                          mine
                            ? 'bg-blue-50 border-blue-200'
                            : 'bg-gray-100 border-gray-200'
                        } max-w-[80%]`}
                      >
                        <CardContent className="p-3">
                          <div className="text-sm text-gray-900">{m.content}</div>
                          <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                            <span>{mine ? 'You' : m.senderEmail}</span>
                            <span>{formatTime(m.timestamp)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}

                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-3 border-t">
                <div className="flex items-center gap-2">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        sendMessage();
                      }
                    }}
                    placeholder={
                      peerEmail
                        ? `Message ${peerEmail}`
                        : 'Select a recipient to type a message'
                    }
                    className="flex-1 resize-none px-3 py-2 rounded border bg-white/95 dark:bg-slate-800 text-sm"
                    rows={2}
                    disabled={!peerEmail}
                  />
                  <Button onClick={sendMessage} disabled={!draft.trim() || !peerEmail}>
                    <Send className="w-4 h-4" />
                    <span className="sr-only">Send</span>
                  </Button>
                </div>
                <div className="mt-2 text-xs text-gray-400">
                  Tip: Press{' '}
                  <kbd className="px-1 bg-slate-100 rounded">Ctrl + Enter</kbd> to
                  send
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
