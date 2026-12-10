import React, { useState, useRef } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ListChecks,
  MessageSquareMore,
  FileText,
  Copy,
  Download,
  Printer,
  Edit3,
  Save,
  Trash2,
  RefreshCw,
  PlusCircle,
  Sparkles,
  Quote,
  ShieldAlert,
  Check,
  X,
  Plus,
} from 'lucide-react';
import UpdateAnalysisModal from './UpdateAnalysisModal.jsx';
import {
  copyToClipboard,
  downloadBriefAsPdf,
  downloadBriefAsTxt,
  formatClientQuestionsText,
  formatFinalBriefText,
} from '../utils/exportBrief.js';

const BRIEF_SECTIONS = [
  { key: 'projectOverview', label: 'Project Overview' },
  { key: 'projectObjectives', label: 'Project Objectives' },
  { key: 'confirmedScope', label: 'Confirmed Scope' },
  { key: 'deliverables', label: 'Deliverables' },
  { key: 'constraints', label: 'Constraints' },
  { key: 'timeline', label: 'Timeline' },
  { key: 'responsibilities', label: 'Responsibilities' },
  { key: 'pendingDecisions', label: 'Pending Decisions' },
];

const PRIORITY_STYLES = {
  High: 'bg-[#FF5A65]/15 text-[#FF5A65] border-[#FF5A65]/35',
  Medium: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  Low: 'bg-[#00C2FF]/15 text-[#00C2FF] border-[#00C2FF]/35',
};

