'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle, XCircle, Star, BookOpen, Award, Clock, Moon, Sun, Download, Home, Sparkles, Brain, Zap } from 'lucide-react';
import { preAssessmentAPI } from '@/services/api';

// AI Question Generation Service
const generateAIQuestions = async (category, difficulty, count = 3) => {
  try {
    const response = await fetch('/api/generate-questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, difficulty, count })
    });
    if (response.ok) {
      const data = await response.json();
      return data.questions || [];
    }
  } catch (error) {
    console.error('AI question generation failed:', error);
  }
  return [];
};

// Load questions from JSON file
const loadGrammarQuestions = async () => {
  try {
    const response = await fetch('/grammar-assessment-questions.json');
    const data = await response.json();
    return data.levels;
  } catch (error) {
    console.error('Failed to load grammar questions:', error);
    return null;
  }
};

// Shuffle array function
const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export default function GrammarTestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [aiQuestionsEnabled, setAiQuestionsEnabled] = useState(true);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiQuestions, setAiQuestions] = useState([]);
  const [testStarted, setTestStarted] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [questions, setQuestions] = useState([]);
  const [testCompleted, setTestCompleted] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [results, setResults] = useState(null);
  const [startTime, setStartTime] = useState(null);

  // UI Enhancement States
  const [darkMode, setDarkMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const bgColor = darkMode ? '#1a1a2e' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#16213e' : 'white';
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';

  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved) setDarkMode(JSON.parse(saved));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token') || localStorage.getItem('token');
    }
    return null;
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = getAuthToken();
      if (!token) { router.push('/login'); return; }
      setLoading(false);
    };
    checkAuth();
  }, [router]);

  // ─── START TEST: Load ALL levels, shuffle together ───
  const handleStartTest = async () => {
    setLoadingAI(true);

    try {
      console.log('📚 Loading grammar questions from ALL levels...');
      const grammarData = await loadGrammarQuestions();

      let allQuestions = [];

      if (grammarData) {
        // Collect questions from EVERY difficulty level
        const levels = ['easy', 'medium', 'hard'];
        levels.forEach(lvl => {
          if (grammarData[lvl] && grammarData[lvl].questions) {
            const levelQs = grammarData[lvl].questions.map(q => ({
              ...q,
              category: q.topic.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            }));
            allQuestions = [...allQuestions, ...levelQs];
          }
        });

        // Shuffle all questions from all levels together
        allQuestions = shuffleArray(allQuestions);
        console.log(`✅ Loaded ${allQuestions.length} questions from all levels (mixed)`);
        setQuestions(allQuestions);

        // Supplement with AI questions from random difficulties
        if (aiQuestionsEnabled) {
          console.log('🤖 Generating additional AI questions...');
          const randomDiffs = ['easy', 'medium', 'hard'];
          const randomDiff = randomDiffs[Math.floor(Math.random() * randomDiffs.length)];
          const aiQs = await generateAIQuestions('grammar', randomDiff, 5);

          if (aiQs.length > 0) {
            const combined = shuffleArray([...allQuestions, ...aiQs]);
            setQuestions(combined);
            setAiQuestions(aiQs);
            console.log(`📝 Total: ${combined.length} questions (${allQuestions.length} JSON + ${aiQs.length} AI)`);
          }
        }
      } else {
        console.log('⚠️ JSON load failed, trying AI fallback...');
        const aiQs = await generateAIQuestions('grammar', 'medium', 15);
        if (aiQs.length > 0) {
          setQuestions(shuffleArray(aiQs));
          setAiQuestions(aiQs);
        } else {
          throw new Error('No questions available');
        }
      }
    } catch (error) {
      console.error('❌ Failed to load questions:', error);
      alert('Failed to load questions. Please try again.');
      setLoadingAI(false);
      return;
    }

    setLoadingAI(false);
    setTestStarted(true);
    setStartTime(Date.now());
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setShowExplanation(false);
  };

  const handleAnswerSelect = (answerIndex) => {
    setSelectedAnswers({ ...selectedAnswers, [currentQuestionIndex]: answerIndex });
    setShowExplanation(false);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setShowExplanation(false);
    } else {
      calculateResults();
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setShowExplanation(false);
    }
  };

  const calculateResults = async () => {
    let correct = 0;
    const detailedResults = [];

    questions.forEach((question, index) => {
      const userAnswer = selectedAnswers[index];
      const isCorrect = userAnswer === question.correctAnswer;
      if (isCorrect) correct++;
      detailedResults.push({
        question: question.question,
        category: question.category,
        userAnswer: userAnswer !== undefined ? question.options[userAnswer] : 'Not answered',
        correctAnswer: question.options[question.correctAnswer],
        isCorrect,
        explanation: question.explanation,
        isAI: question.isAI || false
      });
    });

    const percentage = Math.round((correct / questions.length) * 100);
    setResults({ correct, total: questions.length, percentage, detailedResults });
    setTestCompleted(true);

    // Save results
    try {
      const apiData = {
        skill_type: 'grammar',
        score: percentage,
        total_questions: questions.length,
        correct_answers: correct,
        time_spent: Math.floor((Date.now() - startTime) / 1000),
        metrics: { difficulty: 'mixed', ai_questions_used: aiQuestionsEnabled },
        detailed_results: detailedResults.map(r => ({
          question: r.question, user_answer: r.userAnswer,
          correct_answer: r.correctAnswer, is_correct: r.isCorrect
        })),
        feedback: {}
      };
      const apiResponse = await preAssessmentAPI.saveSkillResult(apiData);
      if (apiResponse.success) console.log('✅ Grammar result saved!', apiResponse);
    } catch (apiError) {
      console.error('⚠️ API save failed:', apiError);
    }

    // Backup to localStorage
    const token = getAuthToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.user_id || payload.sub || payload.id;
        if (userId) {
          const progressKey = `assessment_progress_${userId}`;
          const scoresKey = `assessment_scores_${userId}`;
          const currentProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
          const currentScores = JSON.parse(localStorage.getItem(scoresKey) || '{}');
          currentProgress['grammar'] = true;
          currentScores['grammar'] = percentage;
          localStorage.setItem(progressKey, JSON.stringify(currentProgress));
          localStorage.setItem(scoresKey, JSON.stringify(currentScores));
        }
      } catch (error) { console.error('❌ LocalStorage save error:', error); }
    }
  };

  const exportResults = () => {
    if (!results) return;
    const exportData = {
      test: 'Grammar', difficulty: 'mixed (all levels)',
      score: results.percentage, correctAnswers: results.correct,
      totalQuestions: results.total, detailedResults: results.detailedResults,
      aiQuestionsUsed: aiQuestionsEnabled, exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `grammar-test-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackClick = () => {
    if (testStarted && !testCompleted) { setShowExitConfirm(true); }
    else if (testCompleted) {
      setTestStarted(false); setTestCompleted(false); setCurrentQuestionIndex(0);
      setSelectedAnswers({}); setResults(null); setShowReview(false); setShowExplanation(false);
    } else { router.push('/pre-assessment'); }
  };

  const confirmExit = () => {
    setShowExitConfirm(false); setTestStarted(false); setTestCompleted(false);
    setCurrentQuestionIndex(0); setSelectedAnswers({}); setQuestions([]);
    setResults(null); setShowReview(false); setShowExplanation(false);
  };

  const getBackButtonText = () => {
    if (testStarted && !testCompleted) return 'Exit Test';
    if (testCompleted) return 'New Test';
    return 'Back';
  };

  // ─── EXIT MODAL ───
  const ExitConfirmModal = () => {
    if (!showExitConfirm) return null;
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(5px)'
      }}>
        <div style={{
          background: cardBg, borderRadius: 20, padding: 40, maxWidth: 450, width: '90%',
          textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
        }}>
          <div style={{ fontSize: 60, marginBottom: 20 }}>⚠️</div>
          <h3 style={{ fontSize: 24, fontWeight: 'bold', color: textColor, marginBottom: 15 }}>Exit Test?</h3>
          <p style={{ fontSize: 16, color: mutedText, marginBottom: 30, lineHeight: 1.6 }}>
            Your progress will be lost if you exit now. Are you sure?
          </p>
          <div style={{ display: 'flex', gap: 15, justifyContent: 'center' }}>
            <button onClick={() => setShowExitConfirm(false)} style={{
              padding: '14px 30px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb',
              color: textColor, border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: 'pointer'
            }}>Continue Test</button>
            <button onClick={confirmExit} style={{
              padding: '14px 30px', background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              color: 'white', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 600,
              cursor: 'pointer', boxShadow: '0 4px 15px rgba(239,68,68,0.4)'
            }}>Exit Test</button>
          </div>
        </div>
      </div>
    );
  };

  // ─── NAVBAR ───
  const NavBar = () => (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: darkMode ? 'rgba(22,33,62,0.95)' : 'rgba(255,255,255,0.1)',
      backdropFilter: 'blur(10px)',
      borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)'}`,
      padding: '15px 30px', display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', flexWrap: 'wrap', gap: 15
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: 10 }}>
          📖 Grammar Test
        </h2>
        <div style={{
          padding: '6px 14px', background: darkMode ? 'rgba(102,126,234,0.2)' : 'rgba(255,255,255,0.2)',
          borderRadius: 8, fontSize: 14, color: darkMode ? '#a5b4fc' : '#fff', fontWeight: 600
        }}>
          {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <button onClick={toggleDarkMode} style={{
          padding: 10, background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)',
          border: 'none', borderRadius: 10, color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button onClick={handleBackClick} style={{
          padding: '10px 16px', background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)',
          border: 'none', borderRadius: 10, color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600
        }}>
          <ArrowLeft size={18} />{getBackButtonText()}
        </button>
        {testCompleted && (
          <button onClick={exportResults} style={{
            padding: '10px 16px', background: darkMode ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.2)',
            border: 'none', borderRadius: 10, color: darkMode ? '#34d399' : '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 600
          }}>
            <Download size={18} />Export
          </button>
        )}
        <button onClick={() => router.push('/')} style={{
          padding: 10, background: darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)',
          border: 'none', borderRadius: 10, color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Home size={20} />
        </button>
      </div>
    </nav>
  );

  // ─── LOADING ───
  if (loading || loadingAI) {
    return (
      <div style={{
        minHeight: '100vh', background: bgColor, display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <div style={{
          textAlign: 'center', background: cardBg, borderRadius: 24, padding: 64,
          boxShadow: darkMode ? '0 25px 50px rgba(0,0,0,0.5)' : '0 25px 50px rgba(0,0,0,0.25)',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
        }}>
          <div style={{ fontSize: 80, marginBottom: 24 }}>{loadingAI ? '🤖' : '📖'}</div>
          <div style={{ fontSize: 24, fontWeight: 'bold', color: textColor }}>
            {loadingAI ? 'Preparing Questions...' : 'Loading...'}
          </div>
          {loadingAI && (
            <div style={{ fontSize: 16, color: mutedText, marginTop: 12 }}>
              Mixing questions from all levels ✨
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── TEST INTERFACE ───
  if (testStarted && !testCompleted) {
    const currentQuestion = questions[currentQuestionIndex];
    const selectedAnswer = selectedAnswers[currentQuestionIndex];

    return (
      <div style={{
        minHeight: '100vh', background: bgColor, paddingTop: 80, paddingBottom: 48,
        paddingLeft: 16, paddingRight: 16, fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <NavBar />
        <ExitConfirmModal />

        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          {/* Progress */}
          <div style={{
            background: cardBg, borderRadius: 16, padding: 24, marginBottom: 32,
            boxShadow: darkMode ? '0 10px 15px rgba(0,0,0,0.3)' : '0 10px 15px rgba(0,0,0,0.1)',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span style={{ color: textColor, fontWeight: 600 }}>
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <span style={{ color: mutedText }}>
                {Math.round(((currentQuestionIndex + 1) / questions.length) * 100)}% Complete
              </span>
            </div>
            <div style={{
              width: '100%', height: 8, background: darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB',
              borderRadius: 4, overflow: 'hidden'
            }}>
              <div style={{
                width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                height: '100%', background: '#F59E0B', transition: 'width 0.3s ease'
              }} />
            </div>
          </div>

          {/* Question Card */}
          <div style={{
            background: cardBg, borderRadius: 24, padding: 40, marginBottom: 32,
            boxShadow: darkMode ? '0 25px 50px rgba(0,0,0,0.5)' : '0 25px 50px rgba(0,0,0,0.25)',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{ marginBottom: 24 }}>
              <span style={{
                background: 'rgba(245,158,11,0.1)', color: '#F59E0B',
                padding: '8px 16px', borderRadius: 20, fontSize: 14, fontWeight: 600
              }}>
                {currentQuestion.category}
              </span>
            </div>

            <h2 style={{
              fontSize: 24, fontWeight: 'bold', color: textColor, marginBottom: 32, lineHeight: 1.4
            }}>
              {currentQuestion.question}
            </h2>

            <div style={{ display: 'grid', gap: 16 }}>
              {currentQuestion.options.map((option, index) => (
                <button key={index} onClick={() => handleAnswerSelect(index)} style={{
                  padding: 20, borderRadius: 16, textAlign: 'left', fontSize: 16, color: textColor, cursor: 'pointer',
                  transition: 'all 0.2s',
                  border: selectedAnswer === index
                    ? '3px solid #F59E0B'
                    : `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB'}`,
                  background: selectedAnswer === index
                    ? (darkMode ? 'rgba(245,158,11,0.2)' : '#FEF3C7')
                    : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'),
                  fontWeight: selectedAnswer === index ? 600 : 400
                }}>
                  <span style={{ marginRight: 12, fontWeight: 'bold' }}>{String.fromCharCode(65 + index)}.</span>
                  {option}
                </button>
              ))}
            </div>

            {showExplanation && (
              <div style={{
                marginTop: 24, padding: 20, borderRadius: 16,
                background: darkMode ? 'rgba(59,130,246,0.1)' : '#EFF6FF',
                border: '2px solid rgba(59,130,246,0.3)'
              }}>
                <h4 style={{ color: '#3B82F6', marginBottom: 8, fontSize: 16, fontWeight: 600 }}>💡 Explanation:</h4>
                <p style={{ color: textColor, margin: 0, lineHeight: 1.5 }}>{currentQuestion.explanation}</p>
              </div>
            )}
          </div>

          {/* Nav Buttons */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'space-between' }}>
            <button onClick={handlePrevious} disabled={currentQuestionIndex === 0} style={{
              padding: '16px 24px', borderRadius: 12, fontSize: 16, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 8, cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer',
              background: currentQuestionIndex === 0 ? (darkMode ? 'rgba(255,255,255,0.05)' : '#F3F4F6') : (darkMode ? 'rgba(255,255,255,0.1)' : 'white'),
              color: currentQuestionIndex === 0 ? mutedText : textColor,
              border: `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB'}`
            }}>
              <ArrowLeft size={20} />Previous
            </button>
            <button onClick={handleNext} disabled={selectedAnswer === undefined} style={{
              padding: '16px 24px', borderRadius: 12, fontSize: 16, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 8, border: 'none',
              cursor: selectedAnswer === undefined ? 'not-allowed' : 'pointer',
              background: selectedAnswer === undefined
                ? (darkMode ? 'rgba(255,255,255,0.05)' : '#F3F4F6')
                : 'linear-gradient(135deg, #F59E0B, #D97706)',
              color: selectedAnswer === undefined ? mutedText : 'white'
            }}>
              {currentQuestionIndex === questions.length - 1 ? 'Finish Test' : 'Next'}
              {currentQuestionIndex !== questions.length - 1 && <ArrowLeft size={20} style={{ transform: 'rotate(180deg)' }} />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── RESULTS ───
  if (testCompleted && results) {
    return (
      <div style={{
        minHeight: '100vh', background: bgColor, paddingTop: 80, paddingBottom: 48,
        paddingLeft: 16, paddingRight: 16, fontFamily: 'system-ui, -apple-system, sans-serif'
      }}>
        <NavBar />

        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 96, marginBottom: 24 }}>
              {results.percentage >= 80 ? '🎉' : results.percentage >= 60 ? '👍' : '📚'}
            </div>
            <h1 style={{ fontSize: 48, fontWeight: 'bold', color: darkMode ? '#fff' : 'white', marginBottom: 16 }}>
              Test Complete!
            </h1>
            <p style={{ fontSize: 20, color: darkMode ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.95)' }}>
              You scored {results.correct} out of {results.total} questions
            </p>
          </div>

          {/* Score Card */}
          <div style={{
            background: cardBg, borderRadius: 24, padding: 40, marginBottom: 32, textAlign: 'center',
            boxShadow: darkMode ? '0 25px 50px rgba(0,0,0,0.5)' : '0 25px 50px rgba(0,0,0,0.25)',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{
              fontSize: 72, fontWeight: 'bold', marginBottom: 16,
              color: results.percentage >= 80 ? '#10B981' : results.percentage >= 60 ? '#F59E0B' : '#EF4444'
            }}>
              {results.percentage}%
            </div>
            <div style={{ fontSize: 24, fontWeight: 600, color: textColor, marginBottom: 24 }}>
              {results.percentage >= 80 ? 'Excellent!' : results.percentage >= 60 ? 'Good Job!' : 'Keep Practicing!'}
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 24, marginTop: 32
            }}>
              <div>
                <div style={{ fontSize: 32, color: '#10B981', marginBottom: 8 }}>
                  <CheckCircle size={32} style={{ display: 'inline' }} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: textColor }}>{results.correct}</div>
                <div style={{ fontSize: 14, color: mutedText }}>Correct</div>
              </div>
              <div>
                <div style={{ fontSize: 32, color: '#EF4444', marginBottom: 8 }}>
                  <XCircle size={32} style={{ display: 'inline' }} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: textColor }}>{results.total - results.correct}</div>
                <div style={{ fontSize: 14, color: mutedText }}>Incorrect</div>
              </div>
              <div>
                <div style={{ fontSize: 32, color: '#8B5CF6', marginBottom: 8 }}>
                  <Award size={32} style={{ display: 'inline' }} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 'bold', color: textColor }}>{results.total}</div>
                <div style={{ fontSize: 14, color: mutedText }}>Total Questions</div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 16, marginBottom: 32
          }}>
            <button onClick={() => setShowReview(true)} style={{
              padding: '16px 24px', background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
              color: 'white', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>📝 Review Answers</button>
            <button onClick={() => {
              setTestStarted(false); setTestCompleted(false); setCurrentQuestionIndex(0);
              setSelectedAnswers({}); setResults(null); setShowReview(false);
            }} style={{
              padding: '16px 24px', background: 'linear-gradient(135deg, #F59E0B, #D97706)',
              color: 'white', border: 'none', borderRadius: 12, fontSize: 16, fontWeight: 600,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>🔄 Retake Test</button>
            <button onClick={() => router.push('/pre-assessment')} style={{
              padding: '16px 24px', background: darkMode ? 'rgba(255,255,255,0.1)' : 'white',
              color: textColor, border: `2px solid ${darkMode ? 'rgba(255,255,255,0.2)' : '#E5E7EB'}`,
              borderRadius: 12, fontSize: 16, fontWeight: 600, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
            }}>📋 Back to Assessment</button>
          </div>

          {/* Review Section */}
          {showReview && (
            <div style={{
              background: cardBg, borderRadius: 24, padding: 40, marginBottom: 32,
              boxShadow: darkMode ? '0 25px 50px rgba(0,0,0,0.5)' : '0 25px 50px rgba(0,0,0,0.25)',
              border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
                <h2 style={{ fontSize: 28, fontWeight: 'bold', color: textColor, margin: 0 }}>📝 Answer Review</h2>
                <button onClick={() => setShowReview(false)} style={{
                  padding: '8px 16px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#F3F4F6',
                  border: 'none', borderRadius: 8, color: textColor, cursor: 'pointer', fontSize: 14
                }}>✕ Close</button>
              </div>

              <div style={{ display: 'grid', gap: 24 }}>
                {results.detailedResults.map((result, index) => (
                  <div key={index} style={{
                    padding: 24, borderRadius: 16,
                    background: darkMode ? 'rgba(255,255,255,0.05)' : '#F9FAFB',
                    border: `2px solid ${result.isCorrect ? '#10B981' : '#EF4444'}`
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: result.isCorrect ? '#10B981' : '#EF4444',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontWeight: 'bold'
                      }}>{index + 1}</div>
                      <span style={{
                        background: result.isCorrect ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: result.isCorrect ? '#10B981' : '#EF4444',
                        padding: '4px 12px', borderRadius: 12, fontSize: 12, fontWeight: 600
                      }}>{result.category}</span>
                      {result.isAI && (
                        <span style={{
                          background: 'rgba(139,92,246,0.1)', color: '#8B5CF6',
                          padding: '4px 8px', borderRadius: 8, fontSize: 10, fontWeight: 600
                        }}>🤖 AI</span>
                      )}
                    </div>

                    <h4 style={{ fontSize: 18, fontWeight: 600, color: textColor, marginBottom: 16, lineHeight: 1.4 }}>
                      {result.question}
                    </h4>

                    <div style={{ display: 'grid', gap: 12, marginBottom: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 14, color: mutedText, fontWeight: 600 }}>Your Answer:</span>
                        <span style={{ color: result.isCorrect ? '#10B981' : '#EF4444', fontWeight: 600 }}>{result.userAnswer}</span>
                        {result.isCorrect ? <CheckCircle size={16} style={{ color: '#10B981' }} /> : <XCircle size={16} style={{ color: '#EF4444' }} />}
                      </div>
                      {!result.isCorrect && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 14, color: mutedText, fontWeight: 600 }}>Correct Answer:</span>
                          <span style={{ color: '#10B981', fontWeight: 600 }}>{result.correctAnswer}</span>
                          <CheckCircle size={16} style={{ color: '#10B981' }} />
                        </div>
                      )}
                    </div>

                    <div style={{
                      padding: 16, borderRadius: 12,
                      background: darkMode ? 'rgba(59,130,246,0.1)' : '#EFF6FF',
                      border: '1px solid rgba(59,130,246,0.2)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                        <span style={{ fontSize: 14, color: '#3B82F6', fontWeight: 600 }}>💡 Explanation:</span>
                      </div>
                      <p style={{ color: textColor, margin: 0, fontSize: 14, lineHeight: 1.5 }}>{result.explanation}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── SETUP SCREEN (no difficulty selection) ───
  return (
    <div style={{
      minHeight: '100vh', background: bgColor, paddingTop: 80, paddingBottom: 48,
      paddingLeft: 16, paddingRight: 16, fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <NavBar />

      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 96, marginBottom: 24 }}>📖</div>
          <h1 style={{
            fontSize: 48, fontWeight: 'bold', marginBottom: 16,
            color: darkMode ? '#fff' : 'white', textShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>Grammar Test</h1>
          <p style={{ fontSize: 20, color: darkMode ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.95)' }}>
            Test your English grammar with mixed-level questions
          </p>
        </div>

        {/* Start Card - No difficulty selection */}
        <div style={{
          background: cardBg, borderRadius: 24, padding: 40, marginBottom: 32, maxWidth: 600, margin: '0 auto',
          boxShadow: darkMode ? '0 25px 50px rgba(0,0,0,0.5)' : '0 25px 50px rgba(0,0,0,0.25)',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none', textAlign: 'center'
        }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>🧠</div>
          <h2 style={{ fontSize: 24, fontWeight: 'bold', color: textColor, marginBottom: 12 }}>
            Ready to Test Your Grammar?
          </h2>
          <p style={{ fontSize: 16, color: mutedText, marginBottom: 32, lineHeight: 1.6 }}>
            Questions from all difficulty levels will be randomly mixed together.
            This gives you a comprehensive assessment of your grammar skills.
          </p>

          {/* Info badges */}
          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 32
          }}>
            {[
              // { emoji: '🟢', label: 'Beginner' },
              // { emoji: '🟡', label: 'Intermediate' },
              // { emoji: '🔴', label: 'Advanced' },
            ].map((b, i) => (
              <span key={i} style={{
                padding: '8px 16px', borderRadius: 20, fontSize: 14, fontWeight: 600,
                background: darkMode ? 'rgba(255,255,255,0.08)' : '#F3F4F6', color: mutedText
              }}>
                {b.emoji} {b.label}
              </span>
            ))}
          </div>

          {/* Start Button */}
          <button onClick={handleStartTest} disabled={loadingAI} style={{
            width: '100%', padding: 20, border: 'none', borderRadius: 16,
            fontSize: 20, fontWeight: 'bold', cursor: loadingAI ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
            background: loadingAI
              ? (darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB')
              : 'linear-gradient(135deg, #F59E0B, #D97706)',
            color: 'white', opacity: loadingAI ? 0.6 : 1,
            boxShadow: loadingAI ? 'none' : '0 10px 15px rgba(0,0,0,0.1)',
            transition: 'all 0.3s'
          }}>
            {loadingAI ? (
              <><Brain size={28} />Preparing Questions...</>
            ) : (
              <><BookOpen size={28} />Start Grammar Test</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}