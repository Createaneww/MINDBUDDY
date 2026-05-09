import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import AuthModal from '@/components/AuthModal';
import {
  Shield,
  Brain,
  TrendingUp,
  ClipboardList,
  Sparkles,
  Activity,
  BarChart3,
  Heart,
  ArrowRight,
  Leaf,
  Info,
  CheckCircle2,
  Users,
  Clock,
  Quote,
} from 'lucide-react';

/* ─── animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6 } },
};

/* ─── data ─── */
const trustCards = [
  {
    icon: Shield,
    title: 'Private & Secure',
    description: 'Your emotional data stays protected and confidential.',
    gradient: 'from-emerald-400 to-teal-500',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    ring: 'ring-emerald-200 dark:ring-emerald-800',
  },
  {
    icon: Brain,
    title: 'AI Wellness Guidance',
    description: 'Receive personalized emotional insights powered by AI.',
    gradient: 'from-violet-400 to-purple-500',
    bg: 'bg-violet-50 dark:bg-violet-900/20',
    ring: 'ring-violet-200 dark:ring-violet-800',
  },
  {
    icon: TrendingUp,
    title: 'Track Your Progress',
    description: 'Monitor stress, mood, and recovery through smart reports.',
    gradient: 'from-sky-400 to-blue-500',
    bg: 'bg-sky-50 dark:bg-sky-900/20',
    ring: 'ring-sky-200 dark:ring-sky-800',
  },
];

const steps = [
  { icon: ClipboardList, label: 'Fill Assessment', color: 'from-teal-400 to-emerald-500' },
  { icon: Sparkles, label: 'AI Analyzes Emotional State', color: 'from-violet-400 to-purple-500' },
  { icon: BarChart3, label: 'Get Personalized Wellness Report', color: 'from-sky-400 to-blue-500' },
  { icon: Activity, label: 'Track Recovery & Progress', color: 'from-rose-400 to-pink-500' },
];

const footerLinks = [
  { label: 'About', href: '#' },
  { label: 'Privacy', href: '#' },
  { label: 'Support', href: '#' },
  { label: 'Contact', href: '#' },
];

/* ─── stats data ─── */
const stats = [
  { icon: CheckCircle2, value: 15000, suffix: '+', label: 'Assessments Completed', gradient: 'from-emerald-400 to-teal-500' },
  { icon: Heart, value: 92, suffix: '%', label: 'Users Felt Emotionally Better', gradient: 'from-violet-400 to-purple-500' },
  { icon: Clock, value: 24, suffix: '/7', label: 'AI Wellness Support', gradient: 'from-sky-400 to-blue-500' },
  { icon: Users, value: 1200, suffix: '+', label: 'Daily Active Users', gradient: 'from-rose-400 to-pink-500' },
];

/* ─── testimonials data ─── */
const testimonials = [
  { name: 'Priya Sharma', text: 'This platform helped me understand my stress patterns and improve my daily routine.', initials: 'PS', color: 'bg-emerald-500' },
  { name: 'Rohan Mehta', text: 'The emotional tracking and AI insights felt surprisingly accurate and helpful.', initials: 'RM', color: 'bg-violet-500' },
  { name: 'Aisha Khan', text: 'I loved the calm experience and anonymous support system.', initials: 'AK', color: 'bg-sky-500' },
];

/* ─── counter hook ─── */
function useCounter(target, duration = 2000, startWhenVisible = true) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (!startWhenVisible) return;
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          setCount(Math.floor(p * target));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration, startWhenVisible]);

  return { count, ref };
}

