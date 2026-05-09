import React from "react";
import {
  Heart,
  Mail,
  Phone,
  ShieldCheck,
  Brain,
  Activity,
} from "lucide-react";

export const Footer = () => {
  return (
    <footer className="relative overflow-hidden border-t border-slate-200/60 dark:border-slate-800 bg-gradient-to-br from-white via-blue-50/30 to-purple-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      
      {/* Glow Effects */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-blue-400/10 blur-3xl rounded-full" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-purple-400/10 blur-3xl rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 shadow-lg">
                <Heart className="w-5 h-5 text-white" />
              </div>

              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                  MindSpace
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  AI-Guided Mental Wellness Journey
                </p>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-400">
              MindSpace helps users understand emotional patterns, track mental
              wellness, and follow a personalized AI-powered recovery journey
              through emotional insights, journaling, wellness activities, and
              intelligent progress reporting.
            </p>

            {/* Trust Tags */}
            <div className="flex flex-wrap gap-3 mt-6">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                <ShieldCheck className="w-4 h-4 text-green-500" />
                Secure & Confidential
              </div>

              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                <Brain className="w-4 h-4 text-blue-500" />
                AI Emotional Insights
              </div>

              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/70 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-sm text-slate-600 dark:text-slate-300">
                <Activity className="w-4 h-4 text-purple-500" />
                Progress Tracking
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-100 mb-5">
              Quick Access
            </h3>

            <ul className="space-y-3 text-sm">
              {[
                ["Assessment", "/assessment"],
                ["Recovery Journey", "/recovery-path"],
                ["Progress Reports", "/progress-report"],
                ["Anonymous Chat", "/chat"],
                ["Find Specialists", "/specialists"],
              ].map(([label, link]) => (
                <li key={label}>
                  <a
                    href={link}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-500 transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-900 dark:text-slate-100 mb-5">
              Contact
            </h3>

            <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-500" />
                support@mindspace.ai
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-purple-500" />
                +91 98765 43210
              </div>
            </div>

            {/* Disclaimer */}
            <div className="mt-6 p-4 rounded-2xl bg-white/60 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs leading-6 text-slate-500 dark:text-slate-400">
                This platform provides AI-guided emotional wellness support and
                is not a substitute for professional medical diagnosis or
                emergency psychiatric care.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <p className="text-sm text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} MindSpace • AI Wellness Platform
          </p>

          <div className="flex items-center gap-6 text-sm">
            <a
              href="/privacy"
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 transition-colors"
            >
              Privacy
            </a>

            <a
              href="/terms"
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 transition-colors"
            >
              Terms
            </a>

            <a
              href="/support"
              className="text-slate-500 dark:text-slate-400 hover:text-blue-500 transition-colors"
            >
              Support
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};