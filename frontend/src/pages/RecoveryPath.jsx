import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Brain, Activity, Zap, Heart, Shield, Sparkles, ArrowRight,
  MessageCircle, BarChart3, Eye, CheckCircle2, Wind, Pen,
  Smartphone, Moon, Dumbbell, BookOpen, Target, Compass,
  Droplets, Users, Video, ChevronRight, Clock, Star,
} from 'lucide-react';

/* ── icon resolver ── */
const ICON_MAP = { Wind, MessageCircle, Eye, BarChart3, Pen, Smartphone, Moon, Dumbbell,
  Heart, Sparkles, Target, Video, BookOpen, Shield, Droplets, Users, Zap, Brain, Star };
const getIcon = (name) => ICON_MAP[name] || Sparkles;

/* ── animation variants ── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

/* ── activity color map ── */
const activityColors = {
  breathing: 'from-sky-400 to-blue-500',
  awareness: 'from-violet-400 to-purple-500',
  meditation: 'from-indigo-400 to-blue-500',
  expression: 'from-rose-400 to-pink-500',
  movement: 'from-emerald-400 to-teal-500',
  connection: 'from-amber-400 to-orange-500',
  reflection: 'from-fuchsia-400 to-purple-500',
  creativity: 'from-pink-400 to-rose-500',
  support: 'from-cyan-400 to-teal-500',
  boundaries: 'from-red-400 to-orange-500',
  physical: 'from-green-400 to-emerald-500',
  analysis: 'from-blue-400 to-indigo-500',
  joy: 'from-yellow-400 to-amber-500',
  growth: 'from-teal-400 to-cyan-500',
  mindfulness: 'from-purple-400 to-indigo-500',
};

/* ── Section shell ── */
function Section({ children, className = '' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.5 }}
      className={`p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg shadow-slate-200/20 dark:shadow-slate-900/30 mb-8 ${className}`}
    >{children}</motion.div>
  );
}

