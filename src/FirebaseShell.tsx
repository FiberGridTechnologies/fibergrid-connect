import type { FormEvent } from "react";
import type { User } from "firebase/auth";
import { useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword,
  signOut, updateProfile, 
} from 'firebase/auth';
import {
  addDoc, collection, doc, getDoc, getDocs, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, where,
} from 'firebase/firestore';
import App from './App';
import { auth, db } from './firebase';
import './firebase-shell.css';

type Chat = { id: string; members: string[]; memberEmails?: string[]; title?: string; lastMessage?: string; updatedAt?: any };
type Message = { id: string; text: string; senderId: string; senderName?: string; createdAt?: any };

export default function FirebaseShell() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [chatError, setChatError] = useState('');

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setChecking(false); }), []);

  useEffect(() => {
    if (!user) { setChats([]); setActiveChat(''); return; }
    const q = query(collection(db, 'chats'), where('members', 'array-contains', user.uid));
    return onSnapshot(q, snap => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Chat));
      list.sort((a,b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
      setChats(list);
      if (!activeChat && list.length) setActiveChat(list[0].id);
    }, e => setChatError(e.message));
  }, [user]);

  useEffect(() => {
    if (!user || !activeChat) { setMessages([]); return; }
    const q = query(collection(db, 'chats', activeChat, 'messages'), orderBy('createdAt', 'asc'));
    return onSnapshot(q, snap => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() } as Message))), e => setChatError(e.message));
  }, [user, activeChat]);

  const active = useMemo(() => chats.find(c => c.id === activeChat), [chats, activeChat]);

  async function submitAuth(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      if (mode === 'register') {
        const credential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
        if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() });
        await setDoc(doc(db, 'users', credential.user.uid), {
          uid: credential.user.uid, name: name.trim() || email.split('@')[0],
          email: email.trim().toLowerCase(), createdAt: serverTimestamp(),
        });
      } else {
        await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      }
    } catch (err: any) { setError(err.message || 'Unable to sign in. Please try again.'); }
    finally { setBusy(false); }
  }

  async function startChat(e: FormEvent) {
    e.preventDefault(); if (!user) return; setChatError('');
    const targetEmail = contactEmail.trim().toLowerCase();
    if (!targetEmail || targetEmail === user.email?.toLowerCase()) { setChatError('Enter another user’s registered email.'); return; }
    try {
      const users = await getDocs(query(collection(db, 'users'), where('email', '==', targetEmail)));
      if (users.empty) { setChatError('No registered FiberGrid Connect user found with that email.'); return; }
      const target = users.docs[0].data();
      const members = [user.uid, target.uid].sort();
      const existing = chats.find(c => c.members.length === 2 && [...c.members].sort().join('|') === members.join('|'));
      if (existing) { setActiveChat(existing.id); setContactEmail(''); return; }
      const ref = await addDoc(collection(db, 'chats'), {
        members, memberEmails: [user.email || '', target.email || ''],
        title: target.name || target.email, lastMessage: '', createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      setActiveChat(ref.id); setContactEmail('');
    } catch (err: any) { setChatError(err.message || 'Could not start chat.'); }
  }

  async function sendMessage(e: FormEvent) {
    e.preventDefault(); if (!user || !activeChat || !newMessage.trim()) return;
    const text = newMessage.trim(); setNewMessage('');
    try {
      await addDoc(collection(db, 'chats', activeChat, 'messages'), {
        text, senderId: user.uid, senderName: user.displayName || user.email,
        createdAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'chats', activeChat), { lastMessage: text, updatedAt: serverTimestamp() }, { merge: true });
    } catch (err: any) { setChatError(err.message || 'Message could not be sent.'); setNewMessage(text); }
  }

  if (checking) return <div className="fg-auth-screen"><div className="fg-auth-card">Loading FiberGrid Connect…</div></div>;
  if (!user) return <div className="fg-auth-screen"><form className="fg-auth-card" onSubmit={submitAuth}>
    <div className="fg-brand">FIBERGRID <span>CONNECT</span></div><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    <p>Sign in to connect with FiberGrid Technologies clients and team.</p>
    {mode === 'register' && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" required /></label>}
    <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com" required /></label>
    <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters" minLength={6} required /></label>
    {error && <div className="fg-error">{error}</div>}
    <button className="fg-primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    <button type="button" className="fg-switch" onClick={()=>{setMode(mode === 'login' ? 'register' : 'login');setError('')}}>{mode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}</button>
    <small>No authenticator app or OTP required. Use your email and password.</small>
  </form></div>;

  return <><div className="fg-topbar"><div><b>FiberGrid Connect</b><small>{user.displayName || user.email}</small></div><div className="fg-top-actions"><button onClick={()=>setChatOpen(v=>!v)}>Chats</button><button onClick={()=>signOut(auth)}>Sign out</button></div></div><App />
    {chatOpen && <div className="fg-chat-panel"><div className="fg-chat-head"><b>Messages</b><button onClick={()=>setChatOpen(false)}>×</button></div>
      <form className="fg-new-chat" onSubmit={startChat}><input type="email" placeholder="Start chat with registered email" value={contactEmail} onChange={e=>setContactEmail(e.target.value)} required/><button>New chat</button></form>
      {chatError && <div className="fg-error fg-chat-error">{chatError}</div>}
      <div className="fg-chat-body"><aside className="fg-chat-list">{chats.map(c=><button className={activeChat===c.id?'selected':''} key={c.id} onClick={()=>setActiveChat(c.id)}><b>{c.title || c.memberEmails?.find(x=>x!==user.email) || 'Chat'}</b><small>{c.lastMessage || 'Start a conversation'}</small></button>)}</aside>
        <section className="fg-thread"><div className="fg-thread-title">{active?.title || 'Select a conversation'}</div><div className="fg-messages">{messages.map(m=><div className={m.senderId===user.uid?'mine':'theirs'} key={m.id}><small>{m.senderName || 'Member'}</small><p>{m.text}</p></div>)}</div><form className="fg-send" onSubmit={sendMessage}><input value={newMessage} onChange={e=>setNewMessage(e.target.value)} placeholder={activeChat?'Write a message…':'Select a chat first'} disabled={!activeChat}/><button disabled={!activeChat || !newMessage.trim()}>Send</button></form></section>
      </div><small className="fg-chat-note">Direct text chat · Audio/video calling will be added in the next stage.</small>
    </div>}
  </>;
}
