'use client';

import { useState, useEffect, useRef } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { ref, onValue, push, set, serverTimestamp, off } from 'firebase/database';
import { db, rtdb, auth } from '@/lib/firebase';
import { UserProfile } from '@/lib/types/models';
import { Container } from '@/components/shared/Container';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Send, User, MessageSquare, Loader2, Search } from 'lucide-react';

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
}

export default function AdminMessagesPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const snap = await getDocs(collection(db, 'users'));
        const userList = snap.docs
          .map(doc => ({ ...doc.data(), uid: doc.id } as UserProfile))
          .filter(u => !u.roles.includes('ADMIN')); // Only show non-admins
        setUsers(userList);
      } catch (err) {
        console.error("Failed to fetch users", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!selectedUser) {
      setMessages([]);
      return;
    }

    const chatRef = ref(rtdb, `admin_chats/${selectedUser.uid}/messages`);
    const unsubscribe = onValue(chatRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messageList = Object.entries(data).map(([id, msg]: [string, any]) => ({
          id,
          ...msg
        })).sort((a, b) => a.timestamp - b.timestamp);
        setMessages(messageList);
      } else {
        setMessages([]);
      }
    });

    return () => off(chatRef);
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || !auth.currentUser) return;

    setSending(true);
    try {
      const chatRef = ref(rtdb, `admin_chats/${selectedUser.uid}/messages`);
      const newMessageRef = push(chatRef);
      await set(newMessageRef, {
        senderId: auth.currentUser.uid,
        text: newMessage.trim(),
        timestamp: serverTimestamp()
      });
      setNewMessage('');
    } catch (err) {
      console.error("Failed to send message", err);
    } finally {
      setSending(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Container className="py-12 flex justify-center items-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </Container>
    );
  }

  return (
    <Container className="flex-1 flex flex-col min-h-0 py-8 overflow-hidden">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50">
        <div>
          <h1 className="text-h1 text-ink mb-1 flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-brand" /> Support Messages
          </h1>
          <p className="text-body text-ink-muted">Chat with users to provide assistance or clarify details.</p>
        </div>
      </div>

      <div className="flex gap-6 flex-1 min-h-0">
        {/* User List Sidebar */}
        <Card className="w-80 flex flex-col border-border/40 overflow-hidden bg-white rounded-[32px] shadow-xl shadow-black/[0.02]">
          <div className="p-6 border-b border-border/40 bg-surface-secondary/20">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-faint" />
              <Input 
                placeholder="Search users..." 
                className="pl-11 bg-white text-sm h-11 rounded-xl border-border/40 focus:ring-brand/20 transition-all font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {filteredUsers.map(user => (
              <button
                key={user.uid}
                onClick={() => setSelectedUser(user)}
                className={`w-full p-4 flex items-center gap-4 rounded-2xl transition-all group ${
                  selectedUser?.uid === user.uid 
                    ? 'bg-brand text-white shadow-lg shadow-brand/20' 
                    : 'hover:bg-surface-secondary/50 text-ink'
                }`}
              >
                <Avatar className={`w-11 h-11 border-2 ${selectedUser?.uid === user.uid ? 'border-white/20' : 'border-border/40'}`}>
                  <AvatarImage src={user.photoURL || undefined} />
                  <AvatarFallback className={`${selectedUser?.uid === user.uid ? 'bg-white/20 text-white' : 'bg-brand-light text-brand'} text-xs font-black uppercase`}>
                    {user.displayName?.slice(0, 2) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="text-left overflow-hidden">
                  <div className={`text-sm font-black truncate tracking-tight ${selectedUser?.uid === user.uid ? 'text-white' : 'text-ink'}`}>{user.displayName}</div>
                  <div className={`text-[11px] font-medium truncate ${selectedUser?.uid === user.uid ? 'text-white/60' : 'text-ink-muted'}`}>{user.email}</div>
                </div>
              </button>
            ))}
            {filteredUsers.length === 0 && (
              <div className="p-10 text-center">
                <p className="text-[10px] font-black uppercase tracking-widest text-ink-faint">No users</p>
              </div>
            )}
          </div>
        </Card>

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col border-border/40 overflow-hidden bg-white rounded-[32px] shadow-xl shadow-black/[0.02]">
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="px-8 py-5 border-b border-border/40 bg-white flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="w-10 h-10 border-2 border-border/20">
                    <AvatarImage src={selectedUser.photoURL || undefined} />
                    <AvatarFallback className="bg-brand-light text-brand text-xs font-black uppercase">
                      {selectedUser.displayName?.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-base font-black text-ink tracking-tight">{selectedUser.displayName}</div>
                    <div className="text-[10px] text-teal font-black uppercase tracking-wider flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-teal shadow-[0_0_8px_rgba(20,184,166,0.5)]"></span> Active Support
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-surface-secondary/5">
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 rounded-[24px] bg-brand/10 flex items-center justify-center mb-6 shadow-xl shadow-brand/5 border border-brand/10">
                      <MessageSquare className="w-10 h-10 text-brand" />
                    </div>
                    <h4 className="text-xl font-black text-ink tracking-tight mb-2">No messages yet</h4>
                    <p className="text-sm font-medium text-ink-muted max-w-[240px]">Start a conversation with {selectedUser.displayName} to assist them.</p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === auth.currentUser?.uid;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`group relative max-w-[75%] px-6 py-4 rounded-[24px] text-sm shadow-sm transition-all hover:shadow-md ${
                          isMe 
                            ? 'bg-brand text-white rounded-tr-none shadow-brand/10' 
                            : 'bg-white border border-border/40 text-ink rounded-tl-none'
                        }`}>
                          <div className="font-medium leading-relaxed">{msg.text}</div>
                          <div className={`text-[10px] mt-2 font-black uppercase tracking-widest opacity-60 ${isMe ? 'text-right' : 'text-left'}`}>
                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-6 border-t border-border/40 bg-white">
                <div className="flex gap-4">
                  <Input 
                    placeholder="Type your message..." 
                    className="flex-1 bg-surface-secondary/30 h-14 rounded-2xl px-6 border-border/40 focus:ring-brand/20 transition-all font-medium focus:bg-white"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    disabled={sending}
                  />
                  <Button type="submit" size="icon" disabled={sending || !newMessage.trim()} className="shrink-0 bg-brand hover:bg-brand-dark h-14 w-14 rounded-2xl shadow-xl shadow-brand/20 transition-all active:scale-90">
                    {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-surface-secondary/10">
              <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-4">
                <User className="w-8 h-8 text-brand" />
              </div>
              <h3 className="text-h3 text-ink mb-2">Select a user</h3>
              <p className="text-body text-ink-muted max-w-sm">
                Choose a member from the sidebar to open the communication channel.
              </p>
            </div>
          )}
        </Card>
      </div>
    </Container>
  );
}
