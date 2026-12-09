'use client';
import React, { Suspense, useEffect, useState, useRef, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import { MessageSquare, Send, Search, User, ExternalLink } from 'lucide-react';

interface ChatContact {
  id: number;
  name: string;
  email?: string;
  role?: string;
  company_name?: string;
  avatar_url?: string;
  last_message?: string;
  last_message_time?: string;
}

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  message: string;
  created_at: string;
}

function DoctorChatContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const initialPatientId = searchParams.get('patientId');

  const userId = Number((session?.user as any)?.id || 0);

  const [contacts, setContacts] = useState<ChatContact[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(
    initialPatientId ? Number(initialPatientId) : null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const loadContacts = useCallback(async () => {
    try {
      const [recentRes, progRes] = await Promise.all([
        fetch('/api/chat/recent'),
        fetch('/api/programs'),
      ]);
      const recentData = recentRes.ok ? await recentRes.json() : { chats: [] };
      const progData = progRes.ok ? await progRes.json() : { programs: [] };

      const map = new Map<number, ChatContact>();

      // Add recent chats first (preserve latest message info)
      for (const c of recentData.chats || []) {
        map.set(Number(c.id), {
          id: Number(c.id),
          name: c.name || 'Pasien',
          role: c.role,
          avatar_url: c.avatar_url,
          last_message: c.last_message,
          last_message_time: c.last_message_time,
        });
      }

      // Merge assigned patients so doctor can start new chats too
      for (const p of progData.programs || []) {
        const pid = Number(p.user_id);
        if (!pid) continue;
        const existing = map.get(pid);
        if (existing) {
          existing.email = p.patient_email;
          existing.company_name = p.company_name;
        } else {
          map.set(pid, {
            id: pid,
            name: p.patient_name || p.patient_email || `Pasien #${pid}`,
            email: p.patient_email,
            company_name: p.company_name,
            role: 'pasien',
          });
        }
      }

      const list = Array.from(map.values()).sort((a, b) => {
        const tA = a.last_message_time ? new Date(a.last_message_time).getTime() : 0;
        const tB = b.last_message_time ? new Date(b.last_message_time).getTime() : 0;
        if (tB !== tA) return tB - tA;
        return a.name.localeCompare(b.name);
      });

      setContacts(list);
      if (!selectedId && list.length > 0) {
        setSelectedId(initialPatientId ? Number(initialPatientId) : list[0].id);
      }
    } catch (e) {
      console.error('Failed to load chat contacts:', e);
    } finally {
      setLoadingContacts(false);
    }
  }, [initialPatientId, selectedId]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const loadMessages = useCallback(async (otherId: number, silent = false) => {
    if (!silent) setLoadingMessages(true);
    try {
      const res = await fetch(`/api/chat/messages/${otherId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (e) {
      console.error('Failed to load messages:', e);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    loadMessages(selectedId, false);
    const interval = setInterval(() => loadMessages(selectedId, true), 5000);
    return () => clearInterval(interval);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !newMessage.trim() || sending) return;
    const text = newMessage.trim();
    setNewMessage('');
    setSending(true);

    try {
      const res = await fetch('/api/chat/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: selectedId, message: text }),
      });

      if (res.ok) {
        const optimistic: Message = {
          id: Date.now(),
          sender_id: userId,
          receiver_id: selectedId,
          message: text,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, optimistic]);
        setContacts((prev) =>
          prev.map((c) =>
            c.id === selectedId
              ? { ...c, last_message: text, last_message_time: optimistic.created_at }
              : c
          )
        );
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  }

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
      (c.company_name && c.company_name.toLowerCase().includes(search.toLowerCase()))
  );

  const selectedContact = contacts.find((c) => c.id === selectedId) || null;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Chat Pasien</h1>
        <p className="text-slate-400 text-sm">
          Komunikasi langsung dengan pasien program wellness Anda.
        </p>
      </div>

      <div className="glass overflow-hidden shadow-xl shadow-black/20 grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-220px)] min-h-[520px]">
        {/* Left Pane: Contacts List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col min-h-0">
          <div className="p-4 border-b border-slate-800/80 bg-slate-900/40">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari pasien..."
                className="input-field pl-10 bg-slate-900/70 text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60">
            {loadingContacts ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 bg-slate-800/50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                Belum ada percakapan atau pasien.
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const isActive = contact.id === selectedId;
                return (
                  <button
                    key={contact.id}
                    type="button"
                    onClick={() => setSelectedId(contact.id)}
                    className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                      isActive
                        ? 'bg-indigo-500/15 border-l-2 border-indigo-500'
                        : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold flex-shrink-0 overflow-hidden">
                      {contact.avatar_url ? (
                        <img
                          src={contact.avatar_url}
                          alt={contact.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        contact.name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white truncate">{contact.name}</p>
                        {contact.last_message_time && (
                          <span className="text-[10px] text-slate-500 flex-shrink-0">
                            {new Date(contact.last_message_time).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {contact.last_message || contact.company_name || 'Mulai percakapan...'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Conversation */}
        <div className="lg:col-span-8 flex flex-col min-h-0 bg-slate-950/30">
          {!selectedContact ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/60 flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 text-indigo-400" />
              </div>
              <p className="text-white font-semibold">Pilih Pasien untuk Memulai Chat</p>
              <p className="text-xs text-slate-500 mt-1">
                Pilih nama pasien dari daftar di sebelah kiri untuk melihat atau mengirim pesan.
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-slate-800/80 bg-slate-900/50 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-300 font-bold flex-shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white truncate">{selectedContact.name}</h2>
                    <p className="text-xs text-slate-400 truncate">
                      {selectedContact.company_name || selectedContact.email || 'Pasien Wellness'}
                    </p>
                  </div>
                </div>
                <Link
                  href={`/doctor/programs/${selectedContact.id}`}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20"
                >
                  Detail Program
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="w-8 h-8 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500 text-sm">
                    <p>Belum ada pesan dengan {selectedContact.name}.</p>
                    <p className="text-xs mt-1">Kirim pesan pertama di bawah ini.</p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = Number(m.sender_id) === userId;
                    return (
                      <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                            isMe
                              ? 'bg-indigo-600 text-white rounded-tr-none shadow-lg shadow-indigo-500/15'
                              : 'bg-slate-800/90 text-slate-100 border border-slate-700/60 rounded-tl-none'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{m.message}</p>
                          <p
                            className={`text-[10px] mt-1.5 ${
                              isMe ? 'text-indigo-200 text-right' : 'text-slate-400'
                            }`}
                          >
                            {new Date(m.created_at).toLocaleTimeString('id-ID', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSend}
                className="p-4 border-t border-slate-800/80 bg-slate-900/50 flex items-center gap-3"
              >
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Ketik pesan untuk ${selectedContact.name}...`}
                  className="input-field flex-1 bg-slate-950/70"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || sending}
                  className="btn-indigo px-5 py-2.5 flex items-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  Kirim
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function DoctorChatPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        </DashboardLayout>
      }
    >
      <DoctorChatContent />
    </Suspense>
  );
}
