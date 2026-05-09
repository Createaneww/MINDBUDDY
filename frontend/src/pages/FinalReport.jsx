import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Brain, Shield, Sparkles, ArrowRight, CheckCircle2, Eye, Pen, Heart, BarChart3, Target, Compass, AlertTriangle, Star, TrendingUp, Download, Phone, Clock, Award, Users, Wind, Video, MessageCircle, Activity, Dumbbell, RefreshCw } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import generatePDF from '@/utils/generatePDF';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.45 } }) };
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

function Sec({ children, className = '' }) {
  return (<motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} className={`p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg mb-8 ${className}`}>{children}</motion.div>);
}
function SH({ icon: I, grad, title, sub }) {
  return (<div className="flex items-center gap-2 mb-5"><div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${grad} flex items-center justify-center text-white shadow-lg`}><I className="w-5 h-5" /></div><div><h2 className="text-lg font-semibold text-slate-800 dark:text-white">{title}</h2>{sub && <p className="text-xs text-slate-500 dark:text-slate-400">{sub}</p>}</div></div>);
}

const LOAD = ['Aggregating your wellness journey…', 'Analyzing emotional patterns…', 'Comparing recovery progress…', 'Generating final conclusion…'];

export default function FinalReport() {
  const { state } = useLocation();
  const rpt = state || {};
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lm, setLm] = useState(0);

  useEffect(() => { if (!loading) return; const t = setInterval(() => setLm(i => (i + 1) % LOAD.length), 2200); return () => clearInterval(t); }, [loading]);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/final-wellness-report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(rpt) });
        if (!r.ok) throw new Error();
        const j = await r.json();
        await new Promise(r => setTimeout(r, 3500));
        setD(j);
      } catch { setD({ name: rpt.name || 'User', reportDate: new Date().toLocaleDateString(), overallStatus: 'Recovery In Progress', statusEmoji: '🌱', wellnessScore: 55, emotionalGrowth: 'Stable', finalConclusion: 'Continue your wellness journey for deeper insights.', stressReduction: 0, anxietyReduction: 0, fatigueReduction: 0, stabilityGain: 0, totalImprovement: 0, featureInsights: { faceEmotion: [], journal: [], checkIn: [], activities: [] }, chartData: [], strongestImprovements: [], remainingConcerns: [], recommendedNextSteps: [], specialistNeeded: false, recommendedSpecialists: [], totalMoodEntries: 0, totalJournalEntries: 0, totalActivities: 0 }); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-violet-50 to-blue-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-16">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-6 max-w-md">
        <div className="relative w-28 h-28 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-200 dark:border-indigo-800" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-500 animate-spin" />
          <Award className="absolute inset-0 m-auto w-10 h-10 text-indigo-500 animate-pulse" />
        </div>
        <AnimatePresence mode="wait"><motion.p key={lm} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-lg font-medium text-slate-700 dark:text-slate-200 mb-3">{LOAD[lm]}</motion.p></AnimatePresence>
        <p className="text-sm text-slate-500">Preparing your final wellness conclusion</p>
      </motion.div>
    </div>
  );

  if (!d) return null;

  const scoreColor = d.wellnessScore >= 70 ? 'text-emerald-500' : d.wellnessScore >= 45 ? 'text-amber-500' : 'text-rose-500';
  const fi = d.featureInsights || {};

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50/60 via-violet-50/40 to-blue-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">

        {/* S1 HEADER */}
        <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center mb-12">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100/80 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm font-medium mb-5"><Award className="w-4 h-4" /> Final Wellness Conclusion</motion.div>
          <motion.h1 variants={fadeUp} className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
            AI Wellness <span className="bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">Conclusion Report</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-slate-500 dark:text-slate-400 text-sm max-w-xl mx-auto">Your personalized emotional wellness outcome based on your complete healing journey.</motion.p>
          <motion.div variants={fadeUp} className="flex flex-wrap justify-center gap-3 mt-5 text-xs">
            <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">👤 {d.name}</span>
            <span className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">📅 {d.reportDate}</span>
            <span className={`px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold ${scoreColor}`}>🎯 Score: {d.wellnessScore}/100</span>
          </motion.div>
        </motion.div>

        {/* S2 STATUS CARD */}
        <Sec className="text-center relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 blur-3xl" />
          <div className="relative z-10">
            <span className="text-5xl mb-4 block">{d.statusEmoji}</span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-white mb-2" style={{ fontFamily: 'Playfair Display, serif' }}>{d.overallStatus}</h2>
            <div className="flex justify-center gap-4 mt-4">
              <span className={`px-4 py-2 rounded-xl text-sm font-bold ${d.emotionalGrowth === 'Positive' ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20' : 'text-amber-600 bg-amber-50 dark:bg-amber-900/20'} border`}>Growth: {d.emotionalGrowth}</span>
              <span className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">Risk: {d.riskLevel}</span>
            </div>
            {/* Wellness score ring */}
            <div className="mt-6 inline-block relative">
              <svg width="120" height="120" className="transform -rotate-90"><circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="8" /><circle cx="60" cy="60" r="52" fill="none" stroke={d.wellnessScore >= 70 ? '#10b981' : d.wellnessScore >= 45 ? '#f59e0b' : '#ef4444'} strokeWidth="8" strokeLinecap="round" strokeDasharray={`${d.wellnessScore * 3.27} 327`} /></svg>
              <div className="absolute inset-0 flex items-center justify-center"><span className={`text-2xl font-bold ${scoreColor}`}>{d.wellnessScore}</span></div>
            </div>
          </div>
        </Sec>

        {/* S3 JOURNEY SUMMARY */}
        <Sec>
          <SH icon={Brain} grad="from-indigo-500 to-violet-600" title="📖 Emotional Journey Summary" sub="AI-generated narrative conclusion" />
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/80 dark:from-indigo-900/15 dark:to-violet-900/15 border border-indigo-200/50 dark:border-indigo-800/40">
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed italic">"{d.finalConclusion}"</p>
          </div>
        </Sec>

        {/* S4 FEATURE INSIGHTS */}
        <Sec>
          <SH icon={Activity} grad="from-teal-500 to-emerald-500" title="🔗 Feature-Based Recovery Insights" sub="How each tool contributed to your journey" />
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[{ icon: Eye, label: 'Face Emotion Tracker', items: fi.faceEmotion || [], color: 'pink' },
              { icon: Pen, label: 'Journal & AI Summary', items: fi.journal || [], color: 'amber' },
              { icon: Heart, label: 'Daily Check-In', items: fi.checkIn || [], color: 'violet' },
              { icon: Target, label: 'Recovery Activities', items: fi.activities || [], color: 'emerald' }
            ].map((f, i) => (
              <motion.div key={f.label} variants={fadeUp} custom={i} className={`p-5 rounded-2xl bg-${f.color}-50/80 dark:bg-${f.color}-900/10 border border-${f.color}-200/40 dark:border-${f.color}-800/30`}>
                <div className="flex items-center gap-2 mb-3"><f.icon className={`w-5 h-5 text-${f.color}-500`} /><h3 className="text-sm font-bold text-slate-800 dark:text-white">{f.label}</h3></div>
                {f.items.length > 0 ? f.items.map((it, j) => (
                  <p key={j} className="text-xs text-slate-600 dark:text-slate-400 mb-1.5 flex items-start gap-1.5"><CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />{it}</p>
                )) : <p className="text-xs text-slate-400 italic">Data collecting in progress</p>}
              </motion.div>
            ))}
          </motion.div>
        </Sec>

        {/* S5 CHART */}
        {(d.chartData || []).length > 0 && (
          <Sec>
            <SH icon={TrendingUp} grad="from-sky-500 to-blue-600" title="📊 Recovery Trend Analysis" sub="7-day emotional score trajectory" />
            <div className="h-56 sm:h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={d.chartData}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="stress" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Stress" />
                  <Line type="monotone" dataKey="anxiety" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} name="Anxiety" />
                  <Line type="monotone" dataKey="stability" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Stability" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              {[{ l: 'Stress', v: `-${d.stressReduction}%`, c: 'rose' }, { l: 'Anxiety', v: `-${d.anxietyReduction}%`, c: 'amber' }, { l: 'Fatigue', v: `-${d.fatigueReduction}%`, c: 'violet' }, { l: 'Stability', v: `+${d.stabilityGain}%`, c: 'emerald' }].map(s => (
                <div key={s.l} className={`p-3 rounded-xl bg-${s.c}-50 dark:bg-${s.c}-900/15 border border-${s.c}-200/50 dark:border-${s.c}-800/40 text-center`}>
                  <p className={`text-lg font-bold text-${s.c}-600 dark:text-${s.c}-400`}>{s.v}</p>
                  <p className="text-[10px] text-slate-500">{s.l}</p>
                </div>
              ))}
            </div>
          </Sec>
        )}

        {/* S6 STRONGEST IMPROVEMENTS */}
        {(d.strongestImprovements || []).length > 0 && (
          <Sec>
            <SH icon={Star} grad="from-yellow-500 to-amber-500" title="✨ Strongest Improvements" />
            <div className="flex flex-wrap gap-2">
              {d.strongestImprovements.map((s, i) => (
                <span key={i} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-sm font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40"><CheckCircle2 className="w-3.5 h-3.5" />{s}</span>
              ))}
            </div>
          </Sec>
        )}

        {/* S7 REMAINING CONCERNS */}
        {(d.remainingConcerns || []).length > 0 && (
          <Sec>
            <SH icon={AlertTriangle} grad="from-amber-500 to-orange-500" title="⚠️ Remaining Concerns" sub="Areas needing continued attention" />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-3">
              {d.remainingConcerns.map((c, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-900/10 border border-amber-200/40 dark:border-amber-800/30">
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" /><p className="text-sm text-slate-700 dark:text-slate-300">{c}</p>
                </motion.div>
              ))}
            </motion.div>
          </Sec>
        )}

        {/* S8 SPECIALIST RECOMMENDATIONS */}
        {(d.recommendedSpecialists || []).length > 0 && (
          <Sec className={d.specialistNeeded ? 'border-rose-200/60 dark:border-rose-800/40' : ''}>
            <SH icon={Shield} grad={d.specialistNeeded ? 'from-rose-500 to-red-600' : 'from-blue-500 to-indigo-500'} title="⚕️ Specialist Recommendations" sub={d.specialistNeeded ? 'Professional support recommended based on indicators' : 'Suggested professionals for wellness maintenance'} />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {d.recommendedSpecialists.map((sp, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="p-5 rounded-2xl bg-white/90 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/50 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-lg font-bold shadow-md">{sp.name?.charAt(4) || '?'}</div>
                    <div><h3 className="text-sm font-bold text-slate-800 dark:text-white">{sp.name}</h3><p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{sp.type}</p></div>
                  </div>
                  <p className="text-xs text-slate-500 mb-1"><span className="font-semibold">Specialty:</span> {sp.specialty}</p>
                  <p className="text-xs text-slate-500 mb-1"><span className="font-semibold">Reason:</span> {sp.reason}</p>
                  <p className="text-xs text-slate-500 mb-2"><span className="font-semibold">Available:</span> {sp.available}</p>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-amber-500">★ {sp.rating}</span>
                    <span className="text-slate-400">{sp.experience} exp</span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </Sec>
        )}

        {/* S9 NEXT STEPS */}
        {(d.recommendedNextSteps || []).length > 0 && (
          <Sec>
            <SH icon={Compass} grad="from-violet-500 to-purple-600" title="🎯 Healing Recommendations" sub="Continue your wellness journey" />
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {d.recommendedNextSteps.map((r, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="flex items-start gap-3 p-4 rounded-2xl bg-violet-50/80 dark:bg-violet-900/10 border border-violet-200/40 dark:border-violet-800/30">
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0">{i + 1}</div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{r}</p>
                </motion.div>
              ))}
            </motion.div>
          </Sec>
        )}

        {/* S10 AI OBSERVATION */}
        <Sec className="relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br from-indigo-500/10 to-violet-500/10 blur-3xl" />
          <div className="relative z-10">
            <SH icon={Eye} grad="from-indigo-500 to-violet-600" title="🔮 Final AI Observation" sub="MindSpace Intelligence Conclusion" />
            <div className="flex items-center gap-1.5 mb-4 ml-12"><div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /><span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Analysis Complete</span></div>
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/80 dark:from-indigo-900/15 dark:to-violet-900/15 border border-indigo-200/40 dark:border-indigo-800/30">
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">Your emotional wellness journey through MindSpace shows {d.emotionalGrowth === 'Positive' ? 'meaningful improvement' : 'ongoing progress'}, with {d.totalMoodEntries || 0} mood entries, {d.totalJournalEntries || 0} journal reflections, and {d.totalActivities || 0} wellness activities completed. {d.specialistNeeded ? 'Professional support is recommended for sustained recovery.' : 'Continued self-guided wellness practices are encouraged for long-term stability.'}</p>
            </div>
          </div>
        </Sec>

        {/* S11 CTA + PDF */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-indigo-500 via-violet-500 to-purple-500 text-white text-center mb-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <Award className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Your Wellness Journey Continues</h2>
            <p className="text-indigo-100 mb-6 text-sm max-w-md mx-auto">Download your complete report or continue tracking your emotional progress.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => generatePDF(d)} className="rounded-full bg-white text-violet-600 hover:bg-violet-50 px-6 shadow-lg"><Download className="w-4 h-4 mr-2" />Download PDF Report</Button>
              <Link to="/mood"><Button size="lg" className="rounded-full bg-white/15 text-white hover:bg-white/25 border border-white/30 px-6"><BarChart3 className="w-4 h-4 mr-2" />Continue Tracking</Button></Link>
              <Link to="/assessment"><Button size="lg" className="rounded-full bg-white/15 text-white hover:bg-white/25 border border-white/30 px-6"><RefreshCw className="w-4 h-4 mr-2" />New Assessment</Button></Link>
              <Link to="/specialists"><Button size="lg" className="rounded-full bg-white/15 text-white hover:bg-white/25 border border-white/30 px-6"><Phone className="w-4 h-4 mr-2" />Talk to Specialist</Button></Link>
            </div>
          </div>
        </motion.div>

        {/* DISCLAIMER */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center">
          <div className="inline-flex items-start gap-2.5 px-6 py-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 text-sm text-slate-500 dark:text-slate-400 max-w-2xl border border-slate-200/50 dark:border-slate-700/50">
            <Shield className="w-4 h-4 mt-0.5 shrink-0" />
            <span>This AI-generated wellness conclusion is for emotional awareness and support purposes only. It does not constitute a clinical diagnosis. If you are in crisis, please contact a mental health professional immediately.</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