function StatCard({ icon: Icon, value, suffix, label, gradient, delay }) {
  const { count, ref } = useCounter(value);
  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      custom={delay}
      className="relative p-6 rounded-3xl bg-white dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-500 text-center"
    >
      <div className={`w-12 h-12 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white shadow-md`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
        {count.toLocaleString()}{suffix}
      </p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </motion.div>
  );
}

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <>
    <div className="min-h-screen overflow-hidden">
      {/* ══════════════ HERO ══════════════ */}
      <section className="relative pt-28 pb-24 md:pt-36 md:pb-32 px-4 sm:px-6 lg:px-8">
        {/* background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-blue-50 to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800" />

        {/* animated blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-32 -right-32 w-[480px] h-[480px] rounded-full bg-gradient-to-br from-teal-200/40 to-emerald-300/30 dark:from-teal-800/20 dark:to-emerald-900/10 blur-3xl animate-blob" />
          <div className="absolute top-1/2 -left-40 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-violet-200/40 to-purple-300/30 dark:from-violet-800/20 dark:to-purple-900/10 blur-3xl animate-blob animation-delay-2000" />
          <div className="absolute -bottom-24 right-1/3 w-[360px] h-[360px] rounded-full bg-gradient-to-br from-sky-200/40 to-blue-300/30 dark:from-sky-800/20 dark:to-blue-900/10 blur-3xl animate-blob animation-delay-4000" />
        </div>

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — copy */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="text-center lg:text-left"
          >
            <motion.div variants={fadeUp} custom={0}>
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100/80 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-sm font-medium backdrop-blur-sm mb-6">
                <Leaf className="w-4 h-4" />
                A safe place for your mind
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              custom={1}
              className="text-4xl sm:text-5xl lg:text-[3.4rem] xl:text-6xl font-bold leading-tight text-slate-900 dark:text-white mb-6"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Your Mental Wellness{' '}
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 bg-clip-text text-transparent">
                Journey Starts Here
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              custom={2}
              className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 mb-10 leading-relaxed"
            >
              Track emotions, understand your mental state, and receive AI&#8209;guided wellness
              support in a safe and private space.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-4 justify-center lg:justify-start">
              {isAuthenticated ? (
                <Button
                  asChild
                  size="lg"
                  id="cta-start-assessment"
                  data-testid="cta-start-assessment"
                  className="rounded-full px-8 py-3 text-base bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300"
                >
                  <Link to="/assessment">
                    Start Assessment <ArrowRight className="w-4 h-4 ml-2 inline" />
                  </Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  id="cta-signup"
                  onClick={() => setShowAuth(true)}
                  className="rounded-full px-8 py-3 text-base bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 transition-all duration-300"
                >
                  Sign Up to Begin <ArrowRight className="w-4 h-4 ml-2 inline" />
                </Button>
              )}

              <Button
                asChild
                size="lg"
                variant="outline"
                id="cta-continue-anon"
                data-testid="cta-continue-anon"
                className="rounded-full px-8 py-3 text-base border-2 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-300"
              >
                <Link to="/chat">Continue Anonymously</Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Right — decorative illustration */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="hidden lg:flex items-center justify-center relative"
            aria-hidden="true"
          >
            {/* Layered abstract wellness shapes */}
            <div className="relative w-[420px] h-[420px]">
              {/* outer ring */}
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-200/60 dark:border-emerald-700/30 animate-spin-slow" />
              {/* mid ring */}
              <div className="absolute inset-8 rounded-full border-2 border-dashed border-violet-200/60 dark:border-violet-700/30 animate-spin-slow-reverse" />

              {/* center glass card */}
              <div className="absolute inset-16 rounded-3xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl shadow-2xl shadow-emerald-200/30 dark:shadow-emerald-900/20 flex flex-col items-center justify-center gap-3 p-6">
                <Heart className="w-14 h-14 text-emerald-500 animate-pulse-gentle" />
                <span className="text-lg font-semibold text-slate-800 dark:text-white" style={{ fontFamily: 'Playfair Display, serif' }}>
                  MindSpace
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  Your wellness companion
                </span>
              </div>

              {/* floating satellite icons */}
              <div className="absolute top-4 right-12 w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-lg animate-float">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="absolute bottom-12 left-4 w-12 h-12 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center shadow-lg animate-float animation-delay-2000">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="absolute bottom-4 right-16 w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 flex items-center justify-center shadow-lg animate-float animation-delay-4000">
                <Activity className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════ TRUST CARDS ══════════════ */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.h2
              variants={fadeUp}
              className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Built on Trust &amp; Empathy
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Everything we build is centered around your comfort, privacy, and emotional wellbeing.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {trustCards.map((card, i) => (
              <motion.div
                key={card.title}
                variants={fadeUp}
                custom={i}
                id={`trust-card-${i}`}
                data-testid={`trust-card-${i}`}
                className={`group relative p-8 rounded-3xl ${card.bg} ring-1 ${card.ring} hover:shadow-xl hover:-translate-y-1 transition-all duration-500 cursor-default`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white mb-5 shadow-md group-hover:scale-110 transition-transform duration-300`}
                >
                  <card.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {card.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {card.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════ HOW IT WORKS ══════════════ */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-emerald-50/50 dark:from-slate-900 dark:to-slate-800">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.h2
              variants={fadeUp}
              className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              How It Works
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Four simple steps to begin your path toward emotional clarity and recovery.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative"
          >
            {/* connector line (desktop) */}
            <div className="hidden lg:block absolute top-[3.25rem] left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-teal-300 via-violet-300 to-pink-300 dark:from-teal-700 dark:via-violet-700 dark:to-pink-700 rounded-full" aria-hidden="true" />

            {steps.map((step, i) => (
              <motion.div
                key={step.label}
                variants={fadeUp}
                custom={i}
                className="relative flex flex-col items-center text-center"
              >
                {/* step number ring */}
                <div className="relative z-10 mb-5">
                  <div
                    className={`w-[4.5rem] h-[4.5rem] rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center text-white shadow-lg`}
                  >
                    <step.icon className="w-7 h-7" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-600 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm">
                    {i + 1}
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-semibold text-slate-800 dark:text-white leading-snug max-w-[180px]">
                  {step.label}
                </h4>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════ TRUSTED BY USERS — STATS ══════════════ */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.h2
              variants={fadeUp}
              className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              Trusted by Thousands
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Join a growing community committed to emotional wellness and self-care.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {stats.map((s, i) => (
              <StatCard key={s.label} {...s} delay={i} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════ TESTIMONIALS ══════════════ */}
      <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 to-violet-50/50 dark:from-slate-900 dark:to-slate-800">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="text-center mb-14"
          >
            <motion.h2
              variants={fadeUp}
              className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4"
              style={{ fontFamily: 'Playfair Display, serif' }}
            >
              What Our Users Say
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
              Real experiences from people on their wellness journey.
            </motion.p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                variants={fadeUp}
                custom={i}
                className="relative p-7 rounded-3xl bg-white/80 dark:bg-slate-800/70 backdrop-blur-sm border border-slate-200/70 dark:border-slate-700/60 shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-500"
              >
                <Quote className="w-8 h-8 text-emerald-200 dark:text-emerald-800 mb-4" />
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 mb-6 italic">
                  "{t.text}"
                </p>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full ${t.color} flex items-center justify-center text-white text-sm font-bold shadow-md`}>
                    {t.initials}
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t.name}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════ SAFE SPACE MESSAGE ══════════════ */}
      <section className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* calming gradient bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.15),transparent_60%)]" />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={scaleIn}
          className="relative max-w-3xl mx-auto text-center text-white"
        >
          <Heart className="w-14 h-14 mx-auto mb-6 animate-pulse-gentle" />
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            You Are Not Alone
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-emerald-50 mb-8 max-w-2xl mx-auto">
            This platform is designed to support emotional wellness through AI&#8209;guided insights,
            tracking, and mental health awareness.
          </p>

          <div className="inline-flex items-start gap-2 px-5 py-3 rounded-xl bg-white/15 backdrop-blur-sm text-sm text-emerald-100 leading-snug max-w-lg">
            <Info className="w-4 h-4 mt-0.5 shrink-0" />
            <span>This platform does not replace professional medical diagnosis.</span>
          </div>
        </motion.div>
      </section>

      {/* ══════════════ LANDING FOOTER ══════════════ */}
      
    </div>
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} />
    </>
  );
}
