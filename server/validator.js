/**
 * Validates and normalizes the structured JSON returned by Gemini
 * before sending it to the frontend.
 */

const REQUIRED_BRIEF_KEYS = [
  'projectOverview',
  'projectObjectives',
  'confirmedScope',
  'deliverables',
  'constraints',
  'timeline',
  'responsibilities',
  'pendingDecisions',
];

const REQUIRED_OVERVIEW_KEYS = [
  'projectName',
  'projectType',
  'mainObjective',
  'targetAudience',
  'overallRequirements',
];

function asNonEmptyString(value, fallback = 'To be confirmed') {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  }
  if (Array.isArray(value)) {
    const joined = value
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
      .join('\n• ');
    return joined ? `• ${joined}` : fallback;
  }
  return fallback;
}

export function validateAndNormalizeAnalysis(rawData, originalRequest) {
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    throw new Error('AI response is not a valid JSON object.');
  }

  // Validate projectOverview
  const rawOverview = rawData.projectOverview;
  if (!rawOverview || typeof rawOverview !== 'object') {
    throw new Error('AI response is missing the projectOverview section.');
  }
  const projectOverview = {};
  for (const key of REQUIRED_OVERVIEW_KEYS) {
    projectOverview[key] = asNonEmptyString(rawOverview[key], 'To be confirmed');
  }

  // Validate confirmedRequirements
  if (!Array.isArray(rawData.confirmedRequirements)) {
    throw new Error('AI response is missing confirmedRequirements array.');
  }
  const confirmedRequirements = rawData.confirmedRequirements
    .filter((item) => item && typeof item === 'object' && typeof item.requirement === 'string' && item.requirement.trim())
    .map((item, idx) => ({
      id: `conf-${idx + 1}`,
      requirement: item.requirement.trim(),
      supportingPhrase: asNonEmptyString(item.supportingPhrase, 'Explicitly stated in request'),
    }));

  // Validate unclearRequirements
  if (!Array.isArray(rawData.unclearRequirements)) {
    throw new Error('AI response is missing unclearRequirements array.');
  }
  const unclearRequirements = rawData.unclearRequirements
    .filter((item) => item && typeof item === 'object' && typeof item.unclearRequirement === 'string' && item.unclearRequirement.trim())
    .map((item, idx) => ({
      id: `unclear-${idx + 1}`,
      unclearRequirement: item.unclearRequirement.trim(),
      supportingPhrase: typeof item.supportingPhrase === 'string' ? item.supportingPhrase.trim() : '',
      whyUnclear: asNonEmptyString(item.whyUnclear, 'Lacks specific technical or scope detail.'),
      whatNeedsClarification: asNonEmptyString(item.whatNeedsClarification, 'Exact expectations and boundaries.'),
    }));

  // Validate vagueTerms
  const vagueTerms = Array.isArray(rawData.vagueTerms)
    ? rawData.vagueTerms
        .filter((item) => item && typeof item === 'object' && typeof item.term === 'string' && item.term.trim())
        .map((item, idx) => ({
          id: `vague-${idx + 1}`,
          term: item.term.trim(),
          supportingPhrase: typeof item.supportingPhrase === 'string' ? item.supportingPhrase.trim() : '',
          whyVague: asNonEmptyString(item.whyVague, 'Subjective term without measurable criteria.'),
          clarificationNeeded: asNonEmptyString(item.clarificationNeeded, 'Ask client for concrete examples or measurable criteria.'),
        }))
    : [];

  // Validate missingInformation
  if (!Array.isArray(rawData.missingInformation)) {
    throw new Error('AI response is missing missingInformation array.');
  }
  const missingInformation = rawData.missingInformation
    .filter((item) => item && typeof item === 'object' && typeof item.category === 'string' && item.category.trim())
    .map((item, idx) => ({
      id: `missing-${idx + 1}`,
      category: item.category.trim(),
      status: item.status === 'Partially Provided' ? 'Partially Provided' : 'Missing',
      details: asNonEmptyString(item.details, 'Not provided in the original client request.'),
    }));

  // Validate deliverablesChecklist (must come from confirmed requirements only)
  if (!Array.isArray(rawData.deliverablesChecklist)) {
    throw new Error('AI response is missing deliverablesChecklist array.');
  }
  const deliverablesChecklist = rawData.deliverablesChecklist
    .filter((item) => item && typeof item === 'object' && typeof item.item === 'string' && item.item.trim())
    .map((item, idx) => ({
      id: `deliv-${idx + 1}`,
      item: item.item.trim(),
      basedOnConfirmedPhrase: asNonEmptyString(item.basedOnConfirmedPhrase, 'Confirmed client requirement'),
      completed: Boolean(item.completed),
    }));

  // Validate clientQuestions
  if (!Array.isArray(rawData.clientQuestions)) {
    throw new Error('AI response is missing clientQuestions array.');
  }
  const validPriorities = new Set(['High', 'Medium', 'Low']);
  const clientQuestions = rawData.clientQuestions
    .filter((item) => item && typeof item === 'object' && typeof item.question === 'string' && item.question.trim())
    .map((item, idx) => ({
      id: `q-${idx + 1}`,
      priority: validPriorities.has(item.priority) ? item.priority : 'Medium',
      category: asNonEmptyString(item.category, 'General'),
      question: item.question.trim(),
      reason: asNonEmptyString(item.reason, 'Needed to resolve project ambiguity.'),
    }));

  // Validate finalProjectBrief
  const rawBrief = rawData.finalProjectBrief;
  if (!rawBrief || typeof rawBrief !== 'object') {
    throw new Error('AI response is missing finalProjectBrief object.');
  }
  const finalProjectBrief = {};
  for (const key of REQUIRED_BRIEF_KEYS) {
    finalProjectBrief[key] = asNonEmptyString(rawBrief[key], 'To be confirmed');
  }

  // Enforce Rule 9: never claim ready to begin when important decisions remain unresolved
  const hasUnresolved = missingInformation.length > 0 || unclearRequirements.length > 0;
  const rawReady = rawData.readinessAssessment && typeof rawData.readinessAssessment === 'object'
    ? rawData.readinessAssessment
    : {};
  const readyToBegin = hasUnresolved ? false : Boolean(rawReady.readyToBegin);
  const readinessSummary = hasUnresolved
    ? asNonEmptyString(
        rawReady.summary,
        'Project is not ready to begin yet because key requirements or project details remain unresolved.'
      )
    : asNonEmptyString(rawReady.summary, 'All core project requirements have been confirmed.');

  return {
    originalRequest,
    isRequestTooShort: Boolean(rawData.isRequestTooShort),
    shortRequestGuidance:
      typeof rawData.shortRequestGuidance === 'string' ? rawData.shortRequestGuidance.trim() : '',
    projectOverview,
    confirmedRequirements,
    unclearRequirements,
    vagueTerms,
    missingInformation,
    deliverablesChecklist,
    clientQuestions,
    finalProjectBrief,
    readinessAssessment: {
      readyToBegin,
      summary: readinessSummary,
    },
  };
}