/* ════════════════════════════════════════════ */
/*  RECOVERY PATH PAGE                         */
/* ════════════════════════════════════════════ */
export default function RecoveryPath() {
  const { state } = useLocation();
  const reportData = state || {};

  const [pathData, setPathData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadMsg, setLoadMsg] = useState(0);
  const [checkedTasks, setCheckedTasks] = useState({});

  const LOAD_MSGS = [
    'Analyzing your emotional patterns…',
    'Mapping personalized recovery journey…',
    'Selecting best-fit wellness tools…',
    'Generating your healing roadmap…',
  ];

  /* rotate loading messages */
  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => setLoadMsg(i => (i + 1) % LOAD_MSGS.length), 2000);
    return () => clearInterval(t);
  }, [loading]);

  /* fetch recovery path */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/recovery-path', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reportData),
        });
        if (!res.ok) throw new Error('Failed');
        const d = await res.json();
        /* ensure minimum loading time for UX */
        await new Promise(r => setTimeout(r, 3000));
        setPathData(d);
      } catch (e) {
        console.error(e);
        /* fallback data */
        setPathData({
          recoveryType: 'Maintain Emotional Wellness', recoveryEmoji: '✨',
          recoveryDesc: 'Continue your wellness journey with personalized tools.',
          recommendedFeatures: [], dailyTasks: [], wellnessPlan: [],
          liveObservation: ['Your recovery path is being prepared.'],
          priorityActions: [], name: reportData.name || 'User',
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleTask = (i) => setCheckedTasks(p => ({ ...p, [i]: !p[i] }));
  const completedCount = Object.values(checkedTasks).filter(Boolean).length;

  /* ── Loading screen ── */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-blue-50 to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-16">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center px-6 max-w-md">
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-violet-200 dark:border-violet-800" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-violet-500 animate-spin" />
            <Compass className="absolute inset-0 m-auto w-8 h-8 text-violet-500 animate-pulse" />
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={loadMsg} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }} className="text-lg font-medium text-slate-700 dark:text-slate-200 mb-3">
              {LOAD_MSGS[loadMsg]}
            </motion.p>
          </AnimatePresence>
          <p className="text-sm text-slate-500 dark:text-slate-400">Personalizing your experience</p>
          <div className="flex justify-center gap-2 mt-6">
            {LOAD_MSGS.map((_, i) => (
              <div key={i} className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${i <= loadMsg ? 'bg-violet-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (!pathData) return null;

  const { recoveryType, recoveryEmoji, recoveryDesc, recommendedFeatures = [],
    dailyTasks = [], wellnessPlan = [], liveObservation = [],
    priorityActions = [], name = 'User' } = pathData;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50/60 via-blue-50/40 to-emerald-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">

        {/* ═══ SECTION 1 — HEADER ═══ */}
        <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center mb-12">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-100/80 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 text-sm font-medium mb-5">
            <Compass className="w-4 h-4" /> AI Recovery Engine
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
            Your Personalized <span className="bg-gradient-to-r from-violet-500 to-purple-500 bg-clip-text text-transparent">Recovery Journey</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto mb-4">
            AI has prepared a wellness path based on your emotional patterns and assessment.
          </motion.p>
          {/* Recovery type badge */}
          <motion.div variants={fadeUp}
            className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-500/10 to-purple-500/10 dark:from-violet-500/20 dark:to-purple-500/20 border border-violet-200/60 dark:border-violet-700/40">
            <span className="text-2xl">{recoveryEmoji}</span>
            <div className="text-left">
              <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Your Recovery Path</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{recoveryType}</p>
            </div>
          </motion.div>
          <motion.p variants={fadeUp} className="text-sm text-slate-600 dark:text-slate-400 mt-4 max-w-lg mx-auto leading-relaxed">
            {recoveryDesc}
          </motion.p>
        </motion.div>

        {/* ═══ SECTION 2 — 7-DAY RECOVERY ROADMAP ═══ */}
        {wellnessPlan.length > 0 && (
          <Section>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white">🗺️ 7-Day Recovery Roadmap</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Your guided journey starts here</p>
              </div>
            </div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="relative">
              {/* timeline line */}
              <div className="absolute left-[23px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-violet-300 via-purple-300 to-emerald-300 dark:from-violet-700 dark:via-purple-700 dark:to-emerald-700 hidden sm:block" />
              <div className="space-y-4">
                {wellnessPlan.map((day, i) => {
                  const grad = activityColors[day.activity] || 'from-violet-400 to-purple-500';
                  return (
                    <motion.div key={i} variants={fadeUp} custom={i}
                      className="flex items-start gap-4 group">
                      {/* day number circle */}
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${grad} flex items-center justify-center text-white text-sm font-bold shadow-lg shrink-0 group-hover:scale-110 transition-transform z-10`}>
                        D{day.day}
                      </div>
                      {/* card */}
                      <div className="flex-1 p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/40 hover:shadow-md transition-all duration-300 group-hover:border-violet-200 dark:group-hover:border-violet-700">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-bold text-slate-800 dark:text-white">{day.title}</h3>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100/80 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400 font-medium">Day {day.day}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{day.desc}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </Section>
        )}

        {/* ═══ SECTION 3 — RECOMMENDED TOOLS ═══ */}
        {recommendedFeatures.length > 0 && (
          <Section>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-lg">
                <Star className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white">🛠️ Recommended Tools For You</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Prioritized based on your emotional profile</p>
              </div>
            </div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedFeatures.map((f, i) => {
                const FIcon = getIcon(f.icon);
                const gradients = [
                  'from-emerald-400 to-teal-500', 'from-violet-400 to-purple-500',
                  'from-amber-400 to-orange-500', 'from-sky-400 to-blue-500', 'from-rose-400 to-pink-500'
                ];
                return (
                  <motion.div key={f.id} variants={fadeUp} custom={i}>
                    <Link to={f.route}
                      className="group block p-5 rounded-2xl bg-gradient-to-br from-slate-50/80 to-white/80 dark:from-slate-800/60 dark:to-slate-800/40 border border-slate-200/60 dark:border-slate-700/40 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] h-full">
                      <div className="flex items-start gap-3">
                        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradients[i % 5]} flex items-center justify-center text-white shadow-md shrink-0 group-hover:scale-110 transition-transform`}>
                          <FIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-bold text-slate-800 dark:text-white truncate">{f.name}</h3>
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">#{f.priority}</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-end mt-3 text-xs font-medium text-violet-600 dark:text-violet-400 group-hover:translate-x-1 transition-transform">
                        Open <ArrowRight className="w-3 h-3 ml-1" />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>
          </Section>
        )}

        {/* ═══ SECTION 4 — DAILY WELLNESS TASKS ═══ */}
        {dailyTasks.length > 0 && (
          <Section>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-lg">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-800 dark:text-white">✅ Today's Wellness Tasks</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Small steps, big impact</p>
                </div>
              </div>
              {/* streak / progress */}
              <div className="text-right">
                <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{completedCount}/{dailyTasks.length}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">completed</p>
              </div>
            </div>
            {/* progress bar */}
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mb-6">
              <motion.div className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${dailyTasks.length ? (completedCount / dailyTasks.length) * 100 : 0}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-3">
              {dailyTasks.map((t, i) => {
                const TIcon = getIcon(t.icon);
                const done = checkedTasks[i];
                return (
                  <motion.div key={i} variants={fadeUp} custom={i}
                    onClick={() => toggleTask(i)}
                    className={`flex items-center gap-4 p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                      done
                        ? 'bg-emerald-50/80 dark:bg-emerald-900/15 border-emerald-200/60 dark:border-emerald-800/40'
                        : 'bg-white/80 dark:bg-slate-800/60 border-slate-200/60 dark:border-slate-700/40 hover:border-violet-200 dark:hover:border-violet-700'
                    }`}>
                    {/* checkbox */}
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${
                      done
                        ? 'bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-md'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-400'
                    }`}>
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <TIcon className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium leading-relaxed transition-all ${done ? 'text-emerald-700 dark:text-emerald-300 line-through opacity-70' : 'text-slate-700 dark:text-slate-300'}`}>
                        {t.task}
                      </p>
                    </div>
                    <span className={`text-[10px] px-2 py-1 rounded-full font-medium shrink-0 ${
                      done
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                    }`}>{t.category}</span>
                  </motion.div>
                );
              })}
            </motion.div>
          </Section>
        )}

        {/* ═══ SECTION 5 — AI LIVE OBSERVATION ═══ */}
        {liveObservation.length > 0 && (
          <Section className="relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br from-violet-500/10 to-blue-500/10 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 w-40 h-40 rounded-full bg-gradient-to-br from-emerald-500/10 to-teal-500/10 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-800 dark:text-white">🔮 AI Live Observation</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Real-time emotional insights</p>
                </div>
                {/* live pulse indicator */}
                <div className="ml-auto flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Live</span>
                </div>
              </div>
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-3">
                {liveObservation.map((obs, i) => (
                  <motion.div key={i} variants={fadeUp} custom={i}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/80 dark:from-indigo-900/15 dark:to-violet-900/15 border border-indigo-200/40 dark:border-indigo-800/30">
                    <Brain className="w-5 h-5 text-violet-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{obs}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </Section>
        )}

        {/* ═══ SECTION 6 — PRIORITY ACTIONS CTA ═══ */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 text-white text-center mb-8 shadow-2xl shadow-violet-500/25 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <ArrowRight className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
              Continue Your Healing Journey
            </h2>
            <p className="text-violet-100 mb-6 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              Explore tools, track progress, and get your final AI wellness conclusion.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mb-5">
              {priorityActions.map((a, i) => {
                const AIcon = getIcon(a.icon);
                return (
                  <Link key={i} to={a.route}>
                    <Button size="lg" className={`rounded-full px-6 shadow-lg transition-all duration-300 hover:scale-105 ${
                      i === 0 ? 'bg-white text-violet-600 hover:bg-violet-50' : 'bg-white/15 text-white hover:bg-white/25 border border-white/30'
                    }`}><AIcon className="w-4 h-4 mr-2" /> {a.label}</Button>
                  </Link>
                );
              })}
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-3 border-t border-white/20">
              <Link to="/progress-report" state={reportData}>
                <Button size="lg" className="rounded-full px-6 bg-white/15 text-white hover:bg-white/25 border border-white/30">
                  📊 Weekly Progress Report
                </Button>
              </Link>
              <Link to="/final-report" state={reportData}>
                <Button size="lg" className="rounded-full px-6 bg-white text-violet-600 hover:bg-violet-50 shadow-lg">
                  🏆 View Final AI Conclusion
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* ═══ DISCLAIMER ═══ */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center">
          <div className="inline-flex items-start gap-2.5 px-6 py-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm text-sm text-slate-500 dark:text-slate-400 max-w-2xl border border-slate-200/50 dark:border-slate-700/50">
            <Shield className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
            <span>This AI-generated recovery path is for emotional wellness support only. It does not replace professional mental health treatment. Please seek professional help if you're in crisis.</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
