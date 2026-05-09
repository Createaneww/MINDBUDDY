import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';
import {
  User, Briefcase, Moon, Monitor, Gauge, ArrowRight, ArrowLeft,
  Brain, Shield, Lock, Clock, Sparkles, Heart, CheckCircle2,
  Smile, Meh, Frown, AlertTriangle, Battery, BatteryLow, BatteryMedium,
  Dumbbell, Users, Droplets, Timer, Palette, ChevronRight,
} from 'lucide-react';

/* ── helpers ── */
const fadeSlide = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.45 } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.3 } },
};

const STEP_TITLES = ['Basic Information', 'Emotional Check-In', 'Lifestyle & Social', 'Review & Submit'];

const PRESSURE_OPTIONS = ['Low', 'Moderate', 'High', 'Extreme'];

const FEELING_OPTIONS = [
  { label: 'Happy', emoji: '😊', icon: Smile },
  { label: 'Neutral', emoji: '😐', icon: Meh },
  { label: 'Stressed', emoji: '😰', icon: Frown },
  { label: 'Anxious', emoji: '😟', icon: AlertTriangle },
  { label: 'Exhausted', emoji: '😩', icon: BatteryLow },
];

const OVERTHINK_OPTIONS = ['Rarely', 'Sometimes', 'Often', 'Constantly'];
const MOTIVATION_OPTIONS = ['High', 'Average', 'Low'];
const SLEEP_QUALITY_OPTIONS = ['Good', 'Disturbed', 'Poor'];
const ACTIVITY_OPTIONS = ['Daily', '3-4 times/week', 'Occasionally', 'Rarely'];
const SOCIAL_OPTIONS = ['Very Social', 'Moderate', 'Limited', 'Isolated'];
const WATER_OPTIONS = ['8+ glasses', '5-7 glasses', '3-4 glasses', 'Less than 3'];
const ALONE_OPTIONS = ['< 2 hours', '2-4 hours', '4-6 hours', '6+ hours'];

const QUOTES = [
  '"Small steps toward self-care create meaningful change."',
  '"Healing is not linear — every step counts."',
  '"You deserve to feel at peace with yourself."',
  '"Taking care of your mind is the bravest thing you can do."',
];

const LOADING_MSGS = [
  'Analyzing emotional patterns...',
  'Evaluating stress indicators...',
  'Generating personalized wellness insights...',
  'Preparing your recovery guidance...',
];

