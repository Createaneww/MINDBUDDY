import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Brain, Activity, Zap, Heart, Shield, AlertTriangle, Sparkles,
  TrendingUp, ArrowRight, MessageCircle, BarChart3, Info,
  Moon, Dumbbell, BookOpen, Wind, Pen, Smartphone, Eye,
  CheckCircle2, Lightbulb, Droplets, Target, Compass,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.55 } }),
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } };

/* ── Animated Counter ── */
function AnimatedCounter({ value, duration = 1.5 }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseInt(value);
    if (start === end) return;
    const stepTime = (duration * 1000) / end;
    const timer = setInterval(() => {
      start += 1;
      setCount(start);
      if (start >= end) clearInterval(timer);
    }, stepTime);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <span>{count}</span>;
}

/* ── Circular Progress Ring ── */
function ScoreRing({ score, label, icon: Icon, color, size = 120 }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const colorMap = {
    emerald: { stroke: '#10b981', bg: 'bg-emerald-50 dark:bg-emerald-900/20', text: 'text-emerald-600 dark:text-emerald-400', ring: 'rgba(16,185,129,0.15)' },
    rose: { stroke: '#f43f5e', bg: 'bg-rose-50 dark:bg-rose-900/20', text: 'text-rose-600 dark:text-rose-400', ring: 'rgba(244,63,94,0.15)' },
    amber: { stroke: '#f59e0b', bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-600 dark:text-amber-400', ring: 'rgba(245,158,11,0.15)' },
    violet: { stroke: '#8b5cf6', bg: 'bg-violet-50 dark:bg-violet-900/20', text: 'text-violet-600 dark:text-violet-400', ring: 'rgba(139,92,246,0.15)' },
  };
  const c = colorMap[color] || colorMap.emerald;
  return (
    <div className={`p-6 rounded-3xl ${c.bg} border border-slate-200/50 dark:border-slate-700/50 flex flex-col items-center gap-3 hover:shadow-lg transition-all duration-300 hover:scale-[1.03]`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c.ring} strokeWidth={8} />
          <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none"
            stroke={c.stroke} strokeWidth={8} strokeLinecap="round"
            strokeDasharray={circ}
            initial={{ strokeDashoffset: circ }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-2xl font-bold ${c.text}`}><AnimatedCounter value={score} />%</span>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        <Icon className={`w-4 h-4 ${c.text}`} />
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{label}</span>
      </div>
    </div>
  );
}

/* ── Risk Gauge ── */
function RiskGauge({ level }) {
  const l = level?.toLowerCase() || 'moderate';
  const pct = l.includes('high') ? 85 : l.includes('moderate') ? 55 : 25;
  const clr = l.includes('high') ? '#ef4444' : l.includes('moderate') ? '#f59e0b' : '#10b981';
  const bg = l.includes('high') ? 'from-red-500/20 to-red-500/5' : l.includes('moderate') ? 'from-amber-500/20 to-amber-500/5' : 'from-emerald-500/20 to-emerald-500/5';
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Low</span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Moderate</span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">High</span>
      </div>
      <div className={`h-4 rounded-full bg-gradient-to-r ${bg} border border-slate-200/50 dark:border-slate-700/50 overflow-hidden relative`}>
        <motion.div className="h-full rounded-full" style={{ backgroundColor: clr }}
          initial={{ width: 0 }} animate={{ width: `${pct}%` }}
          transition={{ duration: 1.8, ease: 'easeOut', delay: 0.5 }}
        />
      </div>
      <div className="text-center mt-3">
        <span className="text-xl font-bold" style={{ color: clr }}>{level}</span>
      </div>
    </div>
  );
}

/* ── icon mapper ── */
function getRecIcon(text) {
  const t = text.toLowerCase();
  if (t.includes('sleep')) return Moon;
  if (t.includes('screen')) return Smartphone;
  if (t.includes('breath') || t.includes('mindful')) return Wind;
  if (t.includes('physical') || t.includes('activity') || t.includes('walk') || t.includes('exercise')) return Dumbbell;
  if (t.includes('social') || t.includes('connect') || t.includes('reach')) return Heart;
  if (t.includes('journal')) return Pen;
  if (t.includes('hobb') || t.includes('read')) return BookOpen;
  if (t.includes('water') || t.includes('hydra')) return Droplets;
  if (t.includes('goal') || t.includes('motiv')) return TrendingUp;
  if (t.includes('break')) return Zap;
  return Sparkles;
}

/* ── trigger icon mapper ── */
function getTriggerIcon(text) {
  const t = text.toLowerCase();
  if (t.includes('sleep')) return Moon;
  if (t.includes('screen')) return Smartphone;
  if (t.includes('overthink')) return Brain;
  if (t.includes('pressure') || t.includes('work')) return Zap;
  if (t.includes('social') || t.includes('isolat')) return Heart;
  if (t.includes('motivation')) return TrendingUp;
  if (t.includes('sedentary') || t.includes('activity')) return Dumbbell;
  if (t.includes('emotional')) return AlertTriangle;
  return AlertTriangle;
}

/* ── Section Wrapper ── */
function Section({ children, className = '' }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.5 }}
      className={`p-6 sm:p-8 rounded-3xl bg-white/70 dark:bg-slate-800/60 backdrop-blur-xl border border-slate-200/50 dark:border-slate-700/50 shadow-lg shadow-slate-200/20 dark:shadow-slate-900/30 mb-8 ${className}`}
    >{children}</motion.div>
  );
}

/* ════════════════════════════════════════════ */
/*  MAIN REPORT                                */
/* ════════════════════════════════════════════ */
export default function Report() {
  const { state } = useLocation();
  const data = state || {};

  const {
    name = 'User', stressScore = 50, anxietyScore = 40, emotionalFatigue = 45, emotionalStability = 60,
    emotionalStabilityLabel = 'Moderate', burnoutRisk = 'Moderate',
    wellnessSummary = '', mainTriggers = [], recommendations = [],
    mentalState = '', riskLevel = 'Moderate', riskExplanation = '',
    aiObservation = [], positiveIndicators = [], immediateSuggestions = [],
  } = data;

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-blue-50/40 to-violet-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">

        {/* ═══ HERO HEADER ═══ */}
        <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center mb-12">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-medium mb-5">
            <Sparkles className="w-4 h-4" /> AI-Generated Wellness Report
          </motion.div>
          <motion.h1 variants={fadeUp} className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 dark:text-white mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
            Your Mental <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">Wellness Report</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="text-slate-500 dark:text-slate-400 text-sm mb-2">
            Based on your emotional and lifestyle assessment
          </motion.p>
          <motion.p variants={fadeUp} className="text-slate-700 dark:text-slate-300 text-base sm:text-lg">
            Hello <strong className="text-emerald-600 dark:text-emerald-400">{name}</strong>, here's your emotional wellness overview.
          </motion.p>
          <motion.p variants={fadeUp} className="text-xs text-slate-400 dark:text-slate-500 mt-2">{today}</motion.p>
        </motion.div>

        {/* ═══ SECTION 1 — CURRENT MENTAL STATE ═══ */}
        {mentalState && (
          <Section>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                <Brain className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">🧠 Current Mental State</h2>
            </div>
            <div className="relative p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-violet-50/80 to-purple-50/80 dark:from-violet-900/20 dark:to-purple-900/20 border border-violet-200/50 dark:border-violet-800/50">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-violet-500 to-purple-500 rounded-l-2xl" />
              <p className="text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-200 italic pl-4">
                "{mentalState}"
              </p>
            </div>
          </Section>
        )}

        {/* ═══ SECTION 2 — MAIN TRIGGERS ═══ */}
        {mainTriggers.length > 0 && (
          <Section>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-lg">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">⚠️ Main Emotional Triggers</h2>
            </div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="flex flex-wrap gap-3">
              {mainTriggers.map((t, i) => {
                const TIcon = getTriggerIcon(t);
                return (
                  <motion.div key={i} variants={fadeUp} custom={i}
                    className="group flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/15 dark:to-orange-900/15 border border-amber-200/60 dark:border-amber-800/40 hover:shadow-md hover:scale-[1.03] transition-all duration-300 cursor-default">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-sm">
                      <TIcon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium text-amber-800 dark:text-amber-300">{t}</span>
                  </motion.div>
                );
              })}
            </motion.div>
          </Section>
        )}

        {/* ═══ SECTION 3 — EMOTIONAL RISK LEVEL ═══ */}
        <Section>
          <div className="flex items-center gap-2 mb-5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">📈 Emotional Risk Level</h2>
          </div>
          <RiskGauge level={riskLevel} />
          {riskExplanation && (
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-4 leading-relaxed text-center max-w-2xl mx-auto">
              {riskExplanation}
            </p>
          )}
        </Section>

        {/* ═══ SECTION 4 — IMMEDIATE SUGGESTIONS ═══ */}
        {immediateSuggestions.length > 0 && (
          <Section>
            <div className="flex items-center gap-2 mb-5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-lg">
                <Lightbulb className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">💡 Immediate Wellness Suggestions</h2>
            </div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {immediateSuggestions.map((s, i) => {
                const SIcon = getRecIcon(s);
                return (
                  <motion.div key={i} variants={fadeUp} custom={i}
                    className="flex items-start gap-4 p-5 rounded-2xl bg-gradient-to-br from-emerald-50/80 to-teal-50/80 dark:from-emerald-900/15 dark:to-teal-900/15 border border-emerald-200/50 dark:border-emerald-800/40 hover:shadow-md transition-all duration-300 group">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-md group-hover:scale-110 transition-transform">
                      <SIcon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{s}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </Section>
        )}

        {/* ═══ SECTION 5 — WELLNESS SNAPSHOT ═══ */}
        <Section>
          <div className="flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white shadow-lg">
              <Activity className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white">📊 Wellness Snapshot</h2>
          </div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <motion.div variants={fadeUp}><ScoreRing score={stressScore} label="Stress Score" icon={Zap} color="rose" /></motion.div>
            <motion.div variants={fadeUp}><ScoreRing score={anxietyScore} label="Anxiety Score" icon={Brain} color="amber" /></motion.div>
            <motion.div variants={fadeUp}><ScoreRing score={emotionalFatigue} label="Emotional Fatigue" icon={Activity} color="violet" /></motion.div>
            <motion.div variants={fadeUp}><ScoreRing score={emotionalStability} label="Emotional Stability" icon={Heart} color="emerald" /></motion.div>
          </motion.div>
        </Section>

        {/* ═══ SECTION 6 — AI OBSERVATION PANEL ═══ */}
        {aiObservation.length > 0 && (
          <Section className="relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-gradient-to-br from-violet-500/10 to-blue-500/10 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full bg-gradient-to-br from-emerald-500/10 to-teal-500/10 blur-3xl" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-800 dark:text-white">🔮 AI Emotional Observation</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Powered by MindSpace AI Engine</p>
                </div>
              </div>
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-3">
                {aiObservation.map((obs, i) => (
                  <motion.div key={i} variants={fadeUp} custom={i}
                    className="flex items-start gap-3 p-4 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-violet-50/80 dark:from-indigo-900/15 dark:to-violet-900/15 border border-indigo-200/40 dark:border-indigo-800/30">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold shrink-0 mt-0.5 shadow-sm">
                      {i + 1}
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{obs}</p>
                  </motion.div>
                ))}
              </motion.div>
              {/* Positive indicators */}
              {positiveIndicators.length > 0 && (
                <div className="mt-5 p-4 rounded-2xl bg-emerald-50/80 dark:bg-emerald-900/15 border border-emerald-200/50 dark:border-emerald-800/30">
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-3">✨ Positive Indicators</p>
                  <div className="flex flex-wrap gap-2">
                    {positiveIndicators.map((p, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-900/30 text-xs font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800/40">
                        <CheckCircle2 className="w-3 h-3" /> {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* ═══ AI WELLNESS SUMMARY ═══ */}
        {wellnessSummary && (
          <Section>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg">
                <Brain className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">📝 Recovery Recommendations</h2>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300 mb-6">{wellnessSummary}</p>
            {recommendations.length > 0 && (
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommendations.map((rec, i) => {
                  const RecIcon = getRecIcon(rec);
                  return (
                    <motion.div key={i} variants={fadeUp} custom={i}
                      className="flex items-start gap-4 p-5 rounded-2xl bg-white/80 dark:bg-slate-800/60 backdrop-blur-sm border border-slate-200/60 dark:border-slate-700/50 hover:shadow-md transition-shadow">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white shrink-0 shadow-md">
                        <RecIcon className="w-5 h-5" />
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1.5">{rec}</p>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </Section>
        )}

        {/* ═══ SECTION 7 — NEXT JOURNEY ACTIONS ═══ */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="p-6 sm:p-10 rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white text-center mb-8 shadow-2xl shadow-emerald-500/25 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <Compass className="w-10 h-10 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>Begin Your Healing Journey</h2>
            <p className="text-emerald-50 mb-8 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
              Your wellness report is complete. Let AI create a personalized recovery path tailored to your emotional needs.
            </p>
            <div className="flex flex-col items-center gap-4">
              {/* Primary CTA — Recovery Path */}
              <Link to="/recovery-path" state={data}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-emerald-600 font-bold text-base shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300">
                <Sparkles className="w-5 h-5" /> View My AI Recovery Plan <ArrowRight className="w-5 h-5" />
              </Link>
              {/* Secondary links */}
              <div className="flex flex-wrap justify-center gap-3 mt-2">
                {[
                  { to: '/mood', icon: BarChart3, label: 'Emotional Tracking' },
                  { to: '/chat', icon: MessageCircle, label: 'Talk Anonymously' },
                  { to: '/emotion', icon: Eye, label: 'Face Emotion Tracker' },
                ].map((a) => (
                  <Link key={a.to} to={a.to}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-sm font-medium transition-all duration-300">
                    <a.icon className="w-3.5 h-3.5" /> {a.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* ═══ DISCLAIMER ═══ */}
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center">
          <div className="inline-flex items-start gap-2.5 px-6 py-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur-sm text-sm text-slate-500 dark:text-slate-400 max-w-2xl border border-slate-200/50 dark:border-slate-700/50">
            <Shield className="w-4 h-4 mt-0.5 shrink-0 text-slate-400" />
            <span>This AI-generated wellness report is designed for emotional awareness and support purposes only. It is not a replacement for professional mental health diagnosis or treatment. If you are in crisis, please contact a mental health professional immediately.</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