export default function AnalysisReport({
  project,
  isSaved,
  isUpdating,
  onSaveProject,
  onDeleteProject,
  onUpdateProjectAnalysis,
  onRegenerateAnalysis,
  onEditBriefFields,
  onToggleDeliverable,
  onAddDeliverableItem,
  onGenerateUpdatedChecklist,
  onNotify,
}) {
  const { analysis } = project;
  const overview = analysis.projectOverview || {};
  const brief = analysis.finalProjectBrief || {};
  const checklist = analysis.deliverablesChecklist || [];
  const questions = analysis.clientQuestions || [];
  const confirmed = analysis.confirmedRequirements || [];
  const unclear = analysis.unclearRequirements || [];
  const vagueTerms = analysis.vagueTerms || [];
  const missing = analysis.missingInformation || [];

  const [isEditingBrief, setIsEditingBrief] = useState(false);
  const [draftBrief, setDraftBrief] = useState(brief);
  const [draftOverview, setDraftOverview] = useState(overview);
  const [updateModal, setUpdateModal] = useState({ open: false, topic: '', type: '' });
  const [newChecklistText, setNewChecklistText] = useState('');
  const [showAddChecklist, setShowAddChecklist] = useState(false);

  const briefSectionRef = useRef(null);
  const checklistSectionRef = useRef(null);

  const startEditBrief = () => {
    setDraftBrief({ ...brief });
    setDraftOverview({ ...overview });
    setIsEditingBrief(true);
    briefSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSaveBriefEdits = () => {
    onEditBriefFields(draftOverview, draftBrief);
    setIsEditingBrief(false);
    onNotify('success', 'Project brief edits applied.');
  };

  const handleCopyBrief = async () => {
    try {
      await copyToClipboard(formatFinalBriefText(project));
      onNotify('success', 'Final Project Brief copied to clipboard.');
    } catch {
      onNotify('error', 'Failed to copy project brief.');
    }
  };

  const handleCopyQuestions = async () => {
    try {
      await copyToClipboard(formatClientQuestionsText(analysis));
      onNotify('success', 'Client questions copied to clipboard.');
    } catch {
      onNotify('error', 'Failed to copy client questions.');
    }
  };

  const handleDownloadPdf = () => {
    try {
      downloadBriefAsPdf(project);
      onNotify('success', 'Project Brief PDF downloaded.');
    } catch {
      onNotify('error', 'Failed to generate PDF.');
    }
  };

  const handleDownloadTxt = () => {
    try {
      downloadBriefAsTxt(project);
      onNotify('success', 'Project Brief TXT downloaded.');
    } catch {
      onNotify('error', 'Failed to download TXT file.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAddManualDeliverable = (e) => {
    e.preventDefault();
    const trimmed = newChecklistText.trim();
    if (!trimmed) return;
    onAddDeliverableItem(trimmed);
    setNewChecklistText('');
    setShowAddChecklist(false);
  };

  const handleGenerateChecklistClick = () => {
    onGenerateUpdatedChecklist();
    checklistSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const completedDeliverables = checklist.filter((d) => d.completed).length;

  return (
    <div className="space-y-6 print-container">
      {/* Top Action & Export Toolbar */}
      <div className="dash-card rounded-2xl p-4 sm:p-5 no-print">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#00C2FF]/15 text-[#00C2FF] border border-[#00C2FF]/30">
                {overview.projectType || 'To be confirmed'}
              </span>
              {isSaved ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#05C168] bg-[#05C168]/15 px-2.5 py-0.5 rounded-full border border-[#05C168]/30">
                  <Check className="h-3 w-3" /> Saved
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300 bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                  Unsaved Draft
                </span>
              )}
            </div>
            <h1 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-white truncate">
              {overview.projectName && overview.projectName !== 'To be confirmed'
                ? overview.projectName
                : 'Project Analysis Report'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveProject}
              className="gradient-btn px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaved ? 'Save Updates' : 'Save Project'}
            </button>

            <button
              type="button"
              onClick={() => setUpdateModal({ open: true, topic: '', type: 'New Requirement' })}
              disabled={isUpdating}
              className="px-3.5 py-2 rounded-xl border border-[#CB3CFF]/40 bg-[#CB3CFF]/15 text-[#E89EFF] hover:bg-[#CB3CFF]/25 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Add Requirements
            </button>

            <button
              type="button"
              onClick={onRegenerateAnalysis}
              disabled={isUpdating}
              className="px-3.5 py-2 rounded-xl border border-[#243773] bg-[#0A1330] text-[#AEB9E1] hover:text-white hover:border-[#00C2FF]/50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
              Regenerate
            </button>

            <button
              type="button"
              onClick={() => onDeleteProject(project)}
              className="px-3 py-2 rounded-xl border border-[#FF5A65]/35 bg-[#0A1330] text-[#FF5A65] hover:bg-[#FF5A65]/15 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              title="Delete project"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Export Bar */}
        <div className="mt-4 pt-4 border-t border-[#172757] flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[#7E89AC] mr-1">Export &amp; Share:</span>
          <button
            type="button"
            onClick={handleCopyBrief}
            className="px-3 py-1.5 rounded-lg border border-[#1F3168] bg-[#0A1330] hover:border-[#CB3CFF]/50 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Copy className="h-3.5 w-3.5 text-[#CB3CFF]" />
            Copy Project Brief
          </button>
          <button
            type="button"
            onClick={handleCopyQuestions}
            className="px-3 py-1.5 rounded-lg border border-[#1F3168] bg-[#0A1330] hover:border-[#00C2FF]/50 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <MessageSquareMore className="h-3.5 w-3.5 text-[#00C2FF]" />
            Copy Client Questions
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-3 py-1.5 rounded-lg border border-[#1F3168] bg-[#0A1330] hover:border-[#CB3CFF]/50 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-[#CB3CFF]" />
            Download Brief as PDF
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="px-3 py-1.5 rounded-lg border border-[#1F3168] bg-[#0A1330] hover:border-[#00C2FF]/50 text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <FileText className="h-3.5 w-3.5 text-[#00C2FF]" />
            Download Brief as TXT
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-3 py-1.5 rounded-lg border border-[#1F3168] bg-[#0A1330] hover:border-[#34498E] text-xs font-medium text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Printer className="h-3.5 w-3.5 text-[#AEB9E1]" />
            Print Project Brief
          </button>
        </div>
      </div>

      {/* Print-only Brand Header */}
      <div className="hidden print-only border-b-2 border-slate-900 pb-4 mb-6">
        <h1 className="font-display text-2xl font-extrabold text-slate-900">
          BriefReady – Project Brief &amp; Requirement Analysis
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Project: {overview.projectName || 'To be confirmed'} | Type:{' '}
          {overview.projectType || 'To be confirmed'}
        </p>
      </div>

      {/* Too Short Request Guidance + Readiness Assessment */}
      {analysis.isRequestTooShort && analysis.shortRequestGuidance && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 flex items-start gap-3.5 print-break-avoid">
          <ShieldAlert className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-white">
              Client Request Is Very Short – Additional Information Required
            </h2>
            <p className="mt-1 text-sm text-amber-200 leading-relaxed">
              {analysis.shortRequestGuidance}
            </p>
          </div>
        </div>
      )}

      <div
        className={`rounded-2xl border p-4 sm:p-5 flex items-start gap-3.5 print-break-avoid ${
          analysis.readinessAssessment?.readyToBegin
            ? 'bg-[#05C168]/10 border-[#05C168]/35'
            : 'bg-[#0B1739] border-[#243773]'
        }`}
      >
        {analysis.readinessAssessment?.readyToBegin ? (
          <CheckCircle2 className="h-5 w-5 text-[#05C168] shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        )}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              Project Readiness Status:
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                analysis.readinessAssessment?.readyToBegin
                  ? 'bg-[#05C168] text-[#060B1D]'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
              }`}
            >
              {analysis.readinessAssessment?.readyToBegin
                ? 'Confirmed & Ready'
                : 'Clarification Required Before Starting'}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-[#AEB9E1] leading-relaxed">
            {analysis.readinessAssessment?.summary}
          </p>
        </div>
      </div>

      {/* A. ORIGINAL CLIENT REQUEST */}
      <section className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#172757] border border-[#2C3E80] text-white text-xs font-bold flex items-center justify-center">
              A
            </span>
            <h2 className="font-display text-lg font-bold text-white">Original Client Request</h2>
          </div>
          <span className="text-[11px] font-semibold text-[#AEB9E1] bg-[#0A1330] border border-[#1B2C5E] px-2.5 py-1 rounded-full">
            Preserved Verbatim
          </span>
        </div>
        <blockquote className="rounded-xl bg-[#0A1330] border border-[#1B2C5E] p-4 sm:p-5 text-sm text-[#AEB9E1] whitespace-pre-wrap leading-relaxed font-normal">
          {analysis.originalRequest}
        </blockquote>
      </section>

      {/* B. PROJECT OVERVIEW */}
      <section className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex items-center gap-2.5 mb-5">
          <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#CB3CFF] to-[#7F25FB] text-white text-xs font-bold flex items-center justify-center">
            B
          </span>
          <h2 className="font-display text-lg font-bold text-white">Project Overview</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: 'Project Name', value: overview.projectName },
            { label: 'Project Type', value: overview.projectType },
            { label: 'Main Objective', value: overview.mainObjective },
            { label: 'Target Audience', value: overview.targetAudience },
          ].map((field) => (
            <div key={field.label} className="rounded-xl bg-[#0A1330] border border-[#1B2C5E] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7E89AC]">
                {field.label}
              </p>
              <p
                className={`mt-1.5 text-sm font-semibold ${
                  field.value === 'To be confirmed' ? 'text-amber-300 italic' : 'text-white'
                }`}
              >
                {field.value || 'To be confirmed'}
              </p>
            </div>
          ))}
          <div className="sm:col-span-2 rounded-xl bg-[#0A1330] border border-[#1B2C5E] p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#7E89AC]">
              Overall Requirements
            </p>
            <p
              className={`mt-1.5 text-sm leading-relaxed ${
                overview.overallRequirements === 'To be confirmed'
                  ? 'text-amber-300 italic font-medium'
                  : 'text-[#E2E8F0]'
              }`}
            >
              {overview.overallRequirements || 'To be confirmed'}
            </p>
          </div>
        </div>
      </section>

      {/* C. CONFIRMED REQUIREMENTS */}
      <section className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#05C168] text-[#060B1D] text-xs font-bold flex items-center justify-center">
              C
            </span>
            <h2 className="font-display text-lg font-bold text-white">Confirmed Requirements</h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#05C168]/15 text-[#05C168] border border-[#05C168]/30">
            {confirmed.length} Confirmed
          </span>
        </div>

        {confirmed.length === 0 ? (
          <p className="text-sm text-[#7E89AC] italic bg-[#0A1330] rounded-xl p-4 border border-[#1B2C5E]">
            No explicit requirements could be confirmed from the original request.
          </p>
        ) : (
          <div className="space-y-3">
            {confirmed.map((item, index) => (
              <div
                key={item.id || index}
                className="rounded-xl border border-[#05C168]/30 bg-[#05C168]/5 p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="h-5 w-5 text-[#05C168] shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{item.requirement}</p>
                  {item.supportingPhrase && (
                    <p className="mt-1.5 text-xs text-[#AEB9E1] flex items-start gap-1.5">
                      <Quote className="h-3.5 w-3.5 text-[#05C168] shrink-0 mt-0.5" />
                      <span>
                        Supporting phrase:{' '}
                        <span className="italic text-white">
                          &ldquo;{item.supportingPhrase}&rdquo;
                        </span>
                      </span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* D. UNCLEAR REQUIREMENTS & VAGUE TERMS */}
      <section className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-amber-500 text-[#060B1D] text-xs font-bold flex items-center justify-center">
              D
            </span>
            <h2 className="font-display text-lg font-bold text-white">
              Unclear Requirements &amp; Vague Terms
            </h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
            {unclear.length} Unclear • {vagueTerms.length} Vague Terms
          </span>
        </div>

        {vagueTerms.length > 0 && (
          <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-3">
              Detected Vague Terms Requiring Measurable Definition
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {vagueTerms.map((vt, idx) => (
                <div
                  key={vt.id || idx}
                  className="bg-[#0A1330] rounded-xl border border-amber-500/25 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold">
                      &ldquo;{vt.term}&rdquo;
                    </span>
                    {vt.supportingPhrase && (
                      <span className="text-[#7E89AC] italic truncate max-w-[180px]">
                        in &ldquo;{vt.supportingPhrase}&rdquo;
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[#AEB9E1] leading-relaxed">{vt.whyVague}</p>
                  <p className="mt-1 text-amber-300 font-medium">
                    Clarify: {vt.clarificationNeeded}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {unclear.length === 0 ? (
          <p className="text-sm text-[#05C168] bg-[#05C168]/10 rounded-xl p-4 border border-[#05C168]/30">
            No unclear requirements remaining.
          </p>
        ) : (
          <div className="space-y-3">
            {unclear.map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-xl border border-[#1B2C5E] bg-[#0A1330] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-sm font-bold text-white">{item.unclearRequirement}</p>
                  </div>
                  {item.supportingPhrase && (
                    <p className="text-xs text-[#7E89AC] pl-6 italic">
                      Original phrase: &ldquo;{item.supportingPhrase}&rdquo;
                    </p>
                  )}
                  <p className="text-xs text-[#AEB9E1] pl-6">
                    <span className="font-semibold text-white">Why it is unclear:</span>{' '}
                    {item.whyUnclear}
                  </p>
                  <p className="text-xs text-amber-300 pl-6">
                    <span className="font-semibold">What needs clarification:</span>{' '}
                    {item.whatNeedsClarification}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setUpdateModal({
                      open: true,
                      topic: item.unclearRequirement,
                      type: 'Unclear Requirement',
                    })
                  }
                  className="no-print shrink-0 self-start px-3 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold transition-colors"
                >
                  Clarify Item
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* E. MISSING INFORMATION */}
      <section className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#FF5A65] text-white text-xs font-bold flex items-center justify-center">
              E
            </span>
            <h2 className="font-display text-lg font-bold text-white">Missing Information</h2>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#FF5A65]/15 text-[#FF5A65] border border-[#FF5A65]/30">
            {missing.length} Gaps Detected
          </span>
        </div>

        {missing.length === 0 ? (
          <p className="text-sm text-[#05C168] bg-[#05C168]/10 rounded-xl p-4 border border-[#05C168]/30">
            All key project dimensions have been provided.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {missing.map((item, idx) => (
              <div
                key={item.id || idx}
                className="rounded-xl border border-[#FF5A65]/25 bg-[#0A1330] p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <HelpCircle className="h-4 w-4 text-[#FF5A65] shrink-0" />
                    <p className="text-sm font-bold text-white">{item.category}</p>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#FF5A65]/15 text-[#FF5A65]">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#AEB9E1] pl-6 leading-relaxed">{item.details}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setUpdateModal({
                      open: true,
                      topic: item.category,
                      type: 'Missing Information',
                    })
                  }
                  className="no-print shrink-0 px-2.5 py-1 rounded-lg border border-[#FF5A65]/35 bg-[#FF5A65]/10 hover:bg-[#FF5A65]/20 text-[#FF5A65] text-xs font-semibold transition-colors"
                >
                  Provide
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* F. DELIVERABLES CHECKLIST */}
      <section ref={checklistSectionRef} className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#00C2FF] text-[#060B1D] text-xs font-bold flex items-center justify-center">
              F
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Deliverables Checklist</h2>
              <p className="text-xs text-[#7E89AC]">
                Generated from confirmed requirements only ({completedDeliverables}/
                {checklist.length} completed)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => setShowAddChecklist((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg border border-[#243773] bg-[#0A1330] text-xs font-semibold text-[#AEB9E1] hover:text-white inline-flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Item
            </button>
            <button
              type="button"
              onClick={handleGenerateChecklistClick}
              className="px-3 py-1.5 rounded-lg border border-[#00C2FF]/35 bg-[#00C2FF]/15 text-[#00C2FF] hover:bg-[#00C2FF]/25 text-xs font-semibold inline-flex items-center gap-1"
            >
              <ListChecks className="h-3.5 w-3.5" />
              Generate Updated Checklist
            </button>
          </div>
        </div>

        {showAddChecklist && (
          <form onSubmit={handleAddManualDeliverable} className="mb-4 flex gap-2 no-print">
            <input
              type="text"
              value={newChecklistText}
              onChange={(e) => setNewChecklistText(e.target.value)}
              placeholder="Enter a confirmed deliverable item..."
              className="flex-1 rounded-xl dash-input px-3.5 py-2 text-sm"
            />
            <button type="submit" className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold">
              Add
            </button>
          </form>
        )}

        {checklist.length === 0 ? (
          <p className="text-sm text-[#7E89AC] italic bg-[#0A1330] rounded-xl p-4 border border-[#1B2C5E]">
            No deliverables generated yet because no concrete deliverables were confirmed in the
            request. Add requirements or clarify scope to populate this checklist.
          </p>
        ) : (
          <div className="space-y-2.5">
            {checklist.map((item) => (
              <label
                key={item.id}
                className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${
                  item.completed
                    ? 'bg-[#05C168]/10 border-[#05C168]/30'
                    : 'bg-[#0A1330] border-[#1B2C5E] hover:border-[#CB3CFF]/40'
                }`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(item.completed)}
                  onChange={() => onToggleDeliverable(item.id)}
                  className="mt-0.5 h-4 w-4 rounded border-[#2C3E80] bg-[#081028] text-[#CB3CFF] focus:ring-[#CB3CFF]"
                />
                <div className="flex-1">
                  <p
                    className={`text-sm font-medium ${
                      item.completed ? 'line-through text-[#7E89AC]' : 'text-white'
                    }`}
                  >
                    {item.item}
                  </p>
                  {item.basedOnConfirmedPhrase && (
                    <p className="text-[11px] text-[#7E89AC] mt-0.5">
                      Confirmed basis: {item.basedOnConfirmedPhrase}
                    </p>
                  )}
                </div>
              </label>
            ))}
          </div>
        )}
      </section>

      {/* G. QUESTIONS FOR THE CLIENT */}
      <section className="dash-card rounded-2xl p-6 print-break-avoid">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-[#7F25FB] text-white text-xs font-bold flex items-center justify-center">
              G
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Questions for the Client
              </h2>
              <p className="text-xs text-[#7E89AC]">
                Short, prioritised questions covering only unresolved decisions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCopyQuestions}
            className="no-print px-3.5 py-2 rounded-xl border border-[#243773] bg-[#0A1330] hover:border-[#00C2FF]/50 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Copy className="h-3.5 w-3.5 text-[#00C2FF]" />
            Copy Client Questions
          </button>
        </div>

        {questions.length === 0 ? (
          <p className="text-sm text-[#05C168] bg-[#05C168]/10 rounded-xl p-4 border border-[#05C168]/30">
            No pending client questions! All essential details are confirmed.
          </p>
        ) : (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div
                key={q.id || idx}
                className="rounded-xl border border-[#1B2C5E] bg-[#0A1330] p-4 flex items-start gap-3"
              >
                <span className="h-6 w-6 rounded-full bg-[#CB3CFF]/20 border border-[#CB3CFF]/35 text-[#E89EFF] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        PRIORITY_STYLES[q.priority] || PRIORITY_STYLES.Medium
                      }`}
                    >
                      {q.priority} Priority
                    </span>
                    <span className="text-[11px] font-medium text-[#7E89AC]">{q.category}</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{q.question}</p>
                  <p className="text-xs text-[#AEB9E1]">{q.reason}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* H. FINAL PROJECT BRIEF */}
      <section ref={briefSectionRef} className="dash-card rounded-2xl border-[#CB3CFF]/35 p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#172757]">
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-lg bg-gradient-to-br from-[#CB3CFF] to-[#00C2FF] text-white text-xs font-bold flex items-center justify-center">
              H
            </span>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                Final Project Brief
              </h2>
              <p className="text-xs text-[#7E89AC]">
                Confirmed facts only; unresolved items are clearly marked &ldquo;To be confirmed&rdquo;.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 no-print">
            {isEditingBrief ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditingBrief(false)}
                  className="px-3.5 py-2 rounded-xl border border-[#243773] bg-[#0A1330] text-xs font-semibold text-[#AEB9E1] hover:text-white inline-flex items-center gap-1"
                >
                  <X className="h-3.5 w-3.5" />
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveBriefEdits}
                  className="gradient-btn px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Check className="h-3.5 w-3.5" />
                  Save Brief Changes
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={startEditBrief}
                className="px-3.5 py-2 rounded-xl border border-[#CB3CFF]/40 bg-[#CB3CFF]/15 text-[#E89EFF] hover:bg-[#CB3CFF]/25 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Project Brief
              </button>
            )}
          </div>
        </div>

        {isEditingBrief ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#0A1330] p-4 rounded-xl border border-[#1B2C5E]">
              <div>
                <label className="block text-xs font-bold text-[#AEB9E1] mb-1">Project Name</label>
                <input
                  type="text"
                  value={draftOverview.projectName || ''}
                  onChange={(e) =>
                    setDraftOverview((prev) => ({ ...prev, projectName: e.target.value }))
                  }
                  className="w-full rounded-lg dash-input px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#AEB9E1] mb-1">Project Type</label>
                <input
                  type="text"
                  value={draftOverview.projectType || ''}
                  onChange={(e) =>
                    setDraftOverview((prev) => ({ ...prev, projectType: e.target.value }))
                  }
                  className="w-full rounded-lg dash-input px-3 py-2 text-sm"
                />
              </div>
            </div>

            {BRIEF_SECTIONS.map((sec) => (
              <div key={sec.key}>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#AEB9E1] mb-1.5">
                  {sec.label}
                </label>
                <textarea
                  rows={3}
                  value={draftBrief[sec.key] || ''}
                  onChange={(e) =>
                    setDraftBrief((prev) => ({ ...prev, [sec.key]: e.target.value }))
                  }
                  className="w-full rounded-xl dash-input px-3.5 py-2.5 text-sm"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BRIEF_SECTIONS.map((sec) => {
              const value = brief[sec.key] || 'To be confirmed';
              const isTbc = value.trim().toLowerCase() === 'to be confirmed';
              return (
                <div
                  key={sec.key}
                  className={`rounded-xl border p-4 print-break-avoid ${
                    sec.key === 'pendingDecisions'
                      ? 'md:col-span-2 bg-amber-500/10 border-amber-500/30'
                      : 'bg-[#0A1330] border-[#1B2C5E]'
                  }`}
                >
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#00C2FF] mb-2">
                    {sec.label}
                  </h3>
                  <p
                    className={`text-sm whitespace-pre-line leading-relaxed ${
                      isTbc ? 'text-amber-300 italic font-medium' : 'text-[#E2E8F0]'
                    }`}
                  >
                    {value}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* FINAL INTERACTION */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B1739] via-[#131F4D] to-[#1D1548] border border-[#2C3E80] text-white p-6 sm:p-7 shadow-glow no-print">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#CB3CFF]/20 border border-[#CB3CFF]/35 flex items-center justify-center shrink-0">
            <Sparkles className="h-5 w-5 text-[#CB3CFF]" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold">
              Would you like to clarify any missing requirements or edit your project brief?
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#AEB9E1]">
              Choose an action below to refine your scope, add new client feedback, or copy your
              final brief.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={startEditBrief}
            className="px-4 py-2 rounded-xl bg-white text-[#081028] hover:bg-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Edit3 className="h-4 w-4" />
            Edit Brief
          </button>
          <button
            type="button"
            onClick={() => setUpdateModal({ open: true, topic: '', type: 'New Requirement' })}
            className="gradient-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
          >
            <PlusCircle className="h-4 w-4" />
            Add Requirements
          </button>
          <button
            type="button"
            onClick={() => setUpdateModal({ open: true, topic: '', type: 'Update Analysis' })}
            className="px-4 py-2 rounded-xl bg-[#0A1330] hover:bg-[#101E47] text-white border border-[#243773] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="h-4 w-4 text-[#00C2FF]" />
            Update Analysis
          </button>
          <button
            type="button"
            onClick={handleCopyBrief}
            className="px-4 py-2 rounded-xl bg-[#0A1330] hover:bg-[#101E47] text-white border border-[#243773] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Copy className="h-4 w-4 text-[#CB3CFF]" />
            Copy Final Brief
          </button>
          <button
            type="button"
            onClick={handleGenerateChecklistClick}
            className="px-4 py-2 rounded-xl bg-[#0A1330] hover:bg-[#101E47] text-white border border-[#243773] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <ListChecks className="h-4 w-4 text-[#05C168]" />
            Generate Updated Checklist
          </button>
        </div>
      </section>

      {/* REQUIRED CLOSING MESSAGE */}
      <div className="rounded-2xl border border-[#243773] bg-[#0B1739] px-5 py-4 text-center print-break-avoid">
        <p className="text-sm font-semibold text-[#E89EFF]">
          Your BriefReady project analysis is complete. Review the unresolved questions with your
          client before starting the project.
        </p>
      </div>

      <UpdateAnalysisModal
        isOpen={updateModal.open}
        initialTopic={updateModal.topic}
        initialType={updateModal.type}
        isUpdating={isUpdating}
        onClose={() => setUpdateModal({ open: false, topic: '', type: '' })}
        onSubmitUpdate={async (payload) => {
          const ok = await onUpdateProjectAnalysis(payload);
          if (ok) {
            setUpdateModal({ open: false, topic: '', type: '' });
          }
        }}
      />
    </div>
  );
}
