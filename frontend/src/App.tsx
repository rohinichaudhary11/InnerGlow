import { FormEvent, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Brain, Check, Heart, Leaf, LockKeyhole, Moon, Sparkles, Sun, Wind } from "lucide-react";
import toast from "react-hot-toast";
import { authApi, ChatResponse, User, wellnessApi } from "./services/api";

const features = [
  { icon: Brain, title: "AI Emotional Companion", copy: "A thoughtful space to express what is on your mind, with careful emotion estimates—not diagnoses." },
  { icon: Sparkles, title: "Smart Mood Tracking", copy: "Turn small check-ins into a clearer picture of your patterns over time." },
  { icon: Heart, title: "Personal Reflection Journal", copy: "Write privately, revisit your thoughts, and make room for meaningful reflection." },
  { icon: Wind, title: "Guided Wellness Studio", copy: "Use calming breathing and grounding exercises whenever you need a reset." },
  { icon: Leaf, title: "Personal Insights", copy: "Notice trends in your own records with language that stays grounded and respectful." },
  { icon: Check, title: "Practical Recommendations", copy: "Get transparent, optional next steps connected to your recent check-ins." },
];

function Orb() {
  return <div className="orb-wrap" aria-hidden="true"><div className="orb"><span className="orb-core" /><i /><i /><i /></div><div className="orb-caption"><span className="status-dot" /> A calmer moment starts here</div></div>;
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("innerglow_theme") || "dark");
  const [user, setUser] = useState<User | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [showDashboard, setShowDashboard] = useState(false);

  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("innerglow_theme", theme); }, [theme]);
  useEffect(() => { authApi.me().then((response) => { setUser(response.data); setShowDashboard(true); }).catch(() => undefined); }, []);

  const openAuth = (mode: "login" | "signup") => { setAuthMode(mode); setAuthOpen(true); };
  const handleLogout = () => { sessionStorage.removeItem("innerglow_token"); setUser(null); setShowDashboard(false); toast.success("You have been logged out."); };

  return <div className="app-shell">
    <nav className="navbar container">
      <button className="brand" onClick={() => setShowDashboard(false)} aria-label="Go to INNERGLOW home"><span className="brand-mark">✦</span><span>INNERGLOW</span></button>
      <div className="nav-links"><a href="#features">Features</a><a href="#how-it-works">How it works</a><a href="#privacy">Privacy</a></div>
      <div className="nav-actions"><button className="icon-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>{user ? <button className="button button-ghost" onClick={handleLogout}>Log out</button> : <button className="button button-ghost" onClick={() => openAuth("login")}>Log in</button>}<button className="button button-primary" onClick={() => user ? setShowDashboard(true) : openAuth("signup")}>{user ? "Open space" : "Begin your journey"}<ArrowRight size={16} /></button></div>
    </nav>
    <AnimatePresence mode="wait">{showDashboard && user ? <Dashboard user={user} onLogout={handleLogout} /> : <Landing onAuth={openAuth} />}</AnimatePresence>
    <footer className="footer"><div className="container footer-inner"><div><div className="brand footer-brand"><span className="brand-mark">✦</span><span>INNERGLOW</span></div><p>Understand Within. Glow Beyond.</p></div><span>© {new Date().getFullYear()} INNERGLOW · General wellness support, not medical care.</span></div></footer>
    <AnimatePresence>{authOpen && <AuthModal mode={authMode} onClose={() => setAuthOpen(false)} onSuccess={(nextUser) => { setUser(nextUser); setShowDashboard(true); setAuthOpen(false); }} />}</AnimatePresence>
  </div>;
}

