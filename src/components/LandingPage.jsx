import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ListChecks,
  MessageSquareMore,
  FileText,
  BrainCircuit,
  SearchCode,
  ShieldCheck,
  Download,
  Layers,
  Clock,
  Users,
  BarChart3,
  Kanban,
} from 'lucide-react';
import Navbar, { BriefReadyLogo } from './Navbar.jsx';

const FEATURES = [
  {
    icon: BrainCircuit,
    title: 'AI Requirement Analysis',
    description:
      'Breaks down messy client emails, chats, and voice notes into structured scope items without guessing or inventing facts.',
    accent: 'from-[#CB3CFF] to-[#7F25FB]',
    badge: 'Gemini AI Engine',
  },
  {
    icon: Layers,
    title: 'Confirmed, Unclear & Missing Triage',
    description:
      'Separates explicitly confirmed facts from ambiguous hints and missing project parameters with supporting client quotes.',
    accent: 'from-[#7F25FB] to-[#00C2FF]',
    badge: '3-Way Triage',
  },
  {
    icon: SearchCode,
    title: 'Vague Requirement Detection',
    description:
      'Flags subjective words like "modern", "simple", "ASAP", "user-friendly", and "high-quality" before they cause scope creep.',
    accent: 'from-amber-400 to-orange-500',
    badge: 'Risk Guard',
  },
  {
    icon: ListChecks,
    title: 'Automated Deliverables Checklist',
    description:
      'Builds an interactive deliverables checklist strictly from confirmed requirements so nothing speculative slips into scope.',
    accent: 'from-[#05C168] to-teal-400',
    badge: 'Scope Verified',
  },
  {
    icon: Kanban,
    title: 'Board & Analytics Workspace',
    description:
      'Track every brief across Kanban stages and live readiness analytics inside a sleek dark command dashboard.',
    accent: 'from-[#00C2FF] to-indigo-500',
    badge: 'Workspace UI',
  },
  {
    icon: FileText,
    title: 'Client-Ready Brief & Exports',
    description:
      'Compiles an executive-ready brief with objectives, scope, constraints, timeline, and instant PDF, TXT, or Print export.',
    accent: 'from-[#CB3CFF] to-pink-500',
    badge: 'Export Ready',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: "Paste your client's project request.",
    description:
      'Drop in any raw message, email thread, or RFP notes without needing to clean or format them first.',
  },
  {
    step: '02',
    title: 'AI analyses the complete request.',
    description:
      'Gemini evaluates every sentence against strict business-analysis rules, quoting original phrases.',
  },
  {
    step: '03',
    title: 'Review confirmed, unclear, and missing details.',
    description:
      'Inspect vague terms, missing budget or timeline constraints, and unresolved scope decisions at a glance.',
  },
  {
    step: '04',
    title: 'Generate a professional project brief.',
    description:
      'Get a structured brief, confirmed deliverables checklist, and prioritised client clarification questions.',
  },
  {
    step: '05',
    title: 'Track, clarify, and export your brief.',
    description:
      'Monitor progress in your dark dashboard & Kanban board, update with client answers, and export PDF or TXT.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
};

export default function LandingPage({
  onGenerateBrief,
  onExploreWorkspace,
  onReplayIntro,
  isAuthenticated = false,
  userDisplayName = '',
  onLoginClick,
  onSignUpClick,
  onLogoutClick,
}) {
  return (
    <div className="min-h-screen bg-[#081028] text-slate-100 flex flex-col overflow-x-hidden">
      <Navbar
        onGetStarted={onExploreWorkspace}
        isAuthenticated={isAuthenticated}
        userDisplayName={userDisplayName}
        onLoginClick={onLoginClick}
        onSignUpClick={onSignUpClick}
        onLogoutClick={onLogoutClick}
      />

      {/* HERO SECTION */}
      <section id="home" className="relative pt-14 pb-20 sm:pt-20 sm:pb-28 bg-grid-dark">
        {/* Ambient Dashdark X radial glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/4 w-[520px] h-[420px] rounded-full bg-[#CB3CFF]/20 blur-[130px] animate-pulse-slow"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 right-1/4 w-[480px] h-[380px] rounded-full bg-[#00C2FF]/15 blur-[130px]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0B1739] border border-[#243773] text-[#AEB9E1] text-xs font-semibold mb-6 shadow-soft">
              <Sparkles className="h-3.5 w-3.5 text-[#CB3CFF]" />
              Built for Freelancers, Agencies &amp; Product Teams
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
              Turn Unclear Ideas Into{' '}
              <span className="gradient-text">Clear Project Briefs.</span>
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#AEB9E1] leading-relaxed max-w-2xl mx-auto">
              Transform client requests into structured project plans using AI. Identify missing
              requirements, clarify expectations, and track every brief in one sleek command center.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onGenerateBrief}
                className="w-full sm:w-auto gradient-btn px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 group"
              >
                Generate Project Brief
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <a
                href="#features"
                className="w-full sm:w-auto px-7 py-3.5 rounded-xl text-sm sm:text-base font-semibold bg-[#0B1739] border border-[#243773] text-white hover:border-[#00C2FF]/60 hover:bg-[#101E47] transition-all inline-flex items-center justify-center gap-2"
              >
                Explore Features
              </a>
            </div>
          </motion.div>

          {/* Dashdark X Workspace Preview Frame */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="mt-14 sm:mt-16 max-w-6xl mx-auto"
          >
            <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-[#CB3CFF]/50 via-[#1F3168] to-[#00C2FF]/45 shadow-glow">
              <div className="bg-[#081028] rounded-3xl overflow-hidden">
                {/* Mock Window Header */}
                <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-[#060B1D] border-b border-[#172757]">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF5A65]/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#05C168]/80" />
                    <span className="ml-3 text-xs font-medium text-[#7E89AC]">
                      BriefReady Workspace — Dark Command UI
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#CB3CFF]/15 text-[#E89EFF] border border-[#CB3CFF]/30">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#CB3CFF]" />
                    Zero-Assumption AI Rules
                  </div>
                </div>

                {/* Mock Dashdark X Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Mini Sidebar Preview */}
                  <div className="hidden lg:flex lg:col-span-3 flex-col justify-between p-5 bg-[#060B1D]/70 border-r border-[#172757]">
                    <div className="space-y-4">
                      <div className="rounded-xl bg-[#0A1330] border border-[#1B2C5E] px-3 py-2 text-xs text-[#7E89AC]">
                        Search briefs...
                      </div>
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#CB3CFF]/15 border-l-2 border-[#CB3CFF] text-white font-semibold">
                          <BarChart3 className="h-3.5 w-3.5 text-[#CB3CFF]" />
                          Dashboard
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#AEB9E1]">
                          <FileText className="h-3.5 w-3.5 text-[#7E89AC]" />
                          Reports &amp; Briefs
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-[#AEB9E1]">
                          <Kanban className="h-3.5 w-3.5 text-[#7E89AC]" />
                          Board View
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl bg-[#0B1739] border border-[#1B2C5E] p-3 text-left">
                      <p className="text-[11px] font-semibold text-[#05C168]">● Live SQLite Auth</p>
                      <p className="text-[11px] text-[#7E89AC] mt-0.5">Gemini 3.5 Flash Ready</p>
                    </div>
                  </div>

                  {/* Main Preview Canvas */}
                  <div className="lg:col-span-9 p-5 sm:p-6 space-y-5 text-left">
                    {/* 4 Mini KPI Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: 'Confirmed Scope', value: '3 Items', badge: '+100%', tone: 'emerald' },
                        { label: 'Unclear Terms', value: '3 Flags', badge: 'Review', tone: 'amber' },
                        { label: 'Missing Gaps', value: '6 TBC', badge: 'Pending', tone: 'rose' },
                        { label: 'Brief Readiness', value: '68%', badge: 'Active', tone: 'cyan' },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="rounded-xl bg-[#0B1739] border border-[#1B2C5E] p-3.5"
                        >
                          <p className="text-[11px] text-[#7E89AC] font-medium">{kpi.label}</p>
                          <div className="mt-1.5 flex items-baseline justify-between gap-2">
                            <span className="font-display text-lg font-bold text-white">
                              {kpi.value}
                            </span>
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                kpi.tone === 'emerald'
                                  ? 'bg-[#05C168]/15 text-[#05C168]'
                                  : kpi.tone === 'amber'
                                  ? 'bg-amber-500/15 text-amber-300'
                                  : kpi.tone === 'rose'
                                  ? 'bg-[#FF5A65]/15 text-[#FF5A65]'
                                  : 'bg-[#00C2FF]/15 text-[#00C2FF]'
                              }`}
                            >
                              {kpi.badge}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Split Raw Request + Animated Chart & Questions */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-6 rounded-2xl bg-[#0B1739] border border-[#1B2C5E] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#AEB9E1]">
                            Raw Client Message
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#172757] text-[#AEB9E1]">
                            Input
                          </span>
                        </div>
                        <div className="rounded-xl bg-[#0A1330] border border-[#1B2C5E] p-3.5 text-xs text-[#AEB9E1] leading-relaxed">
                          &ldquo;Hi, we need a{' '}
                          <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-semibold">
                            modern
                          </span>{' '}
                          website for our dental clinic with an{' '}
                          <span className="bg-[#05C168]/20 text-[#05C168] px-1.5 py-0.5 rounded font-semibold">
                            online booking form
                          </span>{' '}
                          and{' '}
                          <span className="bg-[#05C168]/20 text-[#05C168] px-1.5 py-0.5 rounded font-semibold">
                            doctor profiles
                          </span>
                          . Launch{' '}
                          <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-semibold">
                            ASAP
                          </span>
                          .&rdquo;
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#7E89AC]">
                          <span className="inline-flex items-center gap-1.5 text-amber-300">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Vague terms flagged automatically
                          </span>
                          <span className="text-[#00C2FF] font-semibold">Quoted verbatim</span>
                        </div>
                      </div>

                      <div className="md:col-span-6 rounded-2xl bg-[#0B1739] border border-[#1B2C5E] p-4 flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-[#CB3CFF]">
                            Scope Clarity Curve
                          </span>
                          <div className="flex items-center gap-3 text-[10px] text-[#AEB9E1]">
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-[#CB3CFF]" /> Confirmed
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 rounded-full bg-[#00C2FF]" /> Clarified
                            </span>
                          </div>
                        </div>

                        {/* Animated dual curve preview */}
                        <svg viewBox="0 0 320 110" className="w-full h-28 overflow-visible">
                          <defs>
                            <linearGradient id="heroPurpleGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#CB3CFF" stopOpacity="0.35" />
                              <stop offset="100%" stopColor="#CB3CFF" stopOpacity="0" />
                            </linearGradient>
                            <linearGradient id="heroCyanGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#00C2FF" stopOpacity="0.28" />
                              <stop offset="100%" stopColor="#00C2FF" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M0 95 C50 88, 90 50, 140 58 C190 66, 235 28, 320 18 L320 110 L0 110 Z"
                            fill="url(#heroPurpleGrad)"
                          />
                          <motion.path
                            d="M0 95 C50 88, 90 50, 140 58 C190 66, 235 28, 320 18"
                            fill="none"
                            stroke="#CB3CFF"
                            strokeWidth="2.5"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.4, ease: 'easeOut' }}
                          />
                          <path
                            d="M0 100 C60 68, 100 84, 155 46 C210 15, 260 64, 320 42 L320 110 L0 110 Z"
                            fill="url(#heroCyanGrad)"
                          />
                          <motion.path
                            d="M0 100 C60 68, 100 84, 155 46 C210 15, 260 64, 320 42"
                            fill="none"
                            stroke="#00C2FF"
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1.6, delay: 0.2, ease: 'easeOut' }}
                          />
                        </svg>

                        <div className="mt-2 pt-2 border-t border-[#172757] flex items-center justify-between text-[11px]">
                          <span className="text-[#AEB9E1]">2 High-priority client questions</span>
                          <span className="text-[#05C168] font-semibold">Ready to export ↗</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 sm:py-24 bg-[#060B1D] border-t border-[#172757]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#CB3CFF]">
              Powerful Capabilities
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-white">
              Everything you need to scope projects with confidence
            </h2>
            <p className="mt-4 text-[#AEB9E1] text-base sm:text-lg">
              BriefReady analyses client requests with strict boundaries—keeping verified facts
              separate from open questions.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  variants={itemVariants}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className="group dash-card rounded-2xl p-6 hover:border-[#CB3CFF]/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`h-11 w-11 rounded-xl bg-gradient-to-br ${feature.accent} flex items-center justify-center text-white shadow-glow-sm`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#0A1330] border border-[#1B2C5E] text-[#AEB9E1]">
                      {feature.badge}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white group-hover:text-[#E89EFF] transition-colors">
                    {feature.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#AEB9E1] leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 sm:py-24 bg-[#081028] border-t border-[#172757]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#00C2FF]">
              Simple 5-Step Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-white">
              From vague message to sign-off ready brief
            </h2>
            <p className="mt-4 text-[#AEB9E1] text-base sm:text-lg">
              Stop spending hours chasing missing details. Let AI structure your discovery workflow
              in seconds.
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="mt-14 grid grid-cols-1 md:grid-cols-5 gap-5"
          >
            {WORKFLOW_STEPS.map((item) => (
              <motion.div
                key={item.step}
                variants={itemVariants}
                whileHover={{ y: -4 }}
                className="relative dash-card rounded-2xl p-6 flex flex-col justify-between hover:border-[#00C2FF]/50 transition-colors"
              >
                <div>
                  <span className="inline-flex items-center justify-center h-9 w-9 rounded-xl bg-gradient-to-br from-[#CB3CFF] to-[#7F25FB] text-white font-display font-bold text-sm shadow-glow-sm">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-display text-base font-bold text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#AEB9E1] leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-20 sm:py-24 bg-[#060B1D] border-t border-[#172757]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#CB3CFF]">
                About BriefReady
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Built to prevent costly misunderstandings before work begins
              </h2>
              <p className="mt-4 text-[#AEB9E1] text-base leading-relaxed">
                Most project delays happen at the very start—when clients send short, ambiguous
                requests and teams fill in the gaps with silent assumptions. BriefReady acts as an
                objective analyst that separates facts from guesswork.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="dash-card rounded-xl p-4">
                  <Users className="h-5 w-5 text-[#CB3CFF] mb-2" />
                  <p className="font-bold text-white text-sm">Freelancers &amp; Agencies</p>
                  <p className="text-xs text-[#7E89AC] mt-1">Clear client alignment</p>
                </div>
                <div className="dash-card rounded-xl p-4">
                  <Clock className="h-5 w-5 text-[#00C2FF] mb-2" />
                  <p className="font-bold text-white text-sm">Faster Discovery</p>
                  <p className="text-xs text-[#7E89AC] mt-1">Seconds instead of hours</p>
                </div>
                <div className="dash-card rounded-xl p-4">
                  <Download className="h-5 w-5 text-[#05C168] mb-2" />
                  <p className="font-bold text-white text-sm">Instant Exports</p>
                  <p className="text-xs text-[#7E89AC] mt-1">PDF, TXT, Print &amp; Copy</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl bg-gradient-to-br from-[#0B1739] via-[#131F4D] to-[#1D1548] border border-[#2C3E80] text-white p-8 sm:p-10 shadow-glow relative overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#CB3CFF]/25 blur-3xl"
                />
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CB3CFF]/15 border border-[#CB3CFF]/30 text-[#E89EFF] text-xs font-semibold">
                  <Sparkles className="h-3.5 w-3.5" />
                  Start Analyzing Today
                </span>
                <h3 className="mt-4 font-display text-2xl sm:text-3xl font-bold leading-snug">
                  Ready to turn your next client request into a clear brief?
                </h3>
                <p className="mt-3 text-[#AEB9E1] text-sm sm:text-base leading-relaxed">
                  Open the BriefReady dark workspace, paste any project inquiry, and get an
                  actionable report powered by Google Gemini.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={onGenerateBrief}
                    className="gradient-btn px-6 py-3 rounded-xl font-semibold text-sm inline-flex items-center gap-2"
                  >
                    Generate Project Brief
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onExploreWorkspace}
                    className="px-6 py-3 rounded-xl border border-[#2C3E80] bg-[#081028]/70 text-white font-semibold text-sm hover:border-[#00C2FF]/60 transition-colors"
                  >
                    Open Dashboard
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#060B1D] border-t border-[#172757] py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <BriefReadyLogo />
          <p className="text-xs sm:text-sm text-[#7E89AC] text-center">
            BriefReady – AI Project Brief Generator. Built for accurate project scoping.
          </p>
          <div className="flex items-center gap-5 text-xs font-medium text-[#AEB9E1]">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              How It Works
            </a>
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="hover:text-white transition-colors"
              >
                Replay Intro
              </button>
            )}
            <button
              type="button"
              onClick={onExploreWorkspace}
              className="text-[#CB3CFF] hover:text-[#E89EFF] font-semibold"
            >
              Launch App
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
