import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  FileText,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Clock,
  Trash2,
  ArrowRight,
  FolderOpen,
  Sparkles,
  Search,
  Filter,
  Loader2,
  X,
  TrendingUp,
  Kanban,
  ArrowUpRight,
} from 'lucide-react';

function buildSmoothPath(points) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0][0]} ${points[0][1]}`;
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const cx = (x0 + x1) / 2;
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

export default function DashboardHome({
  savedProjects,
  totalAnalyzedCount,
  userDisplayName = '',
  searchQuery = '',
  statusFilter = 'all',
  isLoadingProjects = false,
  onSearchChange,
  onStatusFilterChange,
  onNewAnalysis,
  onOpenProject,
  onDeleteProject,
  showAllSaved = false,
  onViewAllSaved,
  onOpenBoard,
}) {
  const displayProjects = showAllSaved ? savedProjects : savedProjects.slice(0, 8);

  const stats = useMemo(() => {
    let confirmedSum = 0;
    let unclearSum = 0;
    let missingSum = 0;
    let deliverablesSum = 0;
    let readyCount = 0;

    for (const p of savedProjects) {
      confirmedSum += p.analysis?.confirmedRequirements?.length || 0;
      unclearSum += p.analysis?.unclearRequirements?.length || 0;
      missingSum += p.analysis?.missingInformation?.length || 0;
      deliverablesSum += p.analysis?.deliverablesChecklist?.length || 0;
      if (p.analysis?.readinessAssessment?.readyToBegin || p.isReady) {
        readyCount += 1;
      }
    }

    const pendingSum = unclearSum + missingSum;
    const totalScope = confirmedSum + pendingSum;
    const clarityPct = totalScope > 0 ? Math.round((confirmedSum / totalScope) * 100) : 0;

    return {
      confirmedSum,
      unclearSum,
      missingSum,
      deliverablesSum,
      pendingSum,
      readyCount,
      clarityPct,
    };
  }, [savedProjects]);

  // Build SVG trend coordinates from recent saved projects (chronological, or illustrative if <2)
  const chartData = useMemo(() => {
    const recent = [...savedProjects].slice(0, 6).reverse();
    const series =
      recent.length >= 2
        ? recent.map((p, idx) => ({
            label:
              (p.analysis?.projectOverview?.projectName || `Brief ${idx + 1}`).slice(0, 10),
            confirmed: p.analysis?.confirmedRequirements?.length || 0,
            unresolved:
              (p.analysis?.unclearRequirements?.length || 0) +
              (p.analysis?.missingInformation?.length || 0),
          }))
        : recent.length === 1
        ? [
            { label: 'Initial', confirmed: 0, unresolved: 0 },
            {
              label: (recent[0].analysis?.projectOverview?.projectName || 'Latest').slice(0, 10),
              confirmed: recent[0].analysis?.confirmedRequirements?.length || 1,
              unresolved:
                (recent[0].analysis?.unclearRequirements?.length || 0) +
                (recent[0].analysis?.missingInformation?.length || 0),
            },
          ]
        : [
            { label: 'Brief 1', confirmed: 2, unresolved: 5 },
            { label: 'Brief 2', confirmed: 4, unresolved: 4 },
            { label: 'Brief 3', confirmed: 6, unresolved: 3 },
            { label: 'Brief 4', confirmed: 8, unresolved: 2 },
          ];

    const maxVal = Math.max(
      4,
      ...series.map((s) => Math.max(s.confirmed, s.unresolved))
    );
    const width = 420;
    const height = 140;
    const padX = 16;
    const padY = 14;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const confirmedPts = series.map((s, i) => [
      padX + (series.length === 1 ? usableW / 2 : (i / (series.length - 1)) * usableW),
      height - padY - (s.confirmed / maxVal) * usableH,
    ]);
    const unresolvedPts = series.map((s, i) => [
      padX + (series.length === 1 ? usableW / 2 : (i / (series.length - 1)) * usableW),
      height - padY - (s.unresolved / maxVal) * usableH,
    ]);

    const confirmedPath = buildSmoothPath(confirmedPts);
    const unresolvedPath = buildSmoothPath(unresolvedPts);

    return {
      series,
      isPlaceholder: recent.length === 0,
      width,
      height,
      confirmedPts,
      unresolvedPts,
      confirmedPath,
      unresolvedPath,
      confirmedArea: `${confirmedPath} L ${confirmedPts[confirmedPts.length - 1][0]} ${height} L ${confirmedPts[0][0]} ${height} Z`,
      unresolvedArea: `${unresolvedPath} L ${unresolvedPts[unresolvedPts.length - 1][0]} ${height} L ${unresolvedPts[0][0]} ${height} Z`,
    };
  }, [savedProjects]);

  const hasActiveFilter = Boolean(searchQuery.trim() || statusFilter !== 'all');

  const kpiCards = [
    {
      label: 'Total Analysed',
      value: totalAnalyzedCount,
      badge: 'AI Runs',
      tone: 'magenta',
      icon: Sparkles,
    },
    {
      label: 'Saved Briefs',
      value: savedProjects.length,
      badge: `${stats.readyCount} Ready`,
      tone: 'emerald',
      icon: FileText,
    },
    {
      label: 'Confirmed Scope',
      value: stats.confirmedSum,
      badge: `${stats.clarityPct}% Clarity`,
      tone: 'cyan',
      icon: CheckCircle2,
    },
    {
      label: 'Unresolved Gaps',
      value: stats.pendingSum,
      badge: stats.pendingSum > 0 ? 'Needs Info' : 'All Clear',
      tone: stats.pendingSum > 0 ? 'rose' : 'emerald',
      icon: AlertTriangle,
    },
  ];

  // Gauge arc calculations
  const gaugeRadius = 56;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeProgress = Math.max(8, stats.clarityPct);
  const gaugeOffset = gaugeCircumference * (1 - gaugeProgress / 100);

  return (
    <div className="space-y-6">
      {/* Top Welcome / Header Row (Dashdark X style) */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {showAllSaved
              ? 'All Saved Project Briefs'
              : userDisplayName
              ? `Welcome back, ${userDisplayName}`
              : 'Welcome back to BriefReady'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#AEB9E1]">
            {showAllSaved
              ? 'Search, filter, open, update, export, or manage your saved SQLite project briefs.'
              : 'Measure requirement clarity, track unresolved client gaps, and ship sign-off ready briefs.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenBoard && (
            <button
              type="button"
              onClick={onOpenBoard}
              className="px-4 py-2.5 rounded-xl border border-[#243773] bg-[#0B1739] hover:border-[#00C2FF]/50 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 transition-colors"
            >
              <Kanban className="h-4 w-4 text-[#00C2FF]" />
              Kanban Board
            </button>
          )}
          <button
            type="button"
            onClick={onNewAnalysis}
            className="gradient-btn px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
          >
            <PlusCircle className="h-4 w-4" />
            Create report
          </button>
        </div>
      </div>

      {/* 4 KPI Stat Cards (Overview mode) */}
      {!showAllSaved && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card, idx) => {
            const Icon = card.icon;
            const pillClass =
              card.tone === 'emerald'
                ? 'bg-[#05C168]/15 text-[#05C168] border-[#05C168]/30'
                : card.tone === 'cyan'
                ? 'bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/30'
                : card.tone === 'rose'
                ? 'bg-[#FF5A65]/15 text-[#FF5A65] border-[#FF5A65]/30'
                : 'bg-[#CB3CFF]/15 text-[#E89EFF] border-[#CB3CFF]/30';

            return (
              <motion.div
                key={card.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                className="dash-card rounded-2xl p-5 hover:border-[#2C3E80] transition-colors"
              >
                <div className="flex items-center justify-between text-xs text-[#AEB9E1]">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <Icon className="h-3.5 w-3.5 text-[#CB3CFF]" />
                    {card.label}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#7E89AC]" />
                </div>
                <div className="mt-3 flex items-baseline gap-2.5">
                  <span className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    {card.value}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${pillClass}`}
                  >
                    {card.badge}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Dashdark X Visual Analytics Row (Overview mode) */}
      {!showAllSaved && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Dual-Curve Area Chart */}
          <div className="lg:col-span-7 dash-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs font-medium text-[#7E89AC]">Scope Clarity Trend</p>
                <div className="mt-1 flex items-center gap-2.5">
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    {stats.clarityPct}% Confirmed
                  </h2>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#05C168]/15 text-[#05C168] border border-[#05C168]/30">
                    {savedProjects.length} Brief{savedProjects.length === 1 ? '' : 's'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-[#AEB9E1]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#CB3CFF]" />
                  Confirmed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#00C2FF]" />
                  Unresolved
                </span>
              </div>
            </div>

            <div className="relative">
              <svg
                viewBox={`0 0 ${chartData.width} ${chartData.height}`}
                className="w-full h-48 overflow-visible"
              >
                <defs>
                  <linearGradient id="dashMagentaArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#CB3CFF" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#CB3CFF" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="dashCyanArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00C2FF" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#00C2FF" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75].map((pct) => (
                  <line
                    key={pct}
                    x1="0"
                    x2={chartData.width}
                    y1={chartData.height * pct}
                    y2={chartData.height * pct}
                    stroke="#172757"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />
                ))}

                <path d={chartData.confirmedArea} fill="url(#dashMagentaArea)" />
                <motion.path
                  d={chartData.confirmedPath}
                  fill="none"
                  stroke="#CB3CFF"
                  strokeWidth="2.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                />

                <path d={chartData.unresolvedArea} fill="url(#dashCyanArea)" />
                <motion.path
                  d={chartData.unresolvedPath}
                  fill="none"
                  stroke="#00C2FF"
                  strokeWidth="2"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.25, delay: 0.1, ease: 'easeOut' }}
                />

                {chartData.confirmedPts.map(([x, y], i) => (
                  <circle
                    key={`c-${i}`}
                    cx={x}
                    cy={y}
                    r="3.5"
                    fill="#081028"
                    stroke="#CB3CFF"
                    strokeWidth="2"
                  />
                ))}
              </svg>

              <div className="mt-2 flex items-center justify-between text-[11px] text-[#7E89AC] px-2">
                {chartData.series.map((s, idx) => (
                  <span key={`${s.label}-${idx}`} className="truncate max-w-[75px]">
                    {s.label}
                  </span>
                ))}
              </div>
              {chartData.isPlaceholder && (
                <p className="mt-2 text-[11px] text-[#7E89AC] italic">
                  Sample curve shown—create project briefs to plot live requirement trends.
                </p>
              )}
            </div>
          </div>

          {/* Right: Breakdown Bars + Radial Readiness Gauge (Screenshot 1 & 4 style) */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
            {/* Breakdown Bar Card */}
            <div className="dash-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs font-medium text-[#7E89AC]">Requirements Breakdown</p>
                  <p className="font-display text-lg font-bold text-white mt-0.5">
                    {stats.confirmedSum + stats.pendingSum} Total Items
                  </p>
                </div>
                <TrendingUp className="h-4 w-4 text-[#00C2FF]" />
              </div>

              <div className="space-y-3 mt-4">
                {[
                  {
                    label: 'Confirmed',
                    count: stats.confirmedSum,
                    color: 'from-[#CB3CFF] to-[#7F25FB]',
                    text: 'text-[#E89EFF]',
                  },
                  {
                    label: 'Deliverables',
                    count: stats.deliverablesSum,
                    color: 'from-[#00C2FF] to-indigo-500',
                    text: 'text-[#00C2FF]',
                  },
                  {
                    label: 'Unclear',
                    count: stats.unclearSum,
                    color: 'from-amber-400 to-orange-500',
                    text: 'text-amber-300',
                  },
                  {
                    label: 'Missing',
                    count: stats.missingSum,
                    color: 'from-[#FF5A65] to-rose-600',
                    text: 'text-[#FF5A65]',
                  },
                ].map((bar) => {
                  const denom = Math.max(
                    1,
                    stats.confirmedSum,
                    stats.deliverablesSum,
                    stats.unclearSum,
                    stats.missingSum
                  );
                  const pct = Math.round((bar.count / denom) * 100);
                  return (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#AEB9E1]">{bar.label}</span>
                        <span className={`font-bold ${bar.text}`}>{bar.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#0A1330] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          className={`h-full rounded-full bg-gradient-to-r ${bar.color}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Radial Gauge Ring Card (Screenshot 4 style) */}
            <div className="dash-card rounded-2xl p-5 flex items-center justify-between gap-4">
              <div className="relative h-32 w-32 shrink-0 flex items-center justify-center">
                <svg className="h-32 w-32 -rotate-90" viewBox="0 0 132 132">
                  <defs>
                    <linearGradient id="gaugeRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#CB3CFF" />
                      <stop offset="50%" stopColor="#7F25FB" />
                      <stop offset="100%" stopColor="#00C2FF" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="66"
                    cy="66"
                    r={gaugeRadius}
                    fill="none"
                    stroke="#13214B"
                    strokeWidth="10"
                  />
                  <motion.circle
                    cx="66"
                    cy="66"
                    r={gaugeRadius}
                    fill="none"
                    stroke="url(#gaugeRingGrad)"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCircumference}
                    initial={{ strokeDashoffset: gaugeCircumference }}
                    animate={{ strokeDashoffset: gaugeOffset }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-display text-2xl font-extrabold text-white">
                    {stats.clarityPct}%
                  </span>
                  <span className="text-[10px] text-[#7E89AC] font-medium">Clarity</span>
                </div>
              </div>

              <div className="flex-1 space-y-2.5 text-xs">
                <p className="font-display text-sm font-bold text-white">Brief Readiness</p>
                <div className="flex items-center justify-between text-[#AEB9E1]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#05C168]" />
                    Ready
                  </span>
                  <span className="font-bold text-white">{stats.readyCount}</span>
                </div>
                <div className="flex items-center justify-between text-[#AEB9E1]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#CB3CFF]" />
                    Pending
                  </span>
                  <span className="font-bold text-white">
                    {Math.max(0, savedProjects.length - stats.readyCount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#AEB9E1]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#00C2FF]" />
                    Deliverables
                  </span>
                  <span className="font-bold text-white">{stats.deliverablesSum}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="dash-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#7E89AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search saved briefs by project name, type, or client request..."
            className="w-full rounded-xl dash-input pl-10 pr-9 py-2.5 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7E89AC] hover:text-white"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Filter className="h-4 w-4 text-[#7E89AC]" />
          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange?.(e.target.value)}
            aria-label="Filter briefs by readiness status"
            className="rounded-xl dash-input px-3.5 py-2.5 text-sm font-medium cursor-pointer"
          >
            <option value="all" className="bg-[#0B1739] text-white">
              All Statuses
            </option>
            <option value="pending" className="bg-[#0B1739] text-white">
              Needs Clarification
            </option>
            <option value="ready" className="bg-[#0B1739] text-white">
              Confirmed &amp; Ready
            </option>
          </select>
        </div>
      </div>

      {/* All Briefs Table / Cards (Dashdark X Users Table inspired - Screenshot 2) */}
      <section className="dash-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#172757] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-base sm:text-lg font-bold text-white">
              {showAllSaved ? `All Saved Briefs (${savedProjects.length})` : 'Recent Project Briefs'}
            </h2>
          </div>
          {!showAllSaved && savedProjects.length > 8 && onViewAllSaved && (
            <button
              type="button"
              onClick={onViewAllSaved}
              className="text-xs sm:text-sm font-semibold text-[#CB3CFF] hover:text-[#E89EFF] inline-flex items-center gap-1"
            >
              View all ({savedProjects.length})
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {isLoadingProjects ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-6 w-6 text-[#CB3CFF] animate-spin" />
            <p className="text-sm font-medium text-[#AEB9E1]">Loading your saved briefs...</p>
          </div>
        ) : displayProjects.length === 0 ? (
          <div className="p-10 text-center">
            <div className="h-12 w-12 rounded-2xl bg-[#CB3CFF]/15 border border-[#CB3CFF]/30 text-[#CB3CFF] flex items-center justify-center mx-auto">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-white">
              {hasActiveFilter ? 'No matching project briefs found' : 'No saved project briefs yet'}
            </h3>
            <p className="mt-1.5 text-sm text-[#AEB9E1] max-w-md mx-auto">
              {hasActiveFilter
                ? 'Try clearing your search query or switching the status filter.'
                : 'Paste your first client project request to generate a structured requirement analysis, client questions, and a professional project brief.'}
            </p>
            {hasActiveFilter ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange?.('');
                  onStatusFilterChange?.('all');
                }}
                className="mt-6 px-5 py-2.5 rounded-xl border border-[#243773] bg-[#0A1330] text-sm font-semibold text-white hover:border-[#CB3CFF]/50"
              >
                Reset Search &amp; Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onNewAnalysis}
                className="mt-6 gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Start First Project Analysis
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#172757] text-[11px] font-bold uppercase tracking-wider text-[#7E89AC] bg-[#0A1330]/60">
                  <th className="py-3.5 px-5">Project</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Scope Triage</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Updated</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#172757]/70 text-sm">
                {displayProjects.map((project, idx) => {
                  const overview = project.analysis?.projectOverview || {};
                  const confirmedCount = project.analysis?.confirmedRequirements?.length || 0;
                  const unclearCount = project.analysis?.unclearRequirements?.length || 0;
                  const missingCount = project.analysis?.missingInformation?.length || 0;
                  const isReady = Boolean(
                    project.analysis?.readinessAssessment?.readyToBegin || project.isReady
                  );
                  const dateLabel = new Date(
                    project.updatedAt || project.createdAt
                  ).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <motion.tr
                      key={project.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(idx * 0.03, 0.25) }}
                      className="hover:bg-[#101E47]/55 transition-colors group"
                    >
                      <td className="py-3.5 px-5 max-w-[260px]">
                        <button
                          type="button"
                          onClick={() => onOpenProject(project)}
                          className="text-left group/name"
                        >
                          <p className="font-bold text-white group-hover/name:text-[#E89EFF] transition-colors truncate">
                            {overview.projectName && overview.projectName !== 'To be confirmed'
                              ? overview.projectName
                              : 'Untitled Project'}
                          </p>
                          <p className="text-xs text-[#7E89AC] truncate mt-0.5">
                            {overview.mainObjective && overview.mainObjective !== 'To be confirmed'
                              ? overview.mainObjective
                              : project.analysis?.originalRequest}
                          </p>
                        </button>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#0A1330] border border-[#1F3168] text-xs font-semibold text-[#00C2FF]">
                          {overview.projectType || 'Project Brief'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span className="inline-flex items-center gap-1 text-[#05C168]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {confirmedCount}
                          </span>
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {unclearCount}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#FF5A65]">
                            <HelpCircle className="h-3.5 w-3.5" />
                            {missingCount}
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isReady ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-[#05C168]/15 text-[#05C168] border border-[#05C168]/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#05C168]" />
                            Ready
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                            Clarification
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#AEB9E1]">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#7E89AC]" />
                          {dateLabel}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenProject(project)}
                            className="px-3 py-1.5 rounded-lg bg-[#0A1330] border border-[#243773] hover:border-[#CB3CFF] text-xs font-semibold text-white inline-flex items-center gap-1 transition-colors"
                          >
                            Open
                            <ArrowRight className="h-3.5 w-3.5 text-[#CB3CFF]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(project)}
                            className="p-1.5 rounded-lg text-[#7E89AC] hover:text-[#FF5A65] hover:bg-[#FF5A65]/10 transition-colors"
                            title="Delete project"
                            aria-label="Delete project"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
