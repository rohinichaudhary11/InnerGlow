import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, Check, Download, Heart, Plus, ShieldCheck, Sparkles, Trash2, Trophy } from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { Activity, Goal, wellnessApi } from "./services/api";

const challenges = [
  { id: "gratitude", title: "Notice three things you appreciate", copy: "Let one ordinary moment receive your full attention.", minutes: 5 },
  { id: "pause", title: "Take a five-minute mindful pause", copy: "Step away from the next task and return to your senses.", minutes: 5 },
  { id: "positive", title: "Write one positive moment from today", copy: "A small bright spot is still worth remembering.", minutes: 3 },
  { id: "connection", title: "Reach out to someone you appreciate", copy: "A thoughtful message can be a gentle act of care.", minutes: 10 },
];

export function DailyGlow() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [skipped, setSkipped] = useState(false);
  const challenge = challenges[new Date().getDate() % challenges.length];
  const completed = activities.some((item) => item.activity_type === "daily_challenge" && item.metadata?.challenge_id === challenge.id);
  useEffect(() => { wellnessApi.activities().then((response) => setActivities(response.data.items)).catch(() => undefined); }, []);
  const complete = async () => {
    try {
      await wellnessApi.recordActivity({ activity_type: "daily_challenge", duration_seconds: challenge.minutes * 60, metadata: { challenge_id: challenge.id, title: challenge.title } });
      setActivities((items) => [...items, { activity_type: "daily_challenge", duration_seconds: challenge.minutes * 60, metadata: { challenge_id: challenge.id }, created_at: new Date().toISOString() }]);
      toast.success("Daily Glow challenge completed.");
    } catch { toast.error("Unable to save this challenge right now."); }
  };
  return <PageFrame eyebrow="DAILY GLOW" title="One gentle step for today." copy="A small invitation, never a test. You can skip without guilt."><div className="feature-hero-card"><div className="feature-icon large"><Sparkles size={24} /></div><div><div className="eyebrow">TODAY'S CHALLENGE · {challenge.minutes} MIN</div><h2>{challenge.title}</h2><p>{challenge.copy}</p><div className="feature-actions">{skipped ? <span className="muted">Skipped for today. There is always another moment.</span> : completed ? <span className="success-note"><Check size={16} /> Complete for today</span> : <button className="button button-primary" onClick={complete}>Mark as completed <Check size={16} /></button>} {!completed && !skipped && <button className="button button-secondary" onClick={() => setSkipped(true)}>Skip for today</button>}</div></div></div><div className="feature-grid"><FeatureCard icon={<Trophy size={18} />} title="Your rhythm" copy={`${activities.filter((item) => item.activity_type === "daily_challenge").length} challenges completed in your private history.`} /><FeatureCard icon={<Heart size={18} />} title="Try a different practice" copy="Move at your own pace in the Wellness Studio." action={<button className="text-button" onClick={() => navigate("/studio")}>Open Studio <ArrowRight size={14} /></button>} /></div></PageFrame>;
}

export function GrowthJourney() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [title, setTitle] = useState("");
  const [reason, setReason] = useState("");
  const [dailyAction, setDailyAction] = useState("");
  const [duration, setDuration] = useState(30);
  const load = () => wellnessApi.goals().then((response) => setGoals(response.data.items)).catch(() => toast.error("Unable to load your goals right now."));
  useEffect(() => { load(); }, []);
  const create = async (event: FormEvent) => { event.preventDefault(); if (!title.trim()) return toast.error("Add a goal title first."); try { await wellnessApi.createGoal({ title: title.trim(), reason, daily_action: dailyAction, duration_days: duration }); setTitle(""); setReason(""); setDailyAction(""); toast.success("Your growth goal was saved."); load(); } catch { toast.error("Unable to save your goal right now."); } };
  const update = async (goal: Goal, progress: number) => { try { const result = await wellnessApi.updateGoal(goal.id!, { progress, status: progress >= 100 ? "completed" : "active" }); setGoals((items) => items.map((item) => item.id === goal.id ? result.data : item)); } catch { toast.error("Unable to update progress."); } };
  return <PageFrame eyebrow="MY GROWTH JOURNEY" title="Grow at your pace." copy="Choose achievable goals and let small actions add up over time."><div className="feature-grid growth-layout"><Card><div className="section-title"><div><div className="eyebrow">NEW GOAL</div><h2>What would you like to practise?</h2></div></div><form className="goal-form" onSubmit={create}><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Improve emotional awareness" maxLength={120} /><textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why does this matter to you?" rows={3} maxLength={500} /><input value={dailyAction} onChange={(event) => setDailyAction(event.target.value)} placeholder="A small daily action" maxLength={240} /><label>Preferred duration<select value={duration} onChange={(event) => setDuration(Number(event.target.value))}><option value={14}>14 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></label><button className="button button-primary full-button">Create goal <Plus size={16} /></button></form></Card><Card><div className="section-title"><div><div className="eyebrow">YOUR GOALS</div><h2>{goals.length ? `${goals.length} personal goal${goals.length === 1 ? "" : "s"}` : "Start with one small goal"}</h2></div></div>{goals.length ? <div className="goal-list">{goals.map((goal) => <div className="goal-item" key={goal.id}><div className="goal-item-head"><div><strong>{goal.title}</strong><small>{goal.daily_action || "Choose one kind action today."}</small></div><button className="icon-button danger" onClick={async () => { if (!goal.id) return; await wellnessApi.deleteGoal(goal.id); setGoals((items) => items.filter((item) => item.id !== goal.id)); }} aria-label={`Delete ${goal.title}`}><Trash2 size={15} /></button></div><input type="range" min="0" max="100" value={goal.progress} onChange={(event) => update(goal, Number(event.target.value))} /><div className="goal-progress"><span>{goal.progress}% complete</span><span>{goal.status}</span></div></div>)}</div> : <p className="muted">Your goals are private and only visible to you.</p>}</Card></div></PageFrame>;
}

