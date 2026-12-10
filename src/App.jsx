import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import IntroAnimation from './components/IntroAnimation.jsx';
import LandingPage from './components/LandingPage.jsx';
import AuthView from './components/AuthView.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import DashboardHome from './components/DashboardHome.jsx';
import BoardView from './components/BoardView.jsx';
import ProjectInput from './components/ProjectInput.jsx';
import AnalysisReport from './components/AnalysisReport.jsx';
import ProfileSettings from './components/ProfileSettings.jsx';
import ConfirmModal from './components/ConfirmModal.jsx';
import Toast from './components/Toast.jsx';
import {
  checkApiHealth,
  getCurrentUser,
  logoutUser,
  fetchUserBriefs,
  createUserBrief,
  updateUserBrief,
  deleteUserBrief,
  analyzeProjectRequest,
  updateProjectAnalysis,
} from './utils/api.js';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  // 'landing' | 'auth' | 'dashboard'
  const [appMode, setAppMode] = useState('landing');
  const [authInitialMode, setAuthInitialMode] = useState('login');
  const [pendingViewAfterAuth, setPendingViewAfterAuth] = useState('overview');

  // 'overview' | 'new-analysis' | 'saved-projects' | 'board' | 'report' | 'profile'
  const [dashboardView, setDashboardView] = useState('overview');

  const [user, setUser] = useState(null);
  const [authInitialized, setAuthInitialized] = useState(false);

  const [savedProjects, setSavedProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [activeProject, setActiveProject] = useState(null);
  const [accumulatedNotes, setAccumulatedNotes] = useState([]);

  const [isAnalysing, setIsAnalysing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [analysisError, setAnalysisError] = useState('');
  const [apiHealth, setApiHealth] = useState({
    ok: true,
    apiKeyConfigured: true,
    unreachable: false,
  });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadUserBriefs = useCallback(
    async ({ search = '', status = 'all' } = {}) => {
      setIsLoadingProjects(true);
      try {
        const briefs = await fetchUserBriefs({ search, status });
        setSavedProjects(briefs);
      } catch (err) {
        if (err.code === 'UNAUTHORIZED') {
          setUser(null);
          setSavedProjects([]);
          setActiveProject(null);
          setAppMode('auth');
          return;
        }
        showToast('error', err.message || 'Failed to load saved briefs.');
      } finally {
        setIsLoadingProjects(false);
      }
    },
    [showToast]
  );

  // Check backend health & restore session cookie on initial load
  useEffect(() => {
    let mounted = true;
    Promise.all([checkApiHealth(), getCurrentUser().catch(() => null)])
      .then(([health, currentUser]) => {
        if (!mounted) return;
        setApiHealth(health);
        setUser(currentUser);
        setAuthInitialized(true);
        if (currentUser) {
          loadUserBriefs();
        }
      })
      .catch(() => {
        if (!mounted) return;
        setAuthInitialized(true);
      });

    return () => {
      mounted = false;
    };
  }, [loadUserBriefs]);

  // Re-query backend briefs when search or status filter changes
  useEffect(() => {
    if (!user?.id) return;
    const timer = setTimeout(() => {
      loadUserBriefs({ search: searchQuery, status: statusFilter });
    }, 250);
    return () => clearTimeout(timer);
  }, [user?.id, searchQuery, statusFilter, loadUserBriefs]);

  const openProtectedWorkspace = (targetView = 'overview', authMode = 'login') => {
    if (!user) {
      setPendingViewAfterAuth(targetView);
      setAuthInitialMode(authMode);
      setAppMode('auth');
      return;
    }
    setAnalysisError('');
    setAppMode('dashboard');
    setDashboardView(targetView);
    checkApiHealth().then(setApiHealth);
  };

  const handleAuthSuccess = async (authenticatedUser) => {
    setUser(authenticatedUser);
    await loadUserBriefs({ search: searchQuery, status: statusFilter });
    setAppMode('dashboard');
    setDashboardView(pendingViewAfterAuth || 'overview');
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear client state even if server call fails
    }
    setUser(null);
    setSavedProjects([]);
    setActiveProject(null);
    setAccumulatedNotes([]);
    setAppMode('landing');
    showToast('info', 'You have been logged out.');
  };

  const handleAnalyse = async (clientRequest) => {
    if (!user) {
      openProtectedWorkspace('new-analysis', 'login');
      return;
    }

    setIsAnalysing(true);
    setAnalysisError('');
    try {
      const analysis = await analyzeProjectRequest(clientRequest);
      const { brief, totalAnalysesCount } = await createUserBrief(analysis);

      if (typeof totalAnalysesCount === 'number') {
        setUser((prev) => (prev ? { ...prev, totalAnalysesCount } : prev));
      }

      setSavedProjects((prev) => [brief, ...prev.filter((p) => p.id !== brief.id)]);
      setActiveProject(brief);
      setAccumulatedNotes([]);
      setDashboardView('report');
      showToast('success', 'Project analysis complete and saved to your account.');
    } catch (err) {
      if (err.code === 'UNAUTHORIZED') {
        setUser(null);
        setAppMode('auth');
        showToast('error', 'Your session expired. Please log in again.');
        return;
      }
      setAnalysisError(err.message || 'Failed to analyse project request.');
      if (err.code === 'MISSING_API_KEY') {
        setApiHealth((prev) => ({ ...prev, apiKeyConfigured: false }));
      }
    } finally {
      setIsAnalysing(false);
    }
  };

  const persistUpdatedAnalysis = async (updatedAnalysis) => {
    if (!activeProject || !user) return null;
    const saved = await updateUserBrief(activeProject.id, updatedAnalysis);
    setSavedProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
    setActiveProject(saved);
    return saved;
  };

  const handleUpdateAnalysisWithClarifications = async ({ newInformation, resolvedItems }) => {
    if (!activeProject || !user) return false;
    setIsUpdating(true);
    try {
      const nextNotes = newInformation ? [...accumulatedNotes, newInformation] : accumulatedNotes;
      const combinedNotes = nextNotes.join('\n\n');

      const updatedAnalysis = await updateProjectAnalysis({
        originalRequest: activeProject.analysis.originalRequest,
        newInformation: combinedNotes,
        resolvedItems,
        existingChecklist: activeProject.analysis.deliverablesChecklist || [],
      });

      await persistUpdatedAnalysis(updatedAnalysis);
      setAccumulatedNotes(nextNotes);
      showToast('success', 'Analysis updated and saved.');
      return true;
    } catch (err) {
      showToast('error', err.message || 'Failed to update analysis.');
      return false;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRegenerateAnalysis = async () => {
    if (!activeProject || !user) return;
    setIsUpdating(true);
    try {
      const original = activeProject.analysis.originalRequest;
      const updatedAnalysis =
        accumulatedNotes.length > 0
          ? await updateProjectAnalysis({
              originalRequest: original,
              newInformation: accumulatedNotes.join('\n\n'),
              resolvedItems: [],
              existingChecklist: activeProject.analysis.deliverablesChecklist || [],
            })
          : await analyzeProjectRequest(original);

      await persistUpdatedAnalysis(updatedAnalysis);
      showToast('success', 'Project analysis regenerated and saved.');
    } catch (err) {
      showToast('error', err.message || 'Failed to regenerate analysis.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSaveProject = async () => {
    if (!activeProject || !user) return;
    try {
      await persistUpdatedAnalysis(activeProject.analysis);
      showToast('success', 'Project brief saved.');
    } catch (err) {
      showToast('error', err.message || 'Failed to save project brief.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !user) return;
    const targetId = deleteTarget.id;
    setDeleteTarget(null);
    try {
      await deleteUserBrief(targetId);
      setSavedProjects((prev) => prev.filter((p) => p.id !== targetId));
      if (activeProject?.id === targetId) {
        setActiveProject(null);
        setDashboardView('overview');
      }
      showToast('info', 'Saved project deleted.');
    } catch (err) {
      showToast('error', err.message || 'Failed to delete project.');
    }
  };

  const mutateAndPersistActiveBrief = (mutator) => {
    if (!activeProject || !user) return;
    const nextProject = mutator(activeProject);
    setActiveProject(nextProject);
    setSavedProjects((prev) => prev.map((p) => (p.id === nextProject.id ? nextProject : p)));

    updateUserBrief(nextProject.id, nextProject.analysis)
      .then((saved) => {
        setActiveProject(saved);
        setSavedProjects((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
      })
      .catch((err) => {
        showToast('error', err.message || 'Failed to save brief changes.');
      });
  };

  const handleEditBriefFields = (nextOverview, nextBrief) => {
    mutateAndPersistActiveBrief((prev) => ({
      ...prev,
      analysis: {
        ...prev.analysis,
        projectOverview: nextOverview,
        finalProjectBrief: nextBrief,
      },
    }));
  };

  const handleToggleDeliverable = (itemId) => {
    mutateAndPersistActiveBrief((prev) => ({
      ...prev,
      analysis: {
        ...prev.analysis,
        deliverablesChecklist: (prev.analysis.deliverablesChecklist || []).map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        ),
      },
    }));
  };

  const handleAddDeliverableItem = (text) => {
    mutateAndPersistActiveBrief((prev) => ({
      ...prev,
      analysis: {
        ...prev.analysis,
        deliverablesChecklist: [
          ...(prev.analysis.deliverablesChecklist || []),
          {
            id: `deliv-manual-${Date.now()}`,
            item: text,
            basedOnConfirmedPhrase: 'Added manually by user',
            completed: false,
          },
        ],
      },
    }));
    showToast('success', 'Deliverable saved.');
  };

  const handleGenerateUpdatedChecklist = () => {
    if (!activeProject) return;
    const confirmed = activeProject.analysis.confirmedRequirements || [];
    const existing = activeProject.analysis.deliverablesChecklist || [];
    const existingItemsLower = new Set(existing.map((e) => e.item.toLowerCase().trim()));

    const additions = confirmed
      .filter((c) => !existingItemsLower.has(c.requirement.toLowerCase().trim()))
      .map((c, idx) => ({
        id: `deliv-sync-${Date.now()}-${idx}`,
        item: c.requirement,
        basedOnConfirmedPhrase: c.supportingPhrase || 'Confirmed requirement',
        completed: false,
      }));

    if (additions.length === 0) {
      showToast('info', 'Deliverables checklist is already in sync with confirmed requirements.');
      return;
    }

    mutateAndPersistActiveBrief((prev) => ({
      ...prev,
      analysis: {
        ...prev.analysis,
        deliverablesChecklist: [...existing, ...additions],
      },
    }));
    showToast('success', `Added ${additions.length} confirmed item(s) to checklist.`);
  };

  if (!authInitialized) {
    return (
      <>
        {showIntro && <IntroAnimation onComplete={() => setShowIntro(false)} />}
        <div className="min-h-screen bg-[#081028] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-7 w-7 text-[#CB3CFF] animate-spin" />
          <p className="text-sm font-semibold text-[#AEB9E1]">Restoring your BriefReady session...</p>
        </div>
      </>
    );
  }

  const userDisplayName = user?.fullName || user?.email || '';
  const totalAnalyzedCount = Math.max(user?.totalAnalysesCount || 0, savedProjects.length);
  const shouldShowAuth = appMode === 'auth' || (appMode === 'dashboard' && !user);

  return (
    <>
      {showIntro && <IntroAnimation onComplete={() => setShowIntro(false)} />}

      <motion.div
        initial={false}
        animate={{ scale: showIntro ? 0.94 : 1 }}
        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="min-h-screen origin-center"
      >
        {appMode === 'landing' && (
          <LandingPage
            isAuthenticated={Boolean(user)}
            userDisplayName={userDisplayName}
            onReplayIntro={() => setShowIntro(true)}
            onGenerateBrief={() => openProtectedWorkspace('new-analysis', 'signup')}
            onExploreWorkspace={() => openProtectedWorkspace('overview', 'login')}
            onLoginClick={() => {
              setPendingViewAfterAuth('overview');
              setAuthInitialMode('login');
              setAppMode('auth');
            }}
            onSignUpClick={() => {
              setPendingViewAfterAuth('overview');
              setAuthInitialMode('signup');
              setAppMode('auth');
            }}
            onLogoutClick={handleSignOut}
          />
        )}

      {shouldShowAuth && (
        <AuthView
          key={authInitialMode}
          initialMode={authInitialMode}
          onAuthSuccess={handleAuthSuccess}
          onBackToHome={() => setAppMode('landing')}
          onNotify={showToast}
        />
      )}

      {appMode === 'dashboard' && user && (
        <DashboardLayout
          activeView={dashboardView}
          onNavigate={(view) => {
            setAnalysisError('');
            setDashboardView(view);
          }}
          savedProjects={savedProjects}
          selectedProjectId={activeProject?.id}
          onSelectProject={(project) => {
            setActiveProject(project);
            setAccumulatedNotes([]);
            setDashboardView('report');
          }}
          onRequestDeleteProject={(project) => setDeleteTarget(project)}
          onBackToLanding={() => setAppMode('landing')}
          apiHealth={apiHealth}
          user={user}
          onSignOut={handleSignOut}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        >
          {dashboardView === 'overview' && (
            <DashboardHome
              savedProjects={savedProjects}
              totalAnalyzedCount={totalAnalyzedCount}
              userDisplayName={userDisplayName}
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              isLoadingProjects={isLoadingProjects}
              onSearchChange={setSearchQuery}
              onStatusFilterChange={setStatusFilter}
              onNewAnalysis={() => setDashboardView('new-analysis')}
              onOpenProject={(project) => {
                setActiveProject(project);
                setAccumulatedNotes([]);
                setDashboardView('report');
              }}
              onDeleteProject={(project) => setDeleteTarget(project)}
              onViewAllSaved={() => setDashboardView('saved-projects')}
              onOpenBoard={() => setDashboardView('board')}
            />
          )}

          {dashboardView === 'board' && (
            <BoardView
              savedProjects={savedProjects}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onNewAnalysis={() => setDashboardView('new-analysis')}
              onOpenProject={(project) => {
                setActiveProject(project);
                setAccumulatedNotes([]);
                setDashboardView('report');
              }}
              onDeleteProject={(project) => setDeleteTarget(project)}
            />
          )}

          {dashboardView === 'saved-projects' && (
            <DashboardHome
              savedProjects={savedProjects}
              totalAnalyzedCount={totalAnalyzedCount}
              userDisplayName={userDisplayName}
              searchQuery={searchQuery}
              statusFilter={statusFilter}
              isLoadingProjects={isLoadingProjects}
              onSearchChange={setSearchQuery}
              onStatusFilterChange={setStatusFilter}
              showAllSaved
              onNewAnalysis={() => setDashboardView('new-analysis')}
              onOpenProject={(project) => {
                setActiveProject(project);
                setAccumulatedNotes([]);
                setDashboardView('report');
              }}
              onDeleteProject={(project) => setDeleteTarget(project)}
            />
          )}

          {dashboardView === 'new-analysis' && (
            <ProjectInput
              onAnalyse={handleAnalyse}
              isLoading={isAnalysing}
              errorMessage={analysisError}
              onClearError={() => setAnalysisError('')}
            />
          )}

          {dashboardView === 'report' && activeProject && (
            <AnalysisReport
              project={activeProject}
              isSaved={Boolean(activeProject.id)}
              isUpdating={isUpdating}
              onSaveProject={handleSaveProject}
              onDeleteProject={(project) => setDeleteTarget(project)}
              onUpdateProjectAnalysis={handleUpdateAnalysisWithClarifications}
              onRegenerateAnalysis={handleRegenerateAnalysis}
              onEditBriefFields={handleEditBriefFields}
              onToggleDeliverable={handleToggleDeliverable}
              onAddDeliverableItem={handleAddDeliverableItem}
              onGenerateUpdatedChecklist={handleGenerateUpdatedChecklist}
              onNotify={showToast}
            />
          )}

          {dashboardView === 'profile' && (
            <ProfileSettings
              user={user}
              onUserUpdated={(updated) => setUser(updated)}
              onSignOut={handleSignOut}
              onNotify={showToast}
            />
          )}
        </DashboardLayout>
      )}
      </motion.div>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Saved Project?"
        message={`Are you sure you want to delete "${
          deleteTarget?.analysis?.projectOverview?.projectName || 'this project brief'
        }"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