function Landing({ onAuth }: { onAuth: (mode: "login" | "signup") => void }) {
  return <motion.main initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .45 }}>
    <section className="hero container"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> AI-POWERED EMOTIONAL WELLNESS</div><h1>Understand within.<br /><em>Glow beyond.</em></h1><p className="hero-lede">Your personal space to explore emotions, understand your thoughts and build healthier everyday habits with the power of AI.</p><div className="hero-actions"><button className="button button-primary button-large" onClick={() => onAuth("signup")}>Begin your journey <ArrowRight size={18} /></button><a className="button button-secondary button-large" href="#features">Explore features</a></div><div className="trust-row"><LockKeyhole size={15} /> Private by design <span>·</span> <Heart size={15} /> Gentle by default</div></div><Orb /></section>
    <section id="features" className="section container"><div className="section-heading"><div><div className="eyebrow">A SUPPORTIVE STARTING POINT</div><h2>Tools for the way<br /><em>you feel.</em></h2></div><p>INNERGLOW brings reflection, emotional awareness and practical wellness into one calm, connected space.</p></div><div className="feature-grid">{features.map(({ icon: Icon, title, copy }, index) => <motion.article className="feature-card" key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ delay: index * .06 }} whileHover={{ y: -6 }}><div className="feature-icon"><Icon size={19} /></div><h3>{title}</h3><p>{copy}</p><span className="card-arrow">↗</span></motion.article>)}</div></section>
    <section id="how-it-works" className="how-section"><div className="container"><div className="eyebrow">A GENTLE FOUR-STEP RHYTHM</div><h2>Small steps can<br /><em>change the view.</em></h2><div className="steps">{[["01", "Express", "Share what feels present, in your own words."], ["02", "Understand", "Notice possible patterns without judgement."], ["03", "Reflect", "Make space for a more considered perspective."], ["04", "Grow", "Choose one manageable next step for today."]].map(([number, title, copy]) => <div className="step" key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></div>)}</div></div></section>
    <section id="privacy" className="privacy-section container"><div className="privacy-card"><div className="privacy-icon"><LockKeyhole size={23} /></div><div><div className="eyebrow">PRIVACY & RESPONSIBLE AI</div><h2>Your inner world stays <em>yours.</em></h2><p>INNERGLOW is built for personal control. Your records are treated as private, model predictions are shown as estimates, and the platform never claims to replace qualified professional support.</p></div></div></section>
    <section className="cta-section container"><div><div className="eyebrow">YOUR NEXT MOMENT</div><h2>Your journey towards understanding yourself <em>starts here.</em></h2></div><button className="button button-primary button-large" onClick={() => onAuth("signup")}>Create your space <ArrowRight size={18} /></button></section>
  </motion.main>;
}

function AuthModal({ mode, onClose, onSuccess }: { mode: "login" | "signup"; onClose: () => void; onSuccess: (user: User) => void }) {
  const [currentMode, setCurrentMode] = useState(mode); const [loading, setLoading] = useState(false); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [name, setName] = useState("");
  const submit = async (event: FormEvent) => { event.preventDefault(); if (!email || password.length < 6 || (currentMode === "signup" && !name)) { toast.error("Please complete the required fields."); return; } setLoading(true); try { if (currentMode === "signup") { await authApi.signup({ email, password, full_name: name }); toast.success("Account created. You can now log in."); setCurrentMode("login"); } else { const result = await authApi.login({ email, password }); sessionStorage.setItem("innerglow_token", result.data.access_token); const profile = await authApi.me(); onSuccess(profile.data); toast.success("Welcome back to INNERGLOW."); } } catch (error: any) { toast.error(error?.response?.data?.detail || "We could not complete that request."); } finally { setLoading(false); } };
  return <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}><motion.div className="auth-modal" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button><div className="eyebrow">WELCOME TO INNERGLOW</div><h2>{currentMode === "login" ? "Return to your space." : "Create your space."}</h2><p className="modal-copy">{currentMode === "login" ? "Take a moment for yourself." : "A private place to notice, reflect and grow."}</p><form onSubmit={submit}>{currentMode === "signup" && <label>Preferred name<input value={name} onChange={(e) => setName(e.target.value)} placeholder="How should we call you?" /></label>}<label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label><button className="button button-primary submit-button" disabled={loading}>{loading ? "Preparing your space…" : currentMode === "login" ? "Log in" : "Create account"}<ArrowRight size={16} /></button></form><button className="switch-auth" onClick={() => setCurrentMode(currentMode === "login" ? "signup" : "login")}>{currentMode === "login" ? "New to INNERGLOW? Create an account" : "Already have an account? Log in"}</button></motion.div></motion.div>;
}

