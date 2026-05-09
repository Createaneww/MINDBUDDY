import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { X, Mail, Lock, User, Eye, EyeOff, Heart, Loader2, Sparkles } from 'lucide-react';

const overlay = { hidden: { opacity: 0 }, visible: { opacity: 1 }, exit: { opacity: 0 } };
const modal = { hidden: { opacity: 0, scale: 0.92, y: 20 }, visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 25 } }, exit: { opacity: 0, scale: 0.92, y: 20 } };

export default function AuthModal({ isOpen, onClose }) {
  const { login, register } = useAuth();
  const [tab, setTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setErrors(p => { const n = { ...p }; delete n[k]; return n; }); };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (tab === 'signup') {
      if (!form.name.trim()) e.name = 'Name is required';
      if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await register(form.name, form.email, form.password);
        toast.success('Account created successfully!');
      }
      onClose();
      setForm({ name: '', email: '', password: '', confirm: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (t) => { setTab(t); setErrors({}); setForm({ name: '', email: '', password: '', confirm: '' }); };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div variants={overlay} initial="hidden" animate="visible" exit="exit"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div variants={modal} initial="hidden" animate="visible" exit="exit"
            className="relative w-full max-w-md rounded-3xl bg-white/90 dark:bg-slate-800/90 backdrop-blur-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-2xl overflow-hidden">

            {/* Top accent */}
            <div className="h-1.5 bg-gradient-to-r from-emerald-400 via-teal-500 to-blue-500" />

            {/* Close */}
            <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition z-10">
              <X className="w-4 h-4 text-slate-500" />
            </button>

            <div className="p-6 sm:p-8">
              {/* Brand */}
              <div className="text-center mb-6">
                <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                  <Heart className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white" style={{ fontFamily: 'Playfair Display, serif' }}>
                  {tab === 'login' ? 'Welcome Back' : 'Begin Your Journey'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {tab === 'login' ? 'Sign in to continue your wellness journey' : 'Create your account to get started'}
                </p>
              </div>

              {/* Tabs */}
              <div className="flex bg-slate-100 dark:bg-slate-700/50 rounded-2xl p-1 mb-6">
                {['login', 'signup'].map(t => (
                  <button key={t} onClick={() => switchTab(t)}
                    className={`flex-1 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 ${tab === t ? 'bg-white dark:bg-slate-600 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}>
                    {t === 'login' ? 'Login' : 'Sign Up'}
                  </button>
                ))}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="wait">
                  {tab === 'signup' && (
                    <motion.div key="name" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <div className="space-y-1.5 mb-4">
                        <Label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Full Name</Label>
                        <Input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Enter your name" className="rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 h-11" />
                        {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</Label>
                  <Input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" className="rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 h-11" />
                  {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Password</Label>
                  <div className="relative">
                    <Input type={showPw ? 'text' : 'password'} value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" className="rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 h-11 pr-10" />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs text-red-500">{errors.password}</p>}
                </div>

                <AnimatePresence mode="wait">
                  {tab === 'signup' && (
                    <motion.div key="confirm" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Confirm Password</Label>
                        <Input type="password" value={form.confirm} onChange={e => set('confirm', e.target.value)} placeholder="••••••••" className="rounded-xl border-slate-200 dark:border-slate-600 bg-slate-50/50 dark:bg-slate-700/50 h-11" />
                        {errors.confirm && <p className="text-xs text-red-500">{errors.confirm}</p>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button type="submit" disabled={loading}
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/25 font-medium text-sm">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  {loading ? 'Please wait...' : tab === 'login' ? 'Sign In' : 'Create Account'}
                </Button>
              </form>

              {/* Switch prompt */}
              <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-5">
                {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button onClick={() => switchTab(tab === 'login' ? 'signup' : 'login')} className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline">
                  {tab === 'login' ? 'Sign Up' : 'Login'}
                </button>
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
