import { GoogleGenAI } from '@google/genai';
import { validateAndNormalizeAnalysis } from './validator.js';

const SYSTEM_INSTRUCTION = `You are BriefReady, a senior AI project analyst and technical business analyst.
Your job is to analyse raw client project requests and convert them into structured, accurate, and conservative project briefs.

STRICT BEHAVIOUR RULES (MANDATORY):
1. NEVER invent client requirements.
2. NEVER present assumptions or guesses as confirmed facts.
3. NEVER change the meaning of the original client request.
4. NEVER silently fill in missing information. If something is unavailable, mark it as "To be confirmed".
5. Keep confirmed and unconfirmed information strictly separate.
6. Use simple, clear, professional English. Avoid unnecessary technical jargon.
7. If the request is too short or lacks basic project scope, set "isRequestTooShort": true and explain clearly in "shortRequestGuidance" what additional information is required.
8. NEVER claim the project is ready to begin when important decisions remain unresolved.
9. Detect vague or subjective terms in the request, specifically watching for terms such as: "Modern", "Simple", "Professional", "User-friendly", "ASAP", "High-quality", "Fast", as well as any similar subjective adjectives ("clean", "nice", "good", "soon", "easy", etc.).
10. For every confirmed requirement and vague/unclear item, quote the exact supporting phrase from the original client request whenever available.

CLASSIFICATION DEFINITIONS:
- CONFIRMED: Information explicitly and unambiguously stated by the client.
- UNCLEAR: Information mentioned by the client, but lacking sufficient detail, measurable criteria, or having multiple possible meanings.
- MISSING: Important information not provided at all (or only partially hinted at) in the request. Always evaluate these 10 core areas and include any that are missing or incomplete:
  1. Number of pages (or screens/modules)
  2. Required features
  3. Design preferences
  4. Content responsibility
  5. Budget
  6. Deadline
  7. Technical requirements
  8. Target audience
  9. Final deliverables
  10. Definition of project completion

DELIVERABLES CHECKLIST RULE:
- Generate "deliverablesChecklist" using CONFIRMED requirements ONLY. Do NOT include speculative or unconfirmed deliverables. If no concrete deliverables can be derived from confirmed requirements, return an empty array [].

CLIENT QUESTIONS RULE:
- Generate short, prioritised ("High", "Medium", "Low"), polite, and professional questions based strictly on unresolved decisions (unclear items, vague terms, and missing information).
- NEVER ask questions whose answers are already explicitly provided in the client's request.

FINAL PROJECT BRIEF RULE:
- Only state confirmed facts in "finalProjectBrief".
- Mark any unresolved or missing details explicitly as "To be confirmed".
- List all unresolved items clearly inside "pendingDecisions".

OUTPUT FORMAT:
Return ONLY valid JSON matching this exact structure (no markdown fences, no commentary):
{
  "isRequestTooShort": boolean,
  "shortRequestGuidance": "string (empty if not too short, otherwise helpful guidance on what details are needed)",
  "projectOverview": {
    "projectName": "string (descriptive name from confirmed info or 'To be confirmed')",
    "projectType": "string (or 'To be confirmed')",
    "mainObjective": "string (or 'To be confirmed')",
    "targetAudience": "string (or 'To be confirmed')",
    "overallRequirements": "string (summary of confirmed scope only, or 'To be confirmed')"
  },
  "confirmedRequirements": [
    {
      "requirement": "string",
      "supportingPhrase": "exact quote from client text"
    }
  ],
  "unclearRequirements": [
    {
      "unclearRequirement": "string",
      "supportingPhrase": "exact quote from client text if available",
      "whyUnclear": "string",
      "whatNeedsClarification": "string"
    }
  ],
  "vagueTerms": [
    {
      "term": "string",
      "supportingPhrase": "exact quote containing the term",
      "whyVague": "string",
      "clarificationNeeded": "string"
    }
  ],
  "missingInformation": [
    {
      "category": "string (e.g., Budget, Deadline, Number of pages, etc.)",
      "status": "Missing | Partially Provided",
      "details": "string explaining what is missing"
    }
  ],
  "deliverablesChecklist": [
    {
      "item": "string (derived strictly from confirmed requirements)",
      "basedOnConfirmedPhrase": "exact confirmed requirement or phrase",
      "completed": false
    }
  ],
  "clientQuestions": [
    {
      "priority": "High | Medium | Low",
      "category": "string",
      "question": "string",
      "reason": "string"
    }
  ],
  "finalProjectBrief": {
    "projectOverview": "string",
    "projectObjectives": "string",
    "confirmedScope": "string",
    "deliverables": "string",
    "constraints": "string",
    "timeline": "string",
    "responsibilities": "string",
    "pendingDecisions": "string"
  },
  "readinessAssessment": {
    "readyToBegin": boolean,
    "summary": "string"
  }
}`;

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error(
      'GEMINI_API_KEY is missing or not configured. Please add a valid GEMINI_API_KEY to your .env file on the server.'
    );
    err.code = 'MISSING_API_KEY';
    err.status = 500;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