function Dashboard({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [message, setMessage] = useState(""); const [chat, setChat] = useState<ChatResponse[]>([]); const [mood, setMood] = useState("neutral"); const [busy, setBusy] = useState(false); const [moodCount, setMoodCount] = useState(0);
  useEffect(() => { wellnessApi.moods(user.id).then((response) => setMoodCount(response.data.items.length)).catch(() => undefined); }, [user.id]);
  const sendMessage = async () => { if (!message.trim()) return; const input = message; setMessage(""); setBusy(true); try { const result = await wellnessApi.chat(input, chat.map((item) => ({ role: item.reply ? "assistant" : "user", content: item.reply || item.message || "" }))); setChat((items) => [...items, { status: "user", message: input }, result.data]); } catch { toast.error("The companion is unavailable right now."); } finally { setBusy(false); } };
  const logMood = async () => { try { await wellnessApi.logMood({ mood, user_id: user.id }); setMoodCount((count) => count + 1); toast.success("Mood check-in saved."); } catch { toast.error("We could not save that check-in."); } };
  const firstName = user.full_name?.split(" ")[0] || "there";
  return <motion.main className="dashboard container" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><div className="dashboard-top"><div><div className="eyebrow">YOUR INNERGLOW SPACE</div><h1>Welcome back, <em>{firstName}.</em></h1><p>Take a moment for yourself. How are you feeling today?</p></div><button className="button button-ghost" onClick={onLogout}>Log out</button></div><div className="dashboard-grid"><section className="panel companion-panel"><div className="panel-heading"><div><span className="live-dot" /> AI COMPANION<h2>A space to be heard.</h2></div><Sparkles size={21} /></div><div className="chat-window">{chat.length === 0 ? <div className="empty-chat"><div className="empty-orb"><span /></div><h3>What is present for you today?</h3><p>Share a thought, a feeling, or simply how your day has been.</p><div className="prompt-row">{["I've been feeling overwhelmed lately.", "I want to reflect on my day."].map((prompt) => <button key={prompt} onClick={() => setMessage(prompt)}>{prompt}</button>)}</div></div> : chat.map((item, index) => <div className={`chat-line ${item.status === "user" ? "user-line" : "assistant-line"}`} key={index}><span>{item.status === "user" ? "You" : "INNERGLOW"}</span><p>{item.message || item.reply}</p></div>)}{busy && <div className="typing"><i /><i /><i /> INNERGLOW is reflecting…</div>}</div><div className="chat-input"><input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} placeholder="Share how you are feeling…" /><button onClick={sendMessage} aria-label="Send message"><ArrowRight size={18} /></button></div></section><aside className="dashboard-side"><section className="panel mood-panel"><div className="panel-heading"><div><div className="eyebrow">TODAY'S CHECK-IN</div><h2>How are you feeling?</h2></div><Heart size={20} /></div><div className="mood-options">{["very_low", "low", "neutral", "high", "very_high"].map((value) => <button className={mood === value ? "selected" : ""} key={value} onClick={() => setMood(value)}>{value.replace("_", " ")}</button>)}</div><button className="button button-primary full-button" onClick={logMood}>Save check-in <Check size={16} /></button></section><section className="metric-row"><div className="metric"><span>MOOD ENTRIES</span><strong>{moodCount}</strong><small>from your records</small></div><div className="metric"><span>WELLNESS STREAK</span><strong>—</strong><small>start today</small></div></section></aside></div></motion.main>;
}

export default App;
