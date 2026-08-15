import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

import { simplifyText, generateQuestions, evaluateAnswers } from './api/client';
import { useActiveSection } from './hooks/useActiveSection';
import LineSidebar from './components/LineSidebar/LineSidebar';
import MobileNav from './components/MobileNav/MobileNav';
import HeroSection from './sections/HeroSection';
import HowItWorksSection from './sections/HowItWorksSection';
import WorkspaceSection from './sections/WorkspaceSection';
import ResultsSection from './sections/ResultsSection';
import QuestionsSection from './sections/QuestionsSection';
import ScoreSection from './sections/ScoreSection';

const EXAMPLE_TEXT =
  'Artificial intelligence refers to the simulation of human intelligence processes by machines, particularly computer systems. These processes include learning, reasoning, problem-solving, perception and language understanding. Specific applications include expert systems, natural language processing, speech recognition, and machine vision.';

const NAV_SECTIONS = [
  { id: 'hero', label: '01', name: 'Overview' },
  { id: 'workspace-section', label: '02', name: 'Simplify' },
  { id: 'questions-section', label: '03', name: 'Understand' },
  { id: 'score-section', label: '04', name: 'Results' },
];

/**
 * App — Root state container and section orchestrator.
 *
 * Manages the full single-page demo flow:
 * idle → simplifying → simplified → generating_questions → questions → evaluating → score
 *
 * Requirements: 13.1, 13.2
 */
export default function App() {
  // --- State ---
  const [appState, setAppState] = useState('idle');
  const [text, setText] = useState('');
  const [level, setLevel] = useState('Student');
  const [error, setError] = useState(null);

  const [simplifiedData, setSimplifiedData] = useState(null);
  const [questionsData, setQuestionsData] = useState(null);
  const [answers, setAnswers] = useState(['', '', '']);
  const [scoreData, setScoreData] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // --- Active section tracking for navigation ---
  const activeSection = useActiveSection(['hero', 'workspace-section', 'questions-section', 'score-section']);

  // --- Helpers ---
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNavigate = (id) => {
    scrollToSection(id);
  };

  // --- Handlers ---
  const handleSimplify = async () => {
    const nonWhitespace = text.replace(/\s/g, '').length;
    if (nonWhitespace < 10) return;

    setAppState('simplifying');
    setError(null);

    try {
      const data = await simplifyText(text, level);
      setSimplifiedData(data);
      setAppState('simplified');
      setTimeout(() => scrollToSection('results-section'), 100);
    } catch (err) {
      setError(
        err.message || 'Something went wrong while simplifying your content. Please try again.'
      );
      setAppState('idle');
    }
  };

  const handleGenerateQuestions = async () => {
    setAppState('generating_questions');
    setError(null);

    try {
      const data = await generateQuestions(simplifiedData.simplifiedText);
      setQuestionsData(data);
      setAnswers(['', '', '']);
      setCurrentQuestionIndex(0);
      setAppState('questions');
      setTimeout(() => scrollToSection('questions-section'), 100);
    } catch (err) {
      setError(
        err.message || 'Something went wrong while generating questions. Please try again.'
      );
      setAppState('simplified');
    }
  };

  const handleEvaluate = async () => {
    setAppState('evaluating');
    setError(null);

    try {
      const data = await evaluateAnswers(
        simplifiedData.simplifiedText,
        questionsData.questions,
        answers
      );
      setScoreData(data);
      setAppState('score');
      setTimeout(() => scrollToSection('score-section'), 100);
    } catch (err) {
      setError(
        err.message || 'Something went wrong while evaluating your answers. Please try again.'
      );
      setAppState('questions');
    }
  };

  const handleStartOver = () => {
    setText('');
    setLevel('Student');
    setSimplifiedData(null);
    setQuestionsData(null);
    setAnswers(['', '', '']);
    setScoreData(null);
    setCurrentQuestionIndex(0);
    setAppState('idle');
    setError(null);
    setTimeout(() => scrollToSection('workspace-section'), 100);
  };

  const handleTryExample = () => {
    setText(EXAMPLE_TEXT);
    setTimeout(() => scrollToSection('workspace-section'), 100);
  };

  // --- Render ---
  return (
    <div className="min-h-screen bg-grid-pattern relative">
      {/* Navigation */}
      <LineSidebar
        sections={NAV_SECTIONS}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />
      <MobileNav
        sections={NAV_SECTIONS}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      {/* Error Notification */}
      {error && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-2xl">
          <div className="glass-card bg-red-950/60 border-red-500/30 p-4 rounded-2xl flex items-center gap-3 shadow-[0_0_20px_rgba(239,68,68,0.15)]">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" aria-hidden="true" />
            <p className="text-sm font-medium text-red-200 flex-1">{error}</p>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-red-300 hover:text-red-100 transition-colors p-1 rounded cursor-pointer"
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <HeroSection
        onStartLearning={() => scrollToSection('workspace-section')}
        onTryExample={handleTryExample}
      />

      {/* How It Works Section */}
      <HowItWorksSection />

      {/* Workspace Section — visible in idle or simplifying states */}
      {['idle', 'simplifying'].includes(appState) && (
        <WorkspaceSection
          text={text}
          setText={setText}
          level={level}
          setLevel={setLevel}
          onSimplify={handleSimplify}
          isSimplifying={appState === 'simplifying'}
          onTryExample={handleTryExample}
        />
      )}

      {/* Results Section — visible after successful simplification */}
      {['simplified', 'generating_questions'].includes(appState) && simplifiedData && (
        <ResultsSection
          originalText={text}
          simplifiedData={simplifiedData}
          onCheckUnderstanding={handleGenerateQuestions}
          isGeneratingQuestions={appState === 'generating_questions'}
        />
      )}

      {/* Questions Section — visible when questions are ready */}
      {['questions', 'evaluating'].includes(appState) && questionsData && (
        <QuestionsSection
          questions={questionsData.questions}
          answers={answers}
          setAnswers={setAnswers}
          currentIndex={currentQuestionIndex}
          setCurrentIndex={setCurrentQuestionIndex}
          onSubmit={handleEvaluate}
          isEvaluating={appState === 'evaluating'}
        />
      )}

      {/* Score Section — visible after evaluation */}
      {appState === 'score' && scoreData && (
        <ScoreSection
          scoreData={scoreData}
          simplifiedText={simplifiedData?.simplifiedText}
          onStartOver={handleStartOver}
        />
      )}
    </div>
  );
}
