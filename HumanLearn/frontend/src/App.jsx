import React, { useState } from 'react';
import { Sparkles, Brain, CheckCircle2, ChevronRight, Copy, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [appState, setAppState] = useState('idle'); // idle | simplifying | simplified | generating_questions | questions | evaluating | score
  const [text, setText] = useState('');
  const [level, setLevel] = useState('Student');
  const [error, setError] = useState(null);
  
  // Data states
  const [simplifiedData, setSimplifiedData] = useState(null);
  const [questionsData, setQuestionsData] = useState(null);
  const [answers, setAnswers] = useState(['', '', '']);
  const [scoreData, setScoreData] = useState(null);

  const handleSimplify = async () => {
    if (!text.trim()) return;
    setAppState('simplifying');
    setError(null);
    try {
      const res = await fetch(`${API_URL}/simplify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, level })
      });
      if (!res.ok) throw new Error("Failed to simplify");
      const data = await res.json();
      setSimplifiedData(data);
      setAppState('simplified');
    } catch (err) {
      setError("Something went wrong while simplifying your content. Please try again.");
      setAppState('idle');
    }
  };

  const handleGenerateQuestions = async () => {
    setAppState('generating_questions');
    setError(null);
    try {
      const res = await fetch(`${API_URL}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simplifiedText: simplifiedData.simplifiedText })
      });
      if (!res.ok) throw new Error("Failed to generate questions");
      const data = await res.json();
      setQuestionsData(data);
      setAppState('questions');
    } catch (err) {
      setError("Something went wrong while generating questions. Please try again.");
      setAppState('simplified');
    }
  };

  const handleEvaluate = async () => {
    setAppState('evaluating');
    setError(null);
    try {
      const res = await fetch(`${API_URL}/evaluate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          simplifiedText: simplifiedData.simplifiedText,
          questions: questionsData.questions,
          studentAnswers: answers
        })
      });
      if (!res.ok) throw new Error("Failed to evaluate");
      const data = await res.json();
      setScoreData(data);
      setAppState('score');
    } catch (err) {
      setError("Something went wrong while evaluating. Please try again.");
      setAppState('questions');
    }
  };

  const resetFlow = () => {
    setText('');
    setSimplifiedData(null);
    setQuestionsData(null);
    setAnswers(['', '', '']);
    setScoreData(null);
    setAppState('idle');
  };

  const insertDemo = () => {
    setText("Artificial intelligence represents a transformative technological paradigm capable of augmenting human decision-making through sophisticated computational models.");
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-6 sm:p-10">
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-12">
        <div className="flex items-center gap-2 text-brand-600">
          <BookOpen size={32} strokeWidth={2.5} />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">HumanLearn</h1>
            <p className="text-sm font-medium text-slate-500">Make AI content simple. Make learning yours.</p>
          </div>
        </div>
        <div className="hidden sm:flex text-sm font-semibold text-slate-400 gap-6">
          <span className={['idle', 'simplifying'].includes(appState) ? 'text-brand-600' : ''}>1. Simplify</span>
          <span className={['simplified', 'generating_questions', 'questions'].includes(appState) ? 'text-brand-600' : ''}>2. Understand</span>
          <span className={['evaluating', 'score'].includes(appState) ? 'text-brand-600' : ''}>3. Verify</span>
        </div>
      </header>

      <main className="w-full max-w-4xl flex-1 flex flex-col gap-8">
        
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Step 1: Input */}
        {['idle', 'simplifying'].includes(appState) && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2 mb-8">
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">What are you trying to understand?</h2>
              <p className="text-lg text-slate-600">Paste AI-generated or difficult content and we'll make it easier to understand.</p>
            </div>

            <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/20 transition-all">
              <textarea 
                className="w-full h-64 p-4 text-lg resize-none outline-none text-slate-700 placeholder:text-slate-400 bg-transparent"
                placeholder="Paste your AI-generated or complex text here..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={appState === 'simplifying'}
              />
              <div className="flex justify-between items-center p-2 border-t border-slate-100 mt-2">
                <span className="text-xs font-medium text-slate-400">{text.length} characters</span>
                <button 
                  onClick={insertDemo}
                  disabled={appState === 'simplifying'}
                  className="text-sm font-semibold text-brand-600 hover:text-brand-700 disabled:opacity-50 transition-colors"
                >
                  Try an example
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-slate-700">Simplification Level</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['Beginner', 'Student', 'Technical'].map((l) => (
                  <button
                    key={l}
                    onClick={() => setLevel(l)}
                    disabled={appState === 'simplifying'}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${level === l ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white hover:border-slate-300'} disabled:opacity-50`}
                  >
                    <div className="font-bold text-slate-900 mb-1">{l}</div>
                    <div className="text-sm text-slate-500">
                      {l === 'Beginner' && 'Very simple language, easy for anyone.'}
                      {l === 'Student' && 'Clear college-level language.'}
                      {l === 'Technical' && 'Simple language but keeps key terms.'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-6">
              <button 
                onClick={handleSimplify}
                disabled={appState === 'simplifying' || !text.trim()}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white p-5 rounded-2xl font-bold text-lg transition-all"
              >
                {appState === 'simplifying' ? (
                  <><RefreshCw className="animate-spin w-6 h-6" /> Simplifying complex ideas...</>
                ) : (
                  <>Make It Simple <ChevronRight className="w-6 h-6" /></>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Simplified Result */}
        {['simplified', 'generating_questions'].includes(appState) && simplifiedData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Original */}
              <div className="bg-slate-100 p-6 rounded-2xl border border-slate-200">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Original</h3>
                <p className="text-slate-600 whitespace-pre-wrap">{text}</p>
              </div>
              {/* Simplified */}
              <div className="bg-white p-6 rounded-2xl border-2 border-brand-200 shadow-lg relative">
                <h3 className="text-sm font-bold text-brand-600 uppercase tracking-wider mb-4 flex justify-between items-center">
                  HumanLearn Version
                  <button className="text-slate-400 hover:text-slate-600 transition-colors" title="Copy text" onClick={() => navigator.clipboard.writeText(simplifiedData.simplifiedText)}>
                    <Copy className="w-4 h-4" />
                  </button>
                </h3>
                <p className="text-slate-900 text-lg leading-relaxed whitespace-pre-wrap font-medium">
                  {simplifiedData.simplifiedText}
                </p>
              </div>
            </div>

            {/* Changes Card */}
            {simplifiedData.changes && simplifiedData.changes.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl">
                <h3 className="font-bold text-amber-800 mb-4 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  What changed?
                </h3>
                <ul className="space-y-3">
                  {simplifiedData.changes.map((change, i) => (
                    <li key={i} className="flex gap-3 text-amber-900/80">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
                      <span>{change}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-slate-900 text-white p-8 rounded-3xl text-center space-y-6">
              <Brain className="w-12 h-12 text-brand-400 mx-auto" />
              <div className="space-y-2">
                <h2 className="text-3xl font-bold">Don't just use it. Understand it.</h2>
                <p className="text-slate-400 text-lg">Let's check whether you actually understood the content.</p>
              </div>
              <button 
                onClick={handleGenerateQuestions}
                disabled={appState === 'generating_questions'}
                className="mx-auto inline-flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 disabled:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all"
              >
                {appState === 'generating_questions' ? (
                  <><RefreshCw className="animate-spin w-5 h-5" /> Generating Questions...</>
                ) : (
                  <>Check My Understanding <ChevronRight className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Questions */}
        {['questions', 'evaluating'].includes(appState) && questionsData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="text-center space-y-2 mb-8">
              <h2 className="text-3xl font-bold text-slate-900">Show what you know</h2>
              <p className="text-slate-600">Answer these 3 questions in your own words.</p>
            </div>

            <div className="space-y-6">
              {questionsData.questions.map((q, i) => (
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <h3 className="font-bold text-brand-600 text-sm mb-2 uppercase tracking-wide">Question {i + 1}</h3>
                  <p className="text-lg font-semibold text-slate-800 mb-4">{q}</p>
                  <textarea 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-700 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/20 outline-none transition-all resize-none h-32"
                    placeholder="Type your answer here..."
                    value={answers[i]}
                    onChange={(e) => {
                      const newAnswers = [...answers];
                      newAnswers[i] = e.target.value;
                      setAnswers(newAnswers);
                    }}
                    disabled={appState === 'evaluating'}
                  />
                </div>
              ))}
            </div>

            <button 
              onClick={handleEvaluate}
              disabled={appState === 'evaluating' || answers.some(a => !a.trim())}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white p-5 rounded-2xl font-bold text-lg transition-all"
            >
              {appState === 'evaluating' ? (
                <><RefreshCw className="animate-spin w-6 h-6" /> Evaluating your answers...</>
              ) : (
                <>Evaluate My Understanding <CheckCircle2 className="w-6 h-6" /></>
              )}
            </button>
          </div>
        )}

        {/* Step 4: Score */}
        {appState === 'score' && scoreData && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-400 to-indigo-500"></div>
              
              <h2 className="text-2xl font-bold text-slate-500 mb-6">Your Understanding</h2>
              
              {/* Circular Score (Simulated with simple CSS for now) */}
              <div className="w-40 h-40 mx-auto rounded-full border-8 flex items-center justify-center mb-8 shadow-inner" style={{ borderColor: scoreData.score >= 80 ? '#22c55e' : scoreData.score >= 50 ? '#eab308' : '#ef4444' }}>
                <span className="text-5xl font-black text-slate-800">{scoreData.score}%</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left mb-8">
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                  <h3 className="font-bold text-green-800 mb-3 text-lg">Strong Areas</h3>
                  <ul className="space-y-2">
                    {scoreData.strengths?.map((s, i) => (
                      <li key={i} className="flex gap-2 text-green-700">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-green-600 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-rose-50 p-6 rounded-2xl border border-rose-100">
                  <h3 className="font-bold text-rose-800 mb-3 text-lg">Needs Improvement</h3>
                  <ul className="space-y-2">
                    {scoreData.weakAreas?.map((w, i) => (
                      <li key={i} className="flex gap-2 text-rose-700">
                        <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 text-left">
                <h3 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-500" />
                  Recommendation
                </h3>
                <p className="text-indigo-800 font-medium">{scoreData.recommendation}</p>
              </div>
              
              <div className="mt-10">
                 <button 
                  onClick={resetFlow}
                  className="bg-white border-2 border-slate-200 hover:border-slate-300 text-slate-700 px-8 py-3 rounded-xl font-bold transition-all"
                >
                  Start Over
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
