import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Eraser,
  AlertCircle,
  Loader2,
  FileSearch,
  ShieldAlert,
  Paperclip,
} from 'lucide-react';

export default function ProjectInput({ onAnalyse, isLoading, errorMessage, onClearError }) {
  const [text, setText] = useState('');
  const [importedFileName, setImportedFileName] = useState('');
  const [validationError, setValidationError] = useState('');
  const fileInputRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setValidationError('Please paste your client’s project request before clicking Analyse Project.');
      return;
    }
    setValidationError('');
    await onAnalyse(trimmed);
  };

  const handleClear = () => {
    setText('');
    setImportedFileName('');
    setValidationError('');
    if (onClearError) onClearError();
  };

  const handleChange = (e) => {
    setText(e.target.value);
    if (validationError && e.target.value.trim()) {
      setValidationError('');
    }
    if (errorMessage && onClearError) {
      onClearError();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase();
    const isTextLike = file.type.startsWith('text/') || ['txt', 'md', 'csv'].includes(ext || '');
    if (!isTextLike) {
      setValidationError(
        'Please choose a plain text file (.txt, .md, or .csv) to import into the request box.'
      );
      return;
    }

    try {
      const content = await file.text();
      if (!content.trim()) {
        setValidationError('The selected file is empty.');
        return;
      }
      setText(content.trim());
      setImportedFileName(file.name);
      setValidationError('');
      if (errorMessage && onClearError) onClearError();
    } catch {
      setValidationError('Failed to read the selected file.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="dash-card rounded-2xl p-6 sm:p-8 shadow-glow-sm">
        <div className="flex items-start gap-4 mb-6">
          <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#CB3CFF] to-[#7F25FB] text-white flex items-center justify-center shrink-0 shadow-glow-sm">
            <FileSearch className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white">
              New Project Analysis
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-[#AEB9E1] leading-relaxed">
              Please paste your client&apos;s project request below. BriefReady AI will analyse it
              and turn it into a clear project brief.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="client-request-input" className="sr-only">
              Client project request
            </label>
            <textarea
              id="client-request-input"
              rows={10}
              value={text}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="Paste your client's complete project request here..."
              className="w-full rounded-xl dash-input px-4 py-3.5 text-sm sm:text-base resize-y disabled:opacity-60"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7E89AC]">
              <span>Original wording will be preserved verbatim in the final report.</span>
              <span>{text.trim().length} characters</span>
            </div>
          </div>

          {/* Optional Local Text File Import */}
          <div className="rounded-xl border border-[#1B2C5E] bg-[#0A1330] p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Paperclip className="h-4 w-4 text-[#00C2FF] shrink-0" />
              {importedFileName ? (
                <span className="text-xs font-semibold text-white truncate max-w-[280px]">
                  Imported: {importedFileName}
                </span>
              ) : (
                <span className="text-xs text-[#AEB9E1]">
                  Optional: Import client notes from a local text file (.txt, .md, .csv)
                </span>
              )}
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.csv"
                onChange={handleFileChange}
                disabled={isLoading}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className="px-3 py-1.5 rounded-lg border border-[#243773] bg-[#0B1739] hover:border-[#CB3CFF]/50 text-xs font-semibold text-white transition-colors"
              >
                {importedFileName ? 'Replace File' : 'Import Text File'}
              </button>
            </div>
          </div>

          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-[#FF5A65]/15 border border-[#FF5A65]/35 px-4 py-3 text-sm text-[#FFB4BA]"
            >
              <AlertCircle className="h-4 w-4 text-[#FF5A65] shrink-0 mt-0.5" />
              <span>{validationError}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl bg-[#FF5A65]/15 border border-[#FF5A65]/35 px-4 py-3.5 text-sm text-[#FFB4BA]"
            >
              <ShieldAlert className="h-5 w-5 text-[#FF5A65] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Unable to complete AI analysis</p>
                <p className="mt-0.5 text-xs sm:text-sm leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-[#CB3CFF]/40 bg-[#CB3CFF]/10 p-5 flex items-center gap-4"
            >
              <div className="h-10 w-10 rounded-xl bg-[#0B1739] border border-[#CB3CFF]/40 flex items-center justify-center shrink-0">
                <Loader2 className="h-5 w-5 text-[#CB3CFF] animate-spin" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">
                  BriefReady AI is analysing the client request...
                </p>
                <p className="text-xs text-[#E89EFF]">
                  Classifying confirmed vs. unclear requirements, detecting vague terms, identifying
                  missing constraints, and saving your brief.
                </p>
              </div>
            </motion.div>
          )}

          <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleClear}
              disabled={isLoading || (!text && !importedFileName && !validationError && !errorMessage)}
              className="px-5 py-2.5 rounded-xl border border-[#243773] bg-[#0A1330] text-sm font-semibold text-[#AEB9E1] hover:text-white hover:border-[#34498E] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Eraser className="h-4 w-4" />
              Clear
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="gradient-btn px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analysing Project...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyse Project
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Strict Analysis Rules Summary */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="dash-card rounded-xl p-4">
          <p className="font-bold text-white">Zero Assumptions</p>
          <p className="mt-1 text-[#AEB9E1]">
            Unstated details are explicitly marked as &ldquo;To be confirmed&rdquo; rather than guessed.
          </p>
        </div>
        <div className="dash-card rounded-xl p-4">
          <p className="font-bold text-white">Vague Term Detection</p>
          <p className="mt-1 text-[#AEB9E1]">
            Flags subjective words like modern, simple, user-friendly, ASAP, fast, and high-quality.
          </p>
        </div>
        <div className="dash-card rounded-xl p-4">
          <p className="font-bold text-white">Actionable Deliverables</p>
          <p className="mt-1 text-[#AEB9E1]">
            Builds a confirmed-only checklist plus prioritised questions to send to your client.
          </p>
        </div>
      </div>
    </div>
  );
}