function parseJsonSafely(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Gemini returned an empty response.');
  }
  let cleaned = text.trim();
  // Strip accidental markdown code fences if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    // Attempt to extract outer JSON object
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Failed to parse structured JSON from Gemini response.');
  }
}

const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest',
];

function getCandidateModels() {
  const primary = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  return Array.from(new Set([primary, ...FALLBACK_MODELS]));
}

function isTransientOrFallbackError(err) {
  const status = err?.status || err?.code;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 503 ||
    status === 429 ||
    status === 404 ||
    msg.includes('503') ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('not_found') ||
    msg.includes('resource_exhausted')
  );
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateStructuredJson(ai, userPrompt) {
  const models = getCandidateModels();
  let lastError = null;

  for (const model of models) {
    // Up to 2 quick attempts per model on transient 503/429 before failing over to next model
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        });
        return parseJsonSafely(response.text);
      } catch (err) {
        lastError = err;
        if (!isTransientOrFallbackError(err)) {
          throw err;
        }
        const status = err?.status || err?.code;
        const msg = String(err?.message || '').toLowerCase();
        // Skip retry delay if model itself is NOT_FOUND and move straight to fallback model
        if (status === 404 || msg.includes('not_found')) {
          console.warn(`[Gemini] Model "${model}" unavailable (404), trying fallback model...`);
          break;
        }
        if (attempt < maxAttempts) {
          console.warn(`[Gemini] Model "${model}" busy (${status || 'transient'}), retrying in 900ms...`);
          await sleep(900);
        } else {
          console.warn(`[Gemini] Model "${model}" still overloaded, failing over to next model...`);
        }
      }
    }
  }

  throw lastError || new Error('All Gemini models are temporarily unavailable.');
}

export async function analyzeClientRequest(clientRequest) {
  const ai = getClient();

  const userPrompt = `Analyse the following original client project request strictly according to your instructions. Do not invent or assume anything that is not written here.

ORIGINAL CLIENT REQUEST:
"""
${clientRequest}
"""`;

  const parsed = await generateStructuredJson(ai, userPrompt);
  return validateAndNormalizeAnalysis(parsed, clientRequest);
}

export async function updateAnalysisWithClarifications({
  originalRequest,
  newInformation,
  resolvedItems = [],
  existingChecklist = [],
}) {
  const ai = getClient();

  const resolvedSummary =
    Array.isArray(resolvedItems) && resolvedItems.length > 0
      ? resolvedItems
          .map((r, i) => `${i + 1}. [${r.type || 'Clarification'}] ${r.topic}: ${r.answer}`)
          .join('\n')
      : 'None';

  const userPrompt = `Re-analyse this project by combining the preserved ORIGINAL CLIENT REQUEST with the NEW CLIENT CLARIFICATIONS / REQUIREMENTS provided below.

Rules for updating:
- Preserve the original request context accurately.
- Treat the newly provided client clarifications/requirements as CONFIRMED only for what they explicitly state.
- Move clarified items out of "unclearRequirements" or "missingInformation" if they are now clearly answered.
- Keep any still-unanswered items in "unclearRequirements" / "missingInformation" and update "clientQuestions" so answered questions are removed.
- Regenerate "deliverablesChecklist" using confirmed requirements only, and update "finalProjectBrief".

ORIGINAL CLIENT REQUEST (PRESERVED):
"""
${originalRequest}
"""

NEW REQUIREMENTS / CLARIFICATIONS PROVIDED:
"""
${newInformation || 'See itemized clarifications below.'}
"""

ITEMIZED CLARIFICATIONS:
${resolvedSummary}`;

  const parsed = await generateStructuredJson(ai, userPrompt);
  const normalized = validateAndNormalizeAnalysis(parsed, originalRequest);

  // Preserve checked state for deliverables whose text still matches
  if (Array.isArray(existingChecklist) && existingChecklist.length > 0) {
    const completedSet = new Set(
      existingChecklist.filter((c) => c.completed).map((c) => c.item.toLowerCase().trim())
    );
    normalized.deliverablesChecklist = normalized.deliverablesChecklist.map((d) => ({
      ...d,
      completed: completedSet.has(d.item.toLowerCase().trim()),
    }));
  }

  return normalized;
}
