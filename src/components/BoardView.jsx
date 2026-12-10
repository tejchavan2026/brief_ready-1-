import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  ListChecks,
  Clock,
  Trash2,
} from 'lucide-react';

export default function BoardView({
  savedProjects = [],
  searchQuery = '',
  onSearchChange,
  onNewAnalysis,
  onOpenProject,
  onDeleteProject,
}) {
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'name'

  const columns = useMemo(() => {
    const sorted = [...savedProjects].sort((a, b) => {
      if (sortBy === 'name') {
        const na = (a.analysis?.projectOverview?.projectName || '').toLowerCase();
        const nb = (b.analysis?.projectOverview?.projectName || '').toLowerCase();
        return na.localeCompare(nb);
      }
      return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
    });

    const todo = [];
    const inProgress = [];
    const completed = [];

    for (const p of sorted) {
      const ready = Boolean(p.analysis?.readinessAssessment?.readyToBegin || p.isReady);
      const checklist = p.analysis?.deliverablesChecklist || [];
      const doneCount = checklist.filter((d) => d.completed).length;

      if (ready) {
        completed.push(p);
      } else if (doneCount > 0 || (p.analysis?.confirmedRequirements?.length || 0) >= 3) {
        inProgress.push(p);
      } else {
        todo.push(p);
      }
    }

    return [
      {
        id: 'todo',
        title: 'Needs Clarification',
        items: todo,
        accent: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        tagDot: 'bg-amber-400',
      },
      {
        id: 'in-progress',
        title: 'In Review',
        items: inProgress,
        accent: 'bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/30',
        tagDot: 'bg-[#00C2FF]',
      },
      {
        id: 'completed',
        title: 'Confirmed & Ready',
        items: completed,
        accent: 'bg-[#05C168]/15 text-[#05C168] border-[#05C168]/30',
        tagDot: 'bg-[#05C168]',
      },
    ];
  }, [savedProjects, sortBy]);

  return (
    <div className="space-y-6">
      {/* Board Header Bar (Dashdark X Kanban style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <h1 className="font-display text-2xl font-extrabold text-white">Kanban</h1>
          <div className="relative flex-1 max-w-xs">
            <Search className="h-4 w-4 text-[#7E89AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search briefs..."
              className="w-full rounded-xl dash-input pl-10 pr-3.5 py-2 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort board cards"
            className="rounded-xl px-3.5 py-2 text-xs font-semibold gradient-btn cursor-pointer outline-none"
          >
            <option value="recent" className="bg-[#0B1739] text-white">
              Sort by: Recent
            </option>
            <option value="name" className="bg-[#0B1739] text-white">
              Sort by: Name
            </option>
          </select>
        </div>
      </div>

      {/* 3 Kanban Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {columns.map((col, colIdx) => (
          <div key={col.id} className="space-y-3">
            {/* Column Header */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${col.tagDot}`} />
                <h2 className="text-sm font-bold text-white">{col.title}</h2>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#0B1739] border border-[#1B2C5E] text-[#AEB9E1]">
                  {col.items.length}
                </span>
              </div>
            </div>

            {/* + Quick Add Card */}
            <button
              type="button"
              onClick={onNewAnalysis}
              className="w-full rounded-xl border border-[#1B2C5E] bg-[#0B1739]/60 hover:bg-[#0B1739] hover:border-[#CB3CFF]/50 py-2.5 flex items-center justify-center text-[#AEB9E1] hover:text-white transition-all"
              title="Start new project analysis"
            >
              <Plus className="h-4 w-4" />
            </button>

            {/* Column Cards */}
            {col.items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#1B2C5E] bg-[#0B1739]/30 p-6 text-center text-xs text-[#7E89AC]">
                No briefs in {col.title.toLowerCase()} yet.
              </div>
            ) : (
              <div className="space-y-3">
                {col.items.map((project, idx) => {
                  const overview = project.analysis?.projectOverview || {};
                  const confirmed = project.analysis?.confirmedRequirements?.length || 0;
                  const unclear = project.analysis?.unclearRequirements?.length || 0;
                  const missing = project.analysis?.missingInformation?.length || 0;
                  const checklist = project.analysis?.deliverablesChecklist || [];
                  const doneCount = checklist.filter((d) => d.completed).length;

                  return (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx * 0.05 + colIdx * 0.04, 0.3) }}
                      whileHover={{ y: -3 }}
                      className="dash-card rounded-2xl p-4 hover:border-[#CB3CFF]/50 transition-colors group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#0A1330] border border-[#1F3168] text-[#00C2FF]">
                          {overview.projectType || 'Project Brief'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(project)}
                          className="p-1 rounded-lg text-[#7E89AC] hover:text-[#FF5A65] hover:bg-[#FF5A65]/10 opacity-0 group-hover:opacity-100 transition-all"
                          aria-label="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <h3 className="mt-3 font-display text-sm font-bold text-white line-clamp-1">
                        {overview.projectName && overview.projectName !== 'To be confirmed'
                          ? overview.projectName
                          : 'Untitled Project Brief'}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#AEB9E1] line-clamp-2 leading-relaxed">
                        {overview.mainObjective && overview.mainObjective !== 'To be confirmed'
                          ? overview.mainObjective
                          : project.analysis?.originalRequest}
                      </p>

                      {/* Mini Checklist Progress */}
                      {checklist.length > 0 && (
                        <div className="mt-3 space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-[#7E89AC]">
                            <span className="inline-flex items-center gap-1">
                              <ListChecks className="h-3 w-3 text-[#CB3CFF]" />
                              Deliverables
                            </span>
                            <span className="font-semibold text-[#AEB9E1]">
                              {doneCount}/{checklist.length}
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#0A1330] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#CB3CFF] to-[#00C2FF] transition-all duration-500"
                              style={{
                                width: `${Math.round((doneCount / checklist.length) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Scope Counts & Open Link */}
                      <div className="mt-4 pt-3 border-t border-[#172757] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[11px] font-semibold">
                          <span className="inline-flex items-center gap-1 text-[#05C168]">
                            <CheckCircle2 className="h-3 w-3" />
                            {confirmed}
                          </span>
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <AlertTriangle className="h-3 w-3" />
                            {unclear}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[#FF5A65]">
                            <HelpCircle className="h-3 w-3" />
                            {missing}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenProject(project)}
                          className="text-xs font-semibold text-[#CB3CFF] hover:text-[#E89EFF] inline-flex items-center gap-1"
                        >
                          Open <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center gap-1 text-[10px] text-[#7E89AC]">
                        <Clock className="h-3 w-3" />
                        {new Date(project.updatedAt || project.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