/* ── Option Selector Component ── */
function OptionSelector({ options, value, onChange, columns = 2, emojis }) {
  return (
    <div className={`grid gap-3 ${columns === 3 ? 'grid-cols-3' : columns === 5 ? 'grid-cols-2 sm:grid-cols-5' : columns === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'}`}>
      {options.map((opt) => {
        const label = typeof opt === 'string' ? opt : opt.label;
        const emoji = typeof opt === 'object' ? opt.emoji : null;
        const isActive = value === label;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onChange(label)}
            className={`relative p-4 rounded-2xl border-2 text-sm font-medium transition-all duration-300 cursor-pointer text-center
              ${isActive
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 shadow-md shadow-emerald-100 dark:shadow-emerald-900/20 scale-[1.03]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:border-emerald-200 dark:hover:border-emerald-700 hover:bg-emerald-50/50 dark:hover:bg-emerald-900/10'
              }`}
          >
            {emoji && <span className="block text-2xl mb-1">{emoji}</span>}
            {label}
            {isActive && (
              <CheckCircle2 className="absolute top-2 right-2 w-4 h-4 text-emerald-500" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ── Field Wrapper ── */
function Field({ icon: Icon, label, children, error }) {
  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
        {Icon && <Icon className="w-4 h-4 text-emerald-500" />}
        {label}
      </Label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

/* ════════════════════════════════════════════ */
/*  MAIN COMPONENT                             */
/* ════════════════════════════════════════════ */
export default function Assessment() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(0);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: '', age: '', occupation: '', sleepHours: [7], screenTime: '', pressureLevel: '',
    feeling: '', overthink: '', motivation: '', sleepQuality: '',
    activity: '', socialLevel: '', waterIntake: '', aloneTime: '', hobbies: '',
  });

  // Auto-fill name from authenticated user
  useEffect(() => {
    if (user?.name && !form.name) {
      setForm(prev => ({ ...prev, name: user.name }));
    }
  }, [user]);

  const set = useCallback((key, val) => {
    setForm(prev => ({ ...prev, [key]: val }));
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  }, []);

  /* rotating quote */
  const [quoteIdx, setQuoteIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setQuoteIdx(i => (i + 1) % QUOTES.length), 6000);
    return () => clearInterval(t);
  }, []);

  /* loading message rotation */
  useEffect(() => {
    if (!isSubmitting) return;
    const t = setInterval(() => setLoadingMsg(i => (i + 1) % LOADING_MSGS.length), 2200);
    return () => clearInterval(t);
  }, [isSubmitting]);

  /* validation */
  const validate = () => {
    const e = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = 'Please enter your name';
      if (!form.age || form.age < 10 || form.age > 120) e.age = 'Enter a valid age';
      if (!form.occupation.trim()) e.occupation = 'Please enter your occupation';
      if (!form.screenTime.trim()) e.screenTime = 'Please enter screen time';
      if (!form.pressureLevel) e.pressureLevel = 'Select pressure level';
    }
    if (step === 1) {
      if (!form.feeling) e.feeling = 'Select how you feel';
      if (!form.overthink) e.overthink = 'Select an option';
      if (!form.motivation) e.motivation = 'Select motivation level';
      if (!form.sleepQuality) e.sleepQuality = 'Select sleep quality';
    }
    if (step === 2) {
      if (!form.activity) e.activity = 'Select activity level';
      if (!form.socialLevel) e.socialLevel = 'Select social level';
      if (!form.waterIntake) e.waterIntake = 'Select water intake';
      if (!form.aloneTime) e.aloneTime = 'Select alone time';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => { if (validate()) setStep(s => Math.min(s + 1, 3)); };
  const prev = () => setStep(s => Math.max(s - 1, 0));

  const submit = async () => {
    setIsSubmitting(true);
    setLoadingMsg(0);
    try {
      const payload = {
        name: form.name,
        age: form.age,
        occupation: form.occupation,
        sleepHours: form.sleepHours[0],
        screenTime: form.screenTime,
        pressureLevel: form.pressureLevel,
        feeling: form.feeling,
        overthink: form.overthink,
        motivation: form.motivation,
        sleepQuality: form.sleepQuality,
        activity: form.activity,
        socialLevel: form.socialLevel,
        waterIntake: form.waterIntake,
        aloneTime: form.aloneTime,
        hobbies: form.hobbies,
      };

      const res = await fetch('/api/analyze-mental-health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Analysis failed');
      const data = await res.json();

      // show loading for at least 4 seconds for UX
      await new Promise(r => setTimeout(r, 4000));

      navigate('/report', { state: data });
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate report. Please try again.');
      setIsSubmitting(false);
    }
  };

  const progress = ((step + 1) / 4) * 100;

  /* ── LOADING SCREEN ── */
  if (isSubmitting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-blue-50 to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center px-6 max-w-md"
        >
          {/* spinner */}
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-200 dark:border-emerald-800" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-emerald-500 animate-spin" />
            <Brain className="absolute inset-0 m-auto w-8 h-8 text-emerald-500 animate-pulse-gentle" />
          </div>
          <AnimatePresence mode="wait">
            <motion.p
              key={loadingMsg}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-lg font-medium text-slate-700 dark:text-slate-200 mb-3"
            >
              {LOADING_MSGS[loadingMsg]}
            </motion.p>
          </AnimatePresence>
          <p className="text-sm text-slate-500 dark:text-slate-400">This may take a few moments</p>
          {/* progress dots */}
          <div className="flex justify-center gap-2 mt-6">
            {LOADING_MSGS.map((_, i) => (
              <div key={i} className={`w-2.5 h-2.5 rounded-full transition-colors duration-300 ${i <= loadingMsg ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`} />
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  /* ── MAIN FORM ── */
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-blue-50/40 to-violet-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 pt-20 pb-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3" style={{ fontFamily: 'Playfair Display, serif' }}>
            Mental Wellness <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">Assessment</span>
          </h1>
          <p className="text-slate-600 dark:text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Help us understand your emotional and lifestyle patterns to generate your personalized wellness report.
          </p>
          {/* trust badges */}
          <div className="flex flex-wrap justify-center gap-4 mt-5">
            {[
              { icon: Shield, text: 'Private & Secure' },
              { icon: Brain, text: 'AI Guided' },
              { icon: Lock, text: 'Confidential' },
              { icon: Clock, text: '~3-5 min' },
            ].map(b => (
              <span key={b.text} className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-900/30 px-3 py-1.5 rounded-full">
                <b.icon className="w-3.5 h-3.5" /> {b.text}
              </span>
            ))}
          </div>
        </motion.div>

        {/* ── Progress Bar ── */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {STEP_TITLES.map((t, i) => (
              <span key={t} className={`hidden sm:block text-xs font-medium transition-colors ${i <= step ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>{t}</span>
            ))}
            <span className="sm:hidden text-xs font-medium text-emerald-600 dark:text-emerald-400">Step {step + 1} of 4 — {STEP_TITLES[step]}</span>
          </div>
          <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-6">
          {/* ── Form Card ── */}
          <div className="bg-white/80 dark:bg-slate-800/70 backdrop-blur-xl rounded-3xl shadow-xl shadow-slate-200/40 dark:shadow-slate-900/40 border border-slate-200/60 dark:border-slate-700/60 p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {/* ─── STEP 0: Basic Info ─── */}
              {step === 0 && (
                <motion.div key="s0" {...fadeSlide} className="space-y-6">
                  <h2 className="text-xl font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <User className="w-5 h-5 text-emerald-500" /> Basic Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Field icon={User} label="Full Name / Nickname" error={errors.name}>
                      <Input placeholder="e.g. Alex" value={form.name} onChange={e => set('name', e.target.value)}
                        className="rounded-xl h-11 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-emerald-400" />
                    </Field>
                    <Field icon={User} label="Age" error={errors.age}>
                      <Input type="number" placeholder="e.g. 25" value={form.age} onChange={e => set('age', e.target.value)}
                        className="rounded-xl h-11 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-emerald-400" />
                    </Field>
                  </div>
                  <Field icon={Briefcase} label="Occupation / Student" error={errors.occupation}>
                    <Input placeholder="e.g. Software Engineer, Student" value={form.occupation} onChange={e => set('occupation', e.target.value)}
                      className="rounded-xl h-11 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-emerald-400" />
                  </Field>
                  <Field icon={Moon} label={`Sleep Hours: ${form.sleepHours[0]}h`}>
                    <Slider value={form.sleepHours} min={1} max={14} step={0.5} onValueChange={v => set('sleepHours', v)}
                      className="mt-2 [&_[role=slider]]:bg-emerald-500 [&_[role=slider]]:border-emerald-400" />
                    <div className="flex justify-between text-xs text-slate-400 mt-1"><span>1h</span><span>14h</span></div>
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Field icon={Monitor} label="Daily Screen Time" error={errors.screenTime}>
                      <Input placeholder="e.g. 6-8 hours" value={form.screenTime} onChange={e => set('screenTime', e.target.value)}
                        className="rounded-xl h-11 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-emerald-400" />
                    </Field>
                    <Field icon={Gauge} label="Work/Study Pressure" error={errors.pressureLevel}>
                      <OptionSelector options={PRESSURE_OPTIONS} value={form.pressureLevel} onChange={v => set('pressureLevel', v)} columns={2} />
                    </Field>
                  </div>
                </motion.div>
              )}

              {/* ─── STEP 1: Emotional Check-In ─── */}
              {step === 1 && (
                <motion.div key="s1" {...fadeSlide} className="space-y-7">
                  <h2 className="text-xl font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <Heart className="w-5 h-5 text-emerald-500" /> Emotional Check-In
                  </h2>
                  <Field icon={Smile} label="How have you been feeling lately?" error={errors.feeling}>
                    <OptionSelector options={FEELING_OPTIONS} value={form.feeling} onChange={v => set('feeling', v)} columns={5} />
                  </Field>
                  <Field icon={Brain} label="How often do you overthink?" error={errors.overthink}>
                    <OptionSelector options={OVERTHINK_OPTIONS} value={form.overthink} onChange={v => set('overthink', v)} columns={4} />
                  </Field>
                  <Field icon={Battery} label="Motivation level?" error={errors.motivation}>
                    <OptionSelector options={MOTIVATION_OPTIONS} value={form.motivation} onChange={v => set('motivation', v)} columns={3} />
                  </Field>
                  <Field icon={Moon} label="Sleep quality?" error={errors.sleepQuality}>
                    <OptionSelector options={SLEEP_QUALITY_OPTIONS} value={form.sleepQuality} onChange={v => set('sleepQuality', v)} columns={3} />
                  </Field>
                </motion.div>
              )}

              {/* ─── STEP 2: Lifestyle ─── */}
              {step === 2 && (
                <motion.div key="s2" {...fadeSlide} className="space-y-7">
                  <h2 className="text-xl font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-emerald-500" /> Lifestyle & Social Health
                  </h2>
                  <Field icon={Dumbbell} label="Physical Activity Frequency" error={errors.activity}>
                    <OptionSelector options={ACTIVITY_OPTIONS} value={form.activity} onChange={v => set('activity', v)} columns={4} />
                  </Field>
                  <Field icon={Users} label="Social Interaction Level" error={errors.socialLevel}>
                    <OptionSelector options={SOCIAL_OPTIONS} value={form.socialLevel} onChange={v => set('socialLevel', v)} columns={4} />
                  </Field>
                  <Field icon={Droplets} label="Daily Water Intake" error={errors.waterIntake}>
                    <OptionSelector options={WATER_OPTIONS} value={form.waterIntake} onChange={v => set('waterIntake', v)} columns={4} />
                  </Field>
                  <Field icon={Timer} label="Time Spent Alone Daily" error={errors.aloneTime}>
                    <OptionSelector options={ALONE_OPTIONS} value={form.aloneTime} onChange={v => set('aloneTime', v)} columns={4} />
                  </Field>
                  <Field icon={Palette} label="Hobbies or Relaxation Activities (optional)">
                    <Input placeholder="e.g. Reading, yoga, music, painting" value={form.hobbies} onChange={e => set('hobbies', e.target.value)}
                      className="rounded-xl h-11 bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 focus:ring-emerald-400" />
                  </Field>
                </motion.div>
              )}

              {/* ─── STEP 3: Review ─── */}
              {step === 3 && (
                <motion.div key="s3" {...fadeSlide} className="space-y-6">
                  <h2 className="text-xl font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" /> Review Your Responses
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Please review before generating your AI wellness report.</p>

                  {/* Review cards */}
                  {[
                    { title: 'Basic Information', items: [
                      ['Name', form.name], ['Age', form.age], ['Occupation', form.occupation],
                      ['Sleep', `${form.sleepHours[0]}h`], ['Screen Time', form.screenTime], ['Pressure', form.pressureLevel],
                    ]},
                    { title: 'Emotional Check-In', items: [
                      ['Feeling', form.feeling], ['Overthinking', form.overthink],
                      ['Motivation', form.motivation], ['Sleep Quality', form.sleepQuality],
                    ]},
                    { title: 'Lifestyle & Social', items: [
                      ['Activity', form.activity], ['Social', form.socialLevel],
                      ['Water', form.waterIntake], ['Alone Time', form.aloneTime],
                      ...(form.hobbies ? [['Hobbies', form.hobbies]] : []),
                    ]},
                  ].map(section => (
                    <div key={section.title} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                      <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mb-3">{section.title}</h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {section.items.map(([k, v]) => (
                          <div key={k}>
                            <p className="text-xs text-slate-400 dark:text-slate-500">{k}</p>
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{v || '—'}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-center">
                    <Sparkles className="w-6 h-6 text-emerald-500 mx-auto mb-2" />
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                      Your personalized AI wellness analysis is ready to generate.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Navigation Buttons ── */}
            <div className="flex justify-between mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              {step > 0 ? (
                <Button variant="outline" onClick={prev} className="rounded-full px-6 border-slate-300 dark:border-slate-600">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
              ) : <div />}
              {step < 3 ? (
                <Button onClick={next} className="rounded-full px-8 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button onClick={submit} className="rounded-full px-8 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25">
                  <Sparkles className="w-4 h-4 mr-2" /> Generate Report
                </Button>
              )}
            </div>
          </div>

          {/* ── Sidebar ── */}
          <div className="hidden lg:flex flex-col gap-5">
            {/* quote card */}
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-700/60 shadow-lg">
              <Heart className="w-5 h-5 text-emerald-500 mb-3" />
              <AnimatePresence mode="wait">
                <motion.p
                  key={quoteIdx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-sm italic text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  {QUOTES[quoteIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* step indicator */}
            <div className="p-5 rounded-2xl bg-white/70 dark:bg-slate-800/60 backdrop-blur-md border border-slate-200/60 dark:border-slate-700/60 shadow-lg">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Your Progress</p>
              <div className="space-y-3">
                {STEP_TITLES.map((t, i) => (
                  <div key={t} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                      i < step ? 'bg-emerald-500 text-white' :
                      i === step ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-400' :
                      'bg-slate-100 dark:bg-slate-700 text-slate-400'
                    }`}>
                      {i < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                    </div>
                    <span className={`text-xs font-medium ${i <= step ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'}`}>{t}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* trust */}
            <div className="p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-900/20 border border-emerald-200/60 dark:border-emerald-800/40">
              <Shield className="w-5 h-5 text-emerald-500 mb-2" />
              <p className="text-xs text-emerald-700 dark:text-emerald-300 leading-relaxed">
                Your responses are completely confidential and used only for generating your personalized wellness report.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
