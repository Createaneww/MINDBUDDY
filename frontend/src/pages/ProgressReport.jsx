import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Brain, Activity, Zap, Heart, Shield, Sparkles, ArrowRight, ArrowDown, ArrowUp, Minus,
  MessageCircle, BarChart3, Eye, CheckCircle2, Wind, Pen, TrendingUp, TrendingDown,
  Moon, Dumbbell, BookOpen, Target, Compass, AlertTriangle, Phone, Star,
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.45 } }) };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

function Section({ children, className = '' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
      className={`p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg mb-8 ${className}`}
    >{children}</motion.div>
  );
}

function SectionHead({ icon: Icon, gradient, title, subtitle }) {
  return (
    <div className="flex items-center gap-2 mb-5">
      <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-lg`}><Icon className="w-5 h-5" /></div>
      <div><h2 className="text-lg font-semibold text-slate-800 dark:text-white">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}</div>
    </div>
  );
}

function ChangeArrow({ val }) {
  if (val < -2) return <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-bold"><ArrowDown className="w-3 h-3" />{Math.abs(val)}%</span>;
  if (val > 2) return <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 text-xs font-bold"><ArrowUp className="w-3 h-3" />+{val}%</span>;
  return <span className="inline-flex items-center gap-1 text-slate-500 text-xs font-bold"><Minus className="w-3 h-3" />Stable</span>;
}

function StabilityArrow({ val }) {
  if (val > 2) return <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-bold"><ArrowUp className="w-3 h-3" />+{val}%</span>;
  if (val < -2) return <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 text-xs font-bold"><ArrowDown className="w-3 h-3" />{val}%</span>;
  return <span className="inline-flex items-center gap-1 text-slate-500 text-xs font-bold"><Minus className="w-3 h-3" />Stable</span>;
}

function AnimCounter({ value, dur = 1.2 }) {
  const [c, setC] = useState(0);
  useEffect(() => { let s = 0; const e = parseInt(value) || 0; if (!e) return; const t = setInterval(() => { s++; setC(s); if (s >= e) clearInterval(t); }, (dur * 1000) / e); return () => clearInterval(t); }, [value, dur]);
  return <span>{c}</span>;
}

const LOAD_MSGS = ['Aggregating wellness data…', 'Analyzing emotional trends…', 'Comparing weekly progress…', 'Generating your report…'];

export default function ProgressReport() {
  const { state } = useLocation();
  const reportData = state || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadMsg, setLoadMsg] = useState(0);

  useEffect(() => { if (!loading) return; const t = setInterval(() => setLoadMsg(i => (i + 1) % LOAD_MSGS.length), 2000); return () => clearInterval(t); }, [loading]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/progress-report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reportData) });
        if (!res.ok) throw new Error('Failed');
        const d = await res.json();
        await new Promise(r => setTimeout(r, 3000));
        setData(d);
      } catch { setData({ name: reportData.name || 'User', weekRange: 'This Week', reportDate: new Date().toLocaleDateString(), weeklySummary: 'Your progress data is being collected.', emotionalGrowth: 'Stable', sleepTrend: 'Stable', moodChange: 0, moodTrend: [], scoreEvolution: [], journalInsights: [], faceEmotionInsights: [], positiveIndicators: [], recoveryPerformance: { completedTasks: 0, totalPossible: 1, completionRate: 0, streak: 0, habitsTracked: 0 }, nextWeekRecommendations: [], aiObservation: '', specialistRecommended: false, totalMoodEntries: 0, totalJournalEntries: 0, stressChange: 0, anxietyChange: 0, fatigueChange: 0, stabilityChange: 0 }); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-violet-50 to-emerald-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-16">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-6 max-w-md">
        <div className="relative w-24 h-24 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-blue-200 dark:border-blue-800" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
          <BarChart3 className="absolute inset-0 m-auto w-8 h-8 text-blue-500 animate-pulse" />
        </div>
        <AnimatePresence mode="wait"><motion.p key={loadMsg} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-lg font-medium text-slate-700 dark:text-slate-200 mb-3">{LOAD_MSGS[loadMsg]}</motion.p></AnimatePresence>
        <p className="text-sm text-slate-500 dark:text-slate-400">Compiling your weekly insights</p>
      </motion.div>
    </div>
  );

  if (!data) return null;
  const { name, weekRange, reportDate, weeklySummary, emotionalGrowth, sleepTrend, moodChange, moodTrend = [], scoreEvolution = [], journalInsights = [], faceEmotionInsights = [], positiveIndicators = [], recoveryPerformance = {}, nextWeekRecommendations = [], aiObservation, specialistRecommended, totalMoodEntries, totalJournalEntries, stressChange, anxietyChange, fatigueChange, stabilityChange } = data;

  const growthColor = emotionalGrowth?.includes('Improvement') ? 'text-emerald-600 dark:text-emerald-400' : emotionalGrowth === 'Stable' ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-400';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/60 via-violet-50/40 to-emerald-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* S1 HEADER */}
        <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center mb-12">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100/80 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-medium mb-5"><BarChart3 className="w-4 h-4" /> Weekly Progress Report</motion.div>
          <motion.h1 variants={fadeUp} className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Weekly Mental <span className="bg-gradient-to-r from-blue-500 to-violet-500 bg-clip-text text-transparent">Wellness Report</span></motion.h1>
          <motion.p variants={fadeUp} className="text-slate-500 dark:text-slate-400 text-sm">Your AI-guided emotional wellness progress over the past 7 days.</motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-4 mt-4 text-xs">
            <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">📅 {weekRange}</span>
            <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">👤 {name}</span>
            <span className="px-3 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400">🔥 {recoveryPerformance.streak || 0} day streak</span>
          </motion.div>
        </motion.div>

        {/* S2 OVERALL SUMMARY */}
        <Section>
          <SectionHead icon={Brain} gradient="from-blue-500 to-violet-600" title="📊 Overall Progress Summary" subtitle="AI-generated emotional analysis" />
          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50/80 to-violet-50/80 dark:from-blue-900/15 dark:to-violet-900/15 border border-blue-200/50 dark:border-blue-800/40 mb-4">
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed italic">"{weeklySummary}"</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <span className={`px-4 py-2 rounded-xl text-sm font-bold ${growthColor} bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700`}>Growth: {emotionalGrowth}</span>
            <span className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">😴 Sleep: {sleepTrend}</span>
            <span className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">📝 {totalMoodEntries} mood entries</span>
            <span className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">✍️ {totalJournalEntries} journal notes</span>
          </div>
        </Section>

        {/* S3 SCORE CHANGE */}
        <Section>
          <SectionHead icon={TrendingUp} gradient="from-emerald-500 to-teal-500" title="📈 Score Change Analysis" subtitle="Compared to previous week" />
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[{ label: 'Stress', change: stressChange, color: 'rose', arrow: <ChangeArrow val={stressChange} /> },
              { label: 'Anxiety', change: anxietyChange, color: 'amber', arrow: <ChangeArrow val={anxietyChange} /> },
              { label: 'Fatigue', change: fatigueChange, color: 'violet', arrow: <ChangeArrow val={fatigueChange} /> },
              { label: 'Stability', change: stabilityChange, color: 'emerald', arrow: <StabilityArrow val={stabilityChange} /> },
            ].map((s, i) => (
              <motion.div key={s.label} variants={fadeUp} custom={i}
                className={`p-5 rounded-2xl bg-${s.color}-50/80 dark:bg-${s.color}-900/15 border border-${s.color}-200/50 dark:border-${s.color}-800/40 text-center`}>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">{s.label}</p>
                <div className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{s.arrow}</div>
              </motion.div>
            ))}
          </motion.div>
        </Section>

        {/* S4 MOOD TREND CHART */}
        {moodTrend.length > 0 && (
          <Section>
            <SectionHead icon={Heart} gradient="from-pink-500 to-rose-500" title="💛 Mood & Emotion Insights" subtitle="Daily emotional patterns" />
            <div className="h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodTrend}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis domain={[1, 5]} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 5, fill: '#8b5cf6' }} connectNulls />
                </LineChart>
              </ResponsiveContainer>
            </div>
            {faceEmotionInsights.length > 0 && (
              <div className="mt-5 space-y-2">
                {faceEmotionInsights.map((f, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-pink-50/80 dark:bg-pink-900/10 border border-pink-200/40 dark:border-pink-800/30">
                    <Eye className="w-4 h-4 text-pink-500 mt-0.5 shrink-0" />
                    <p className="text-xs text-slate-600 dark:text-slate-400">{f}</p>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}

        {/* S5 SCORE EVOLUTION CHART */}
        {scoreEvolution.length > 0 && (
          <Section>
            <SectionHead icon={Activity} gradient="from-sky-500 to-blue-600" title="📉 Wellness Score Evolution" subtitle="Previous vs current week" />
            <div className="h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreEvolution} barGap={4}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Bar dataKey="prev" name="Previous" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="curr" name="Current" radius={[6, 6, 0, 0]}>
                    {scoreEvolution.map((e, i) => <Cell key={i} fill={['#f43f5e', '#f59e0b', '#8b5cf6', '#10b981'][i]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Section>
        )}

        {/* S6 JOURNAL INSIGHTS */}
        {journalInsights.length > 0 && (
          <Section>
            <SectionHead icon={Pen} gradient="from-amber-500 to-orange-500" title="📝 Journal & Reflection Analysis" />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-3">
              {journalInsights.map((j, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-900/10 border border-amber-200/40 dark:border-amber-800/30">
                  <BookOpen className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" /><p className="text-sm text-slate-700 dark:text-slate-300">{j}</p>
                </motion.div>
              ))}
            </motion.div>
          </Section>
        )}

        {/* S7 RECOVERY PERFORMANCE */}
        <Section>
          <SectionHead icon={Target} gradient="from-emerald-500 to-teal-500" title="🏆 Recovery Journey Performance" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
            {[{ label: 'Completion', val: `${recoveryPerformance.completionRate || 0}%`, sub: 'rate' },
              { label: 'Tasks Done', val: recoveryPerformance.completedTasks || 0, sub: `of ${recoveryPerformance.totalPossible || 0}` },
              { label: 'Habits', val: recoveryPerformance.habitsTracked || 0, sub: 'tracked' },
              { label: 'Streak', val: `${recoveryPerformance.streak || 0}d`, sub: 'active' },
            ].map(s => (
              <div key={s.label} className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-900/15 border border-emerald-200/50 dark:border-emerald-800/40 text-center">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{s.val}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{s.label}</p>
                <p className="text-[10px] text-slate-400">{s.sub}</p>
              </div>
            ))}
          </div>
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${recoveryPerformance.completionRate || 0}%` }} transition={{ duration: 1.5, delay: 0.3 }} />
          </div>
        </Section>

        {/* S8 POSITIVE INDICATORS */}
        {positiveIndicators.length > 0 && (
          <Section>
            <SectionHead icon={Star} gradient="from-yellow-500 to-amber-500" title="✨ Positive Growth Indicators" />
            <div className="flex flex-wrap gap-2">
              {positiveIndicators.map((p, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-sm font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {p}
                </span>
              ))}
            </div>
          </Section>
        )}

        {/* S9 NEXT WEEK RECS */}
        {nextWeekRecommendations.length > 0 && (
          <Section>
            <SectionHead icon={Compass} gradient="from-violet-500 to-purple-600" title="🎯 Next Week Recommendations" subtitle="AI-personalized guidance" />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nextWeekRecommendations.map((r, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="flex items-start gap-3 p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-900/10 border border-violet-200/40 dark:border-violet-800/30">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">{i + 1}</div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{r}</p>
                </motion.div>
              ))}
            </motion.div>
          </Section>
        )}

        {/* S10 AI OBSERVATION */}
        {aiObservation && (
          <Section className="relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br from-blue-500/10 to-violet-500/10 blur-3xl" />
            <div className="relative z-10">
              <SectionHead icon={Eye} gradient="from-indigo-500 to-violet-600" title="🔮 AI Wellness Observation" subtitle="MindSpace Intelligence" />
              <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/80 dark:from-indigo-900/15 dark:to-violet-900/15 border border-indigo-200/40 dark:border-indigo-800/30">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{aiObservation}</p>
              </div>
            </div>
          </Section>
        )}

        {/* S11 SPECIALIST ESCALATION */}
        {specialistRecommended && (
          <Section className="border-rose-200/60 dark:border-rose-800/40">
            <SectionHead icon={AlertTriangle} gradient="from-rose-500 to-red-600" title="⚕️ Professional Support Recommended" subtitle="Based on your emotional indicators" />
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Our AI analysis indicates persistent emotional patterns that may benefit from professional guidance. This is not a diagnosis — it's a caring recommendation.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/specialists"><Button className="rounded-full bg-gradient-to-r from-rose-500 to-red-500 text-white px-6"><Shield className="w-4 h-4 mr-2" />Find a Specialist</Button></Link>
              <Link to="/chat"><Button variant="outline" className="rounded-full px-6 border-rose-300 dark:border-rose-700"><MessageCircle className="w-4 h-4 mr-2" />Talk Anonymously</Button></Link>
            </div>
          </Section>
        )}

        {/* CTA */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-blue-500 via-violet-500 to-purple-500 text-white text-center mb-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <TrendingUp className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Continue Your Journey</h2>
            <p className="text-blue-100 mb-6 text-sm max-w-md mx-auto">Keep tracking, journaling, and growing. Your next weekly report will show even deeper insights.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/mood"><Button size="lg" className="rounded-full bg-white text-violet-600 hover:bg-violet-50 px-6"><BarChart3 className="w-4 h-4 mr-2" />Track Mood</Button></Link>
              <Link to="/summary"><Button size="lg" className="rounded-full bg-white/15 text-white hover:bg-white/25 border border-white/30 px-6"><Pen className="w-4 h-4 mr-2" />Journal</Button></Link>
              <Link to="/final-report" state={reportData}><Button size="lg" className="rounded-full bg-white text-violet-600 hover:bg-violet-50 px-6 shadow-lg">🏆 Final AI Conclusion</Button></Link>
              <Link to="/recovery-path" state={reportData}><Button size="lg" className="rounded-full bg-white/15 text-white hover:bg-white/25 border border-white/30 px-6"><Compass className="w-4 h-4 mr-2" />Recovery Path</Button></Link>
            </div>
          </div>
        </motion.div>

        {/* DISCLAIMER */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center">
          <div className="inline-flex items-start gap-2.5 px-6 py-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 text-sm text-slate-500 dark:text-slate-400 max-w-2xl border border-slate-200/50 dark:border-slate-700/50">
            <Shield className="w-4 h-4 mt-0.5 shrink-0" />
            <span>This AI-generated progress report is for emotional wellness awareness only. It does not replace professional mental health diagnosis or treatment.</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
