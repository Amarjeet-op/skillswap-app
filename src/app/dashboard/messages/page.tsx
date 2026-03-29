'use client';

import { useState, useEffect, useRef } from 'react';
import { ref, onValue, push, set, serverTimestamp, off, DataSnapshot } from 'firebase/database';
import { rtdb, auth, db } from '@/lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, QuerySnapshot, DocumentData, getDocs } from 'firebase/firestore';
import { Container } from '@/components/shared/Container';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, MessageSquare, Loader2, ShieldCheck, Heart, Star, CheckCircle2, Trash2 } from 'lucide-react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { hideConversation } from '@/lib/services/swapService';

interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
}

interface Conversation {
  id: string; // chatId for P2P, 'support' for admin
  type: 'support' | 'p2p';
  title: string;
  subtitle: string;
  otherUserId?: string;
  swapId?: string;
}

const DEFAULT_ADMIN_CONV: Conversation = {
  id: 'support',
  type: 'support',
  title: 'Admin Support',
  subtitle: 'Official Channel'
};

export default function MessagesHub() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [activeSwapData, setActiveSwapData] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll parent main to top on mount to fix 'stuck' alignment
    const main = document.querySelector('main');
    if (main) main.scrollTop = 0;
  }, []);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) return;

      // 1. Initialize Conversations
      setActiveChat(prev => prev || DEFAULT_ADMIN_CONV);

      // 2. Fetch Swap Requests to build peer conversations
      const qSent = query(collection(db, 'swapRequests'), where('senderId', '==', user.uid));
      const qReceived = query(collection(db, 'swapRequests'), where('receiverId', '==', user.uid));

      let sentDocs: any[] = [];
      let receivedDocs: any[] = [];

      const updateConversations = () => {
        const allDocs = [...sentDocs, ...receivedDocs];
        // Unique by doc.id to avoid duplicates if user is both sender and receiver (unlikely but safe)
        const uniqueDocs = allDocs.filter((v, i, a) => a.findIndex(t => t.id === v.id) === i);
        
        const p2pConvs = uniqueDocs
          .filter(doc => {
            const data = doc.data();
            return !data.hiddenBy?.includes(user.uid);
          })
          .map(doc => {
            const data = doc.data();
            const otherUserId = data.senderId === user.uid ? data.receiverId : data.senderId;
            const chatId = [user.uid, otherUserId].sort().join('_');
            return {
              id: chatId,
              type: 'p2p',
              title: data.skillTitle || 'Skill Swap',
              subtitle: data.status === 'ACCEPTED' ? 'Active Exchange' : 'Swap Request',
              otherUserId,
              swapId: doc.id
            } as Conversation;
          });

        // Unique by chatId
        const uniqueConvs = [DEFAULT_ADMIN_CONV, ...p2pConvs].filter((v, i, a) => a.findIndex(t => (t.id === v.id)) === i);
        setConversations(uniqueConvs);
      };

      const unsubSent = onSnapshot(qSent, (snapshot) => {
        sentDocs = snapshot.docs;
        updateConversations();
      }, (err) => console.error("Sent Swaps Error:", err));

      const unsubReceived = onSnapshot(qReceived, (snapshot) => {
        receivedDocs = snapshot.docs;
        updateConversations();
      }, (err) => console.error("Received Swaps Error:", err));

      return () => {
        unsubSent();
        unsubReceived();
      };
    });

    return () => unsubscribeAuth();
  }, []);

  // 3. Listen to messages for the activeChat
  useEffect(() => {
    if (!auth.currentUser || !activeChat) return;

    // 3. Listen to messages for the activeChat
    const chatPath = activeChat.type === 'support' 
      ? `admin_chats/${auth.currentUser.uid}/messages`
      : `direct_chats/${activeChat.id}/messages`;

    // 4. If P2P, fetch swap metadata directly by ID
    let unsubSwap: (() => void) | null = null;
    if (activeChat.type === 'p2p' && activeChat.swapId) {
      unsubSwap = onSnapshot(doc(db, 'swapRequests', activeChat.swapId), (doc) => {
        if (doc.exists()) {
          const data = doc.data();
          // If the chat becomes hidden for the current user while they are viewing it, switch back to admin support
          if (data.hiddenBy?.includes(auth.currentUser?.uid)) {
            setActiveChat(DEFAULT_ADMIN_CONV);
            return;
          }
          setActiveSwapData({ id: doc.id, ...data });
        }
      }, (err) => {
        console.error("Swap Data Error:", err);
      });
    } else {
      setActiveSwapData(null);
    }

    // 5. Message listener from Realtime Database
    const chatRef = ref(rtdb, chatPath);
    setLoading(true);
    
    const unsubscribeMessages = onValue(chatRef, (snapshot) => {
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
      setLoading(false);
    }, (error) => {
      console.error("RTDB Error:", error);
      setLoading(false);
    });

    return () => {
      off(chatRef);
      if (unsubSwap) unsubSwap();
    };
  }, [activeChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleDeleteConversation = async (e: React.MouseEvent, conv: Conversation) => {
    e.stopPropagation();
    if (!auth.currentUser || conv.type === 'support' || !conv.swapId) return;

    if (window.confirm('Are you sure you want to remove this chat?')) {
      try {
        await hideConversation(conv.swapId, auth.currentUser.uid);
        // The onSnapshot in the activeChat effect will handle the actual switching
        // but we can also do it here for immediate UX response
        if (activeChat?.id === conv.id) {
          setActiveChat(DEFAULT_ADMIN_CONV);
        }
      } catch (err) {
        console.error("Failed to hide conversation", err);
        alert("Failed to hide conversation. Please try again.");
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !auth.currentUser || !activeChat) return;

    setSending(true);
    try {
      const chatPath = activeChat.type === 'support' 
        ? `admin_chats/${auth.currentUser.uid}/messages` 
        : `direct_chats/${activeChat.id}/messages`;
        
      const chatRef = ref(rtdb, chatPath);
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

  return (
    <Container className="flex-1 flex flex-col min-h-0 py-8 overflow-hidden">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50 shrink-0">
        <div>
          <h1 className="text-h1 text-ink mb-1">Messages</h1>
          <p className="text-body text-ink-muted">Communicate with neighbors and platform support.</p>
        </div>
      </div>
      
      <Card className="flex-1 flex flex-col min-h-0 overflow-hidden border-border/50 bg-surface shadow-2xl shadow-brand/5">
        <div className="flex flex-1 h-full">
          {/* Sidebar */}
          <div className="w-1/3 border-r border-border/50 flex flex-col bg-surface-secondary/10">
            <div className="p-4 bg-white/50 border-b border-border/50">
              <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider">Conversations</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              {conversations.map((conv) => (
                <div 
                  key={conv.id}
                  onClick={() => setActiveChat(conv)}
                  className={`group w-full p-4 flex items-center justify-between transition-colors text-left border-b border-border/10 cursor-pointer ${
                    activeChat?.id === conv.id ? 'bg-brand/5 border-l-4 border-l-brand shadow-inner' : 'hover:bg-surface-secondary/50'
                  }`}
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                      conv.type === 'support' ? 'bg-brand/10 border border-brand/20' : 'bg-surface-tertiary border border-border/50'
                    }`}>
                      {conv.type === 'support' ? (
                        <ShieldCheck className="w-5 h-5 text-brand" />
                      ) : (
                        <Avatar className="w-full h-full">
                          <AvatarFallback className="bg-brand-light text-brand text-xs font-bold">
                            {conv.title.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                      )}
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-sm font-bold text-ink flex items-center gap-2">
                        {conv.title} {conv.type === 'support' && <Badge className="bg-brand text-[10px] h-4 py-0">OFFICIAL</Badge>}
                      </div>
                      <p className="text-xs text-ink-muted truncate">{conv.subtitle}</p>
                    </div>
                  </div>

                  {conv.type === 'p2p' && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-60 hover:opacity-100 hover:text-destructive transition-all h-8 w-8"
                      onClick={(e) => handleDeleteConversation(e, conv)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}

              {conversations.length === 1 && (
                <div className="p-8 text-center">
                   <div className="w-12 h-12 rounded-full bg-surface-tertiary/20 flex items-center justify-center mx-auto mb-3">
                     <Heart className="w-6 h-6 text-brand/30" />
                   </div>
                   <p className="text-xs text-ink-muted leading-relaxed">Swap-specific chats will appear here once you initiate a skill exchange request.</p>
                </div>
              )}
            </div>
          </div>

          {/* Chat Pane */}
          <div className="flex-1 flex flex-col bg-surface">
            {loading ? (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-brand" />
              </div>
            ) : !activeChat ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-surface-tertiary/20 flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-brand/20" />
                </div>
                <h3 className="text-h3 text-ink mb-2">No Conversation Selected</h3>
                <p className="text-body text-ink-muted max-w-xs">
                  Pick a chat from the sidebar to start coordinating your skill swap.
                </p>
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-border/50 flex items-center justify-between bg-white shadow-sm z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center">
                      {activeChat?.type === 'support' ? <ShieldCheck className="w-4 h-4 text-brand" /> : <MessageSquare className="w-4 h-4 text-brand" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-ink">{activeChat?.title}</h4>
                      <p className="text-[10px] text-brand/70 font-medium">
                        {activeChat?.type === 'support' ? 'Verified Official Channel' : 'Neighbor Exchange Thread'}
                      </p>
                    </div>
                  </div>
                </div>


                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-surface-secondary/5">
                  <div className="max-w-[80%] mx-auto bg-brand/5 border border-brand/10 rounded-xl p-4 mb-8 text-center">
                    <p className="text-xs text-ink-muted leading-relaxed italic">
                      {activeChat?.type === 'support' 
                        ? '"This is a direct line to our administration team. Please use this thread for dispute resolution, technical issues, or general platform inquiries."'
                        : `"Coordinating a skill swap for '${activeChat?.title}'. Please ensure both parties agree on a time and place before marking as completed."`}
                    </p>
                  </div>

                  {messages.map((msg) => {
                    const isMe = msg.senderId === auth.currentUser?.uid;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-sm relative ${
                          isMe 
                            ? 'bg-brand text-white rounded-tr-none' 
                            : 'bg-white border border-border/50 text-ink rounded-tl-none'
                        }`}>
                          {msg.text}
                          <div className={`text-[9px] mt-1.5 opacity-60 font-medium ${isMe ? 'text-right' : 'text-left'}`}>
                            {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={handleSendMessage} className="p-4 border-t border-border/50 bg-white">
                  <div className="flex gap-2 max-w-4xl mx-auto">
                    <Input 
                      placeholder={
                        activeChat?.type === 'support' 
                          ? "Ask the administration anything..." 
                          : activeSwapData?.status === 'PENDING'
                            ? "Chat will be enabled once swap is accepted"
                            : "Message your neighbor..."
                      } 
                      className="flex-1 bg-surface-secondary/30 h-11 px-4 text-sm"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      disabled={sending || (activeChat?.type === 'p2p' && activeSwapData?.status === 'PENDING')}
                    />
                    <Button 
                      type="submit" 
                      size="icon" 
                      disabled={sending || !newMessage.trim() || (activeChat?.type === 'p2p' && activeSwapData?.status === 'PENDING')} 
                      className="shrink-0 bg-brand hover:bg-brand-dark h-11 w-11 shadow-md shadow-brand/20"
                    >
                      {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </Card>
    </Container>
  );
}