export function Affirmations() {
  const [category, setCategory] = useState("All");
  const [saved, setSaved] = useState<string[]>([]);
  const affirmations = ["I can take one honest step at a time.", "My pace is allowed to be human.", "Rest is part of how I grow.", "I can meet this moment with curiosity.", "Small progress still belongs to me."];
  const visible = category === "All" ? affirmations : affirmations.filter((_, index) => index % 2 === (category === "Peace" ? 0 : 1));
  const save = async (text: string) => { try { await wellnessApi.recordActivity({ activity_type: "affirmation", duration_seconds: 0, metadata: { text, category } }); setSaved((items) => [...new Set([...items, text])]); toast.success("Affirmation saved to your library."); } catch { toast.error("Unable to save this affirmation."); } };
  return <PageFrame eyebrow="MY SPACE / AFFIRMATIONS" title="Words to return to." copy="Keep the phrase that feels useful today, and leave the rest behind."><div className="filter-pills">{["All", "Peace", "Growth"].map((item) => <button className={category === item ? "active" : ""} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div><div className="affirmation-grid">{visible.map((text) => <Card key={text}><div className="affirmation-card-icon"><Heart size={18} /></div><p>{text}</p><button className="text-button" onClick={() => save(text)}>{saved.includes(text) ? <><Check size={15} /> Saved</> : <><Plus size={15} /> Save to library</>}</button></Card>)}</div></PageFrame>;
}

export function Reports() {
  const [loading, setLoading] = useState(false);
  const download = async (format: "json" | "csv") => { setLoading(true); try { const [moods, journals, activities] = await Promise.all([wellnessApi.moodEntries(), wellnessApi.journalEntries(), wellnessApi.activities()]); const payload = { generated_at: new Date().toISOString(), moods: moods.data.items, journals: journals.data.items, activities: activities.data.items }; const body = format === "json" ? JSON.stringify(payload, null, 2) : ["type,date,value", ...moods.data.items.map((item) => `mood,${item.created_at},${item.mood}:${item.score}`), ...activities.data.items.map((item) => `activity,${item.created_at},${item.activity_type}`)].join("\n"); const blob = new Blob([body], { type: format === "json" ? "application/json" : "text/csv" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `innerglow-report.${format}`; anchor.click(); URL.revokeObjectURL(url); toast.success("Your report download is ready."); } catch { toast.error("Unable to generate a report right now."); } finally { setLoading(false); } };
  return <PageFrame eyebrow="MY REPORTS" title="See your patterns with care." copy="Exports are generated from your own records. No statistics are invented when your record is empty."><div className="report-grid"><Card><div className="eyebrow">PERSONAL DATA EXPORT</div><h2>JSON backup</h2><p className="muted">Download your mood, journal and wellness activity records in a portable format.</p><button className="button button-primary" onClick={() => download("json")} disabled={loading}><Download size={16} /> Download JSON</button></Card><Card><div className="eyebrow">SPREADSHEET EXPORT</div><h2>CSV overview</h2><p className="muted">A simple table of mood check-ins and completed wellness activities.</p><button className="button button-secondary" onClick={() => download("csv")} disabled={loading}><Download size={16} /> Download CSV</button></Card></div><Card><div className="aside-icon"><ShieldCheck size={18} /></div><h3>Privacy note</h3><p className="muted">Reports are created on request and downloaded to your device. InnerGlow does not publish your personal records.</p></Card></PageFrame>;
}

export function SafetyCentre() {
  return <PageFrame eyebrow="SAFETY CENTRE" title="Support when you need more than an app." copy="INNERGLOW is a wellness and self-reflection platform, not a substitute for professional care or emergency services."><div className="feature-grid"><Card><div className="aside-icon"><ShieldCheck size={18} /></div><h2>If you may be in immediate danger</h2><p className="muted safety-copy">Contact your local emergency service now, go to the nearest emergency department, or reach out to a trusted person who can stay with you. Do not rely on an AI response for urgent help.</p></Card><Card><div className="aside-icon"><Heart size={18} /></div><h2>A gentler next step</h2><p className="muted safety-copy">Consider contacting a qualified mental-health professional, your doctor, or a local crisis-support service. You can also pause the app and return when it feels supportive.</p></Card></div><Card><div className="eyebrow">AI DATA PROCESSING</div><h2>Your context stays account-scoped</h2><p className="muted safety-copy">Mood, journal and companion data are protected by your authenticated account. Emotion detection is an estimate from the existing model, not a diagnosis or clinical assessment.</p></Card></PageFrame>;
}

function PageFrame({ eyebrow, title, copy, children }: { eyebrow: string; title: string; copy: string; children: ReactNode }) { return <div className="page"><div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{copy}</p></div></div>{children}</div>; }
function Card({ children }: { children: ReactNode }) { return <section className="card">{children}</section>; }
function FeatureCard({ icon, title, copy, action }: { icon: ReactNode; title: string; copy: string; action?: ReactNode }) { return <Card><div className="feature-icon">{icon}</div><h3>{title}</h3><p className="muted feature-copy">{copy}</p>{action}</Card>; }
