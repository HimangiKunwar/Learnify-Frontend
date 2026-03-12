// frontend/src/app/pre-assessment/vocabulary/page.js
// UPDATED: Difficulty selection removed - questions mixed from all levels
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookText, Clock, CheckCircle, XCircle, Moon, Sun, Download, Home } from 'lucide-react';
import { preAssessmentAPI } from '@/services/api';

export default function VocabularyTestPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userLevel, setUserLevel] = useState(null);
  
  // UI Enhancement States
  const [darkMode, setDarkMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Test setup
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  
  // Test progress
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(null);
  
  // Results
  const [results, setResults] = useState(null);
  
  // Exit confirmation modal state
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // API Base URL
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

  // Load dark mode preference
  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved) setDarkMode(JSON.parse(saved));
  }, []);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  const exportResults = () => {
    if (!results) return;
    const exportData = {
      test: 'Vocabulary',
      difficulty: 'mixed',
      score: results.percentage,
      grade: results.grade,
      correctAnswers: results.correctAnswers,
      totalQuestions: results.totalQuestions,
      timeSpent: results.timeSpent,
      categoryScores: results.categoryScores,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vocabulary-test-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Dynamic colors based on dark mode
  const bgColor = darkMode ? '#1a1a2e' : 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)';
  const cardBg = darkMode ? '#16213e' : 'white';
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';

  // ===== TOKEN MANAGEMENT =====
  const getAuthToken = () => {
    if (typeof window !== 'undefined') return localStorage.getItem('access_token') || localStorage.getItem('token');
    return null;
  };

  const getRefreshToken = () => {
    if (typeof window !== 'undefined') return localStorage.getItem('refresh_token');
    return null;
  };

  const setAuthToken = (token) => {
    if (typeof window !== 'undefined') localStorage.setItem('access_token', token);
  };

  const refreshAccessToken = async () => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) { router.push('/login'); return null; }
    try {
      const response = await fetch(`${API_BASE}/token/refresh/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken })
      });
      if (response.ok) {
        const data = await response.json();
        setAuthToken(data.access);
        return data.access;
      } else {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        router.push('/login');
        return null;
      }
    } catch (err) { router.push('/login'); return null; }
  };

  const authenticatedFetch = async (url, options = {}) => {
    let token = getAuthToken();
    if (!token) { router.push('/login'); throw new Error('No access token'); }
    const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json', ...options.headers };
    let response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      token = await refreshAccessToken();
      if (token) { headers.Authorization = `Bearer ${token}`; response = await fetch(url, { ...options, headers }); }
      else throw new Error('Failed to refresh token');
    }
    return response;
  };

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const token = getAuthToken();
      const refreshToken = getRefreshToken();
      if (!token || !refreshToken) { router.push('/login'); return; }
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserLevel(payload.english_level || 'Intermediate');
        setIsAuthenticated(true);
      } catch (err) { router.push('/login'); }
      finally { setLoading(false); }
    };
    checkAuth();
  }, [router]);

  // Timer countdown
  useEffect(() => {
    if (testStarted && timeLeft > 0 && !testCompleted) {
      const timer = setInterval(() => { setTimeLeft(prev => prev - 1); }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && testStarted && !testCompleted) {
      handleSubmitTest();
    }
  }, [testStarted, timeLeft, testCompleted]);

  // Vocabulary test data
  const [vocabularyData, setVocabularyData] = useState(null);
  const [mixedQuestions, setMixedQuestions] = useState([]);

  // ===== UPDATED: Fetch vocabulary data - combine ALL levels into mixed questions =====
  useEffect(() => {
    const fetchVocabularyData = async () => {
      try {
        const response = await fetch('/vocabulary-assessment-questions.json');
        const data = await response.json();
        setVocabularyData(data.levels);
        
        // Combine questions from ALL levels
        const allQuestions = [];
        Object.keys(data.levels).forEach(level => {
          const questions = data.levels[level].questions || [];
          questions.forEach(q => {
            allQuestions.push({ ...q, sourceLevel: level });
          });
        });
        
        // Shuffle all questions using Fisher-Yates
        for (let i = allQuestions.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [allQuestions[i], allQuestions[j]] = [allQuestions[j], allQuestions[i]];
        }
        
        // Take first 10 questions and format them
        const formatted = allQuestions.slice(0, 10).map((q, index) => {
          let correctIndex;
          let correctOptionText;
          
          if (typeof q.correctAnswer === 'number') {
            correctIndex = q.correctAnswer;
            correctOptionText = q.options[q.correctAnswer];
          } else {
            correctIndex = q.options.findIndex(opt => opt === q.correctAnswer);
            if (correctIndex === -1) {
              correctIndex = q.options.findIndex(opt => opt.toLowerCase() === q.correctAnswer.toLowerCase());
            }
            if (correctIndex === -1) correctIndex = 0;
            correctOptionText = q.correctAnswer;
          }
          
          const correctLetter = String.fromCharCode(65 + correctIndex);
          const formattedOptions = q.options.map((opt, i) => ({
            letter: String.fromCharCode(65 + i),
            text: opt,
            fullText: `${String.fromCharCode(65 + i)}) ${opt}`
          }));
          
          return {
            ...q,
            id: index + 1,
            correctAnswer: correctLetter,
            correctAnswerText: correctOptionText,
            correctAnswerFull: `${correctLetter}) ${correctOptionText}`,
            options: formattedOptions
          };
        });
        
        setMixedQuestions(formatted);
        console.log('✅ Mixed vocabulary questions loaded:', formatted.length, 'from all levels');
      } catch (error) {
        console.error('Error fetching vocabulary data:', error);
      }
    };

    fetchVocabularyData();
  }, []);

  const handleStartTest = () => {
    if (mixedQuestions && mixedQuestions.length > 0) {
      setTestStarted(true);
      setCurrentQuestionIndex(0);
      setUserAnswers({});
      setStartTime(Date.now());
      setTimeLeft(mixedQuestions.length * 60); // 1 minute per question
    }
  };

  const handleAnswerSelect = (questionId, answer) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < mixedQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleSubmitTest();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) setCurrentQuestionIndex(prev => prev - 1);
  };

  const handleSubmitTest = async () => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    const questions = mixedQuestions;
    
    let correctCount = 0;
    const categoryStats = {};
    const questionResults = [];
    
    questions.forEach((q, idx) => {
      const category = q.category;
      if (!categoryStats[category]) categoryStats[category] = { correct: 0, total: 0 };
      categoryStats[category].total++;
      
      const userAnswerLetter = userAnswers[q.id];
      const isCorrect = userAnswerLetter === q.correctAnswer;
      
      if (isCorrect) { correctCount++; categoryStats[category].correct++; }
      
      let userAnswerFull = 'Not answered';
      if (userAnswerLetter && q.options) {
        const userOption = q.options.find(opt => opt.letter === userAnswerLetter);
        if (userOption) userAnswerFull = userOption.fullText;
      }
      
      questionResults.push({
        id: q.id,
        question_number: idx + 1,
        question_text: q.question,
        category: q.category,
        user_answer: userAnswerFull,
        correct_answer: q.correctAnswerFull,
        is_correct: isCorrect
      });
    });
    
    const percentage = Math.round((correctCount / questions.length) * 100);
    const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B' : percentage >= 60 ? 'C' : 'D';
    
    const categoryScores = {};
    Object.keys(categoryStats).forEach(cat => {
      categoryScores[cat] = Math.round((categoryStats[cat].correct / categoryStats[cat].total) * 100);
    });
    
    setResults({
      correctAnswers: correctCount,
      totalQuestions: questions.length,
      percentage: percentage,
      grade: grade,
      timeSpent: timeSpent,
      categoryScores: categoryScores,
      userAnswers: userAnswers,
      questionResults: questionResults
    });
    
    setTestCompleted(true);
    
    // Save to database
    try {
      const apiData = {
        skill_type: 'vocabulary',
        score: percentage,
        total_questions: questions.length,
        correct_answers: correctCount,
        time_spent: timeSpent,
        metrics: {
          difficulty: 'mixed',
          category_scores: categoryScores,
          grade: grade
        },
        detailed_results: questionResults.map(r => ({
          question: r.question_text,
          user_answer: r.user_answer,
          correct_answer: r.correct_answer,
          is_correct: r.is_correct,
          category: r.category
        })),
        feedback: {}
      };
      
      const apiResponse = await preAssessmentAPI.saveSkillResult(apiData);
      if (apiResponse.success) console.log('✅ Vocabulary result saved to database!');
    } catch (apiError) {
      console.error('⚠️ API save failed:', apiError);
    }
    
    // Backup to localStorage
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.user_id || payload.sub || payload.id;
        if (userId) {
          const progressKey = `assessment_progress_${userId}`;
          const scoresKey = `assessment_scores_${userId}`;
          const currentProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
          const currentScores = JSON.parse(localStorage.getItem(scoresKey) || '{}');
          currentProgress.vocabulary = true;
          currentScores.vocabulary = percentage;
          localStorage.setItem(progressKey, JSON.stringify(currentProgress));
          localStorage.setItem(scoresKey, JSON.stringify(currentScores));
        }
      } catch (error) { console.error('❌ LocalStorage save error:', error); }
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // ===== BACK BUTTON HANDLERS =====
  const handleBackClick = () => {
    if (testStarted && !testCompleted) setShowExitConfirm(true);
    else if (testCompleted) resetTest();
    else router.push('/pre-assessment');
  };

  const resetTest = () => {
    setTestStarted(false);
    setTestCompleted(false);
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setResults(null);
    setTimeLeft(0);
    setStartTime(null);
  };

  const confirmExit = () => { setShowExitConfirm(false); resetTest(); };

  const getBackButtonText = () => {
    if (testStarted && !testCompleted) return 'Exit Test';
    if (testCompleted) return 'New Test';
    return 'Back';
  };

  // ===== EXIT CONFIRMATION MODAL =====
  const ExitConfirmModal = () => {
    if (!showExitConfirm) return null;
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(5px)' }}>
        <div style={{ background: cardBg, borderRadius: '20px', padding: '40px', maxWidth: '450px', width: '90%', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.4)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '15px' }}>Exit Vocabulary Test?</h3>
          <p style={{ fontSize: '16px', color: mutedText, marginBottom: '30px', lineHeight: '1.6' }}>Your progress will be lost if you exit now. Are you sure you want to go back?</p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button onClick={() => setShowExitConfirm(false)} style={{ padding: '14px 30px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb', color: textColor, border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>Continue Test</button>
            <button onClick={confirmExit} style={{ padding: '14px 30px', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)' }}>Exit Test</button>
          </div>
        </div>
      </div>
    );
  };

  // ===== NAV BAR =====
  const NavBar = () => (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: darkMode ? 'rgba(22, 33, 62, 0.95)' : 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderBottom: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)'}`,
      padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>📚 Vocabulary Test</h2>
        <div style={{ padding: '6px 14px', background: darkMode ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255, 255, 255, 0.2)', borderRadius: '8px', fontSize: '14px', color: darkMode ? '#67e8f9' : '#fff', fontWeight: '600' }}>
          {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={toggleDarkMode} style={{ padding: '10px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button onClick={handleBackClick} style={{ padding: '10px 16px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600' }}>
          <ArrowLeft size={18} />{getBackButtonText()}
        </button>
        {testCompleted && (
          <button onClick={exportResults} style={{ padding: '10px 16px', background: darkMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: darkMode ? '#34d399' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600' }}>
            <Download size={18} />Export
          </button>
        )}
        <button onClick={() => router.push('/')} style={{ padding: '10px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Home size={20} />
        </button>
      </div>
    </nav>
  );

  // ===== LOADING =====
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: bgColor, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ width: '80px', height: '80px', border: `6px solid ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.3)'}`, borderTop: `6px solid ${darkMode ? '#67e8f9' : 'white'}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: darkMode ? '#eee' : 'white', fontSize: '20px', marginTop: '20px' }}>Loading Vocabulary Test...</p>
        <style jsx>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ===== RESULTS SCREEN =====
  if (testCompleted && results) {
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '40px', paddingLeft: '20px', paddingRight: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ background: cardBg, borderRadius: '25px', padding: '40px', marginBottom: '30px', boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <div style={{ fontSize: '60px', marginBottom: '15px' }}>🎉</div>
              <h1 style={{ fontSize: '42px', fontWeight: 'bold', color: textColor, margin: '0 0 10px 0' }}>Vocabulary Test Complete!</h1>
              <p style={{ fontSize: '18px', color: mutedText, margin: 0 }}>Mixed Levels • {results.totalQuestions} Questions</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginTop: '30px' }}>
              <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '20px', padding: '30px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '5px' }}>{results.percentage}%</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Score</div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #06B6D4, #0891B2)', borderRadius: '20px', padding: '30px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(6, 182, 212, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '5px' }}>{results.grade}</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Grade</div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', borderRadius: '20px', padding: '30px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(139, 92, 246, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '5px' }}>{results.correctAnswers}/{results.totalQuestions}</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Correct</div>
              </div>
              <div style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', borderRadius: '20px', padding: '30px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(245, 158, 11, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '5px' }}>{Math.floor(results.timeSpent / 60)}:{(results.timeSpent % 60).toString().padStart(2, '0')}</div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>Time</div>
              </div>
            </div>

            <div style={{
              marginTop: '30px', padding: '25px',
              background: results.percentage >= 70 ? 'linear-gradient(135deg, #d1fae5, #a7f3d0)' : 'linear-gradient(135deg, #fef3c7, #fde68a)',
              borderRadius: '15px', border: `2px solid ${results.percentage >= 70 ? '#86efac' : '#fbbf24'}`
            }}>
              <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: results.percentage >= 70 ? '#065f46' : '#92400e', margin: '0 0 10px 0' }}>
                📊 Performance: {results.percentage >= 90 ? 'Excellent' : results.percentage >= 70 ? 'Good' : 'Needs Improvement'}
              </h3>
              <p style={{ fontSize: '16px', color: results.percentage >= 70 ? '#064e3b' : '#78350f', margin: 0, lineHeight: '1.6' }}>
                {results.percentage >= 90 ? 'Outstanding! Your vocabulary is excellent. Keep reading to maintain it!'
                  : results.percentage >= 70 ? 'Good work! Continue expanding your vocabulary through reading.'
                  : 'Keep practicing! Read more and learn new words daily.'}
              </p>
            </div>
          </div>

          {/* Category Performance */}
          {Object.keys(results.categoryScores).length > 0 && (
            <div style={{ background: cardBg, borderRadius: '25px', padding: '40px', marginBottom: '30px', boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: textColor, marginBottom: '25px' }}>📝 Category Performance</h2>
              {Object.entries(results.categoryScores).map(([category, score]) => (
                <div key={category} style={{ padding: '20px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#f9fafb', borderRadius: '12px', marginBottom: '15px', borderLeft: `6px solid ${score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '16px', fontWeight: '600', color: textColor, textTransform: 'capitalize' }}>{category.replace(/_/g, ' ')}</span>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444' }}>{score}%</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${score}%`, height: '100%', background: score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444', borderRadius: '10px', transition: 'width 0.5s ease' }}></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Question Review */}
          <div style={{ background: cardBg, borderRadius: '25px', padding: '40px', marginBottom: '30px', boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: textColor, marginBottom: '25px' }}>📚 Question Review</h2>
            {results.questionResults && results.questionResults.length > 0 ? (
              results.questionResults.map((qr) => (
                <div key={qr.id} style={{
                  padding: '20px', borderRadius: '12px', border: '2px solid',
                  borderColor: qr.is_correct ? '#86efac' : '#fca5a5',
                  background: darkMode ? (qr.is_correct ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)') : (qr.is_correct ? '#f0fdf4' : '#fef2f2'),
                  marginBottom: '15px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    {qr.is_correct ? <CheckCircle style={{ width: '24px', height: '24px', color: '#10b981' }} /> : <XCircle style={{ width: '24px', height: '24px', color: '#ef4444' }} />}
                    <span style={{ fontSize: '16px', fontWeight: 'bold', color: qr.is_correct ? '#10b981' : '#ef4444' }}>{qr.is_correct ? 'Correct' : 'Incorrect'}</span>
                  </div>
                  <p style={{ fontSize: '16px', fontWeight: '600', color: textColor, marginBottom: '10px' }}>Q{qr.question_number}. {qr.question_text}</p>
                  <p style={{ fontSize: '15px', color: mutedText, marginBottom: '5px' }}><strong>Your Answer:</strong> {qr.user_answer || 'Not answered'}</p>
                  <p style={{ fontSize: '15px', color: '#059669', fontWeight: '600' }}><strong>Correct Answer:</strong> {qr.correct_answer}</p>
                </div>
              ))
            ) : (
              <div style={{ padding: '40px', textAlign: 'center', color: mutedText, background: darkMode ? 'rgba(255,255,255,0.05)' : '#f9fafb', borderRadius: '12px' }}>
                <p style={{ fontSize: '18px', margin: 0 }}>No detailed results available</p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => { window.dispatchEvent(new Event('storage')); router.push('/pre-assessment'); }}
              style={{ padding: '16px 40px', background: 'linear-gradient(135deg, #06B6D4, #0891B2)', color: 'white', border: 'none', borderRadius: '15px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 10px 30px rgba(6, 182, 212, 0.4)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ArrowLeft style={{ width: '20px', height: '20px' }} />Back to Tests
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== TEST SCREEN =====
  if (testStarted) {
    const questions = mixedQuestions;
    const question = questions?.[currentQuestionIndex];
    
    if (!question) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bgColor, color: darkMode ? '#eee' : 'white', fontSize: '20px' }}>
          Loading questions...
        </div>
      );
    }
    
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '20px', paddingLeft: '20px', paddingRight: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <ExitConfirmModal />
        
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{
            background: cardBg, borderRadius: '20px', padding: '20px 30px', marginBottom: '25px',
            boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, margin: '0 0 5px 0' }}>
                Question {currentQuestionIndex + 1} of {questions.length}
              </h2>
              <p style={{ fontSize: '14px', color: mutedText, margin: 0 }}>Mixed Levels</p>
            </div>
            <div style={{
              padding: '12px 24px',
              background: timeLeft < 60 ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #06B6D4, #0891B2)',
              borderRadius: '12px', color: 'white', display: 'flex', alignItems: 'center', gap: '10px'
            }}>
              <Clock style={{ width: '20px', height: '20px' }} />
              <span style={{ fontSize: '20px', fontWeight: 'bold' }}>{formatTime(timeLeft)}</span>
            </div>
          </div>

          <div style={{
            background: cardBg, borderRadius: '20px', padding: '40px', marginBottom: '25px',
            boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{ marginBottom: '20px', padding: '15px', background: darkMode ? 'rgba(6, 182, 212, 0.2)' : 'linear-gradient(135deg, #cffafe, #a5f3fc)', borderRadius: '12px' }}>
              <p style={{ fontSize: '14px', color: darkMode ? '#67e8f9' : '#0e7490', margin: 0, fontWeight: '600' }}>
                Category: {question.category.charAt(0).toUpperCase() + question.category.slice(1).replace(/_/g, ' ')}
              </p>
            </div>

            <h3 style={{ fontSize: '22px', fontWeight: '600', color: textColor, marginBottom: '30px', lineHeight: '1.6' }}>{question.question}</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '30px' }}>
              {question.options.map((option) => {
                const isSelected = userAnswers[question.id] === option.letter;
                return (
                  <button key={option.letter} onClick={() => handleAnswerSelect(question.id, option.letter)}
                    style={{
                      width: '100%', padding: '18px 20px', borderRadius: '12px', border: '2px solid',
                      borderColor: isSelected ? '#06B6D4' : (darkMode ? 'rgba(255,255,255,0.2)' : '#d1d5db'),
                      background: isSelected ? (darkMode ? 'rgba(6, 182, 212, 0.2)' : '#cffafe') : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'),
                      color: isSelected ? '#06B6D4' : textColor, fontSize: '16px', textAlign: 'left',
                      cursor: 'pointer', lineHeight: '1.6', fontWeight: isSelected ? '600' : '400'
                    }}>
                    {option.fullText}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: '10px', paddingTop: '20px', borderTop: `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}` }}>
              <button onClick={handlePreviousQuestion} disabled={currentQuestionIndex === 0}
                style={{
                  flex: 1, padding: '14px',
                  background: currentQuestionIndex === 0 ? (darkMode ? 'rgba(255,255,255,0.05)' : '#e5e7eb') : (darkMode ? 'rgba(255,255,255,0.1)' : 'white'),
                  color: currentQuestionIndex === 0 ? '#9ca3af' : textColor,
                  border: `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#d1d5db'}`,
                  borderRadius: '12px', fontSize: '15px', fontWeight: 'bold',
                  cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer'
                }}>← Previous</button>

              {currentQuestionIndex === questions.length - 1 ? (
                <button onClick={handleSubmitTest} style={{
                  flex: 1, padding: '14px', background: 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: 'bold',
                  cursor: 'pointer', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
                }}>Submit Test ✓</button>
              ) : (
                <button onClick={handleNextQuestion} style={{
                  flex: 1, padding: '14px',
                  background: userAnswers[question.id] ? 'linear-gradient(135deg, #06B6D4, #0891B2)' : (darkMode ? 'rgba(255,255,255,0.1)' : 'white'),
                  color: userAnswers[question.id] ? 'white' : textColor,
                  border: userAnswers[question.id] ? 'none' : `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#d1d5db'}`,
                  borderRadius: '12px', fontSize: '15px', fontWeight: 'bold', cursor: 'pointer',
                  boxShadow: userAnswers[question.id] ? '0 4px 12px rgba(6, 182, 212, 0.4)' : 'none'
                }}>Next →</button>
              )}
            </div>

            <div style={{ marginTop: '25px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: mutedText, fontWeight: '600' }}>Progress</span>
                <span style={{ fontSize: '13px', color: '#06B6D4', fontWeight: 'bold' }}>{Object.keys(userAnswers).length} / {questions.length} answered</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                <div style={{ width: `${(Object.keys(userAnswers).length / questions.length) * 100}%`, height: '100%', background: 'linear-gradient(135deg, #06B6D4, #0891B2)', transition: 'width 0.3s ease', borderRadius: '10px' }}></div>
              </div>
            </div>
          </div>

          {/* Question Navigator */}
          <div style={{ background: cardBg, borderRadius: '20px', padding: '30px', boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '20px' }}>Question Navigator</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(50px, 1fr))', gap: '10px' }}>
              {questions?.map((q, idx) => {
                const isAnswered = userAnswers[q.id] !== undefined;
                const isCurrent = idx === currentQuestionIndex;
                return (
                  <button key={q.id} onClick={() => setCurrentQuestionIndex(idx)}
                    style={{
                      aspectRatio: '1', borderRadius: '10px', border: 'none',
                      background: isCurrent ? '#06B6D4' : isAnswered ? (darkMode ? 'rgba(16, 185, 129, 0.3)' : '#d1fae5') : (darkMode ? 'rgba(255,255,255,0.1)' : '#f3f4f6'),
                      color: isCurrent ? 'white' : isAnswered ? (darkMode ? '#34d399' : '#065f46') : mutedText,
                      fontSize: '14px', fontWeight: 'bold', cursor: 'pointer',
                      transform: isCurrent ? 'scale(1.1)' : 'scale(1)',
                      boxShadow: isCurrent ? '0 4px 12px rgba(6, 182, 212, 0.4)' : 'none'
                    }}>{idx + 1}</button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== SETUP SCREEN - NO DIFFICULTY SELECTION =====
  return (
    <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '40px', paddingLeft: '20px', paddingRight: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <NavBar />
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ background: cardBg, borderRadius: '25px', padding: '50px', boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ display: 'inline-block', padding: '20px', background: 'linear-gradient(135deg, #06B6D4, #0891B2)', borderRadius: '20px', marginBottom: '20px', boxShadow: '0 10px 30px rgba(6, 182, 212, 0.4)' }}>
              <BookText style={{ width: '48px', height: '48px', color: 'white' }} />
            </div>
            <h1 style={{ fontSize: '42px', fontWeight: 'bold', color: textColor, margin: '0 0 15px 0' }}>Vocabulary Test</h1>
            <p style={{ fontSize: '18px', color: mutedText, margin: 0 }}>Test your word knowledge and expand your vocabulary</p>
          </div>

          {/* Features grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
            <div style={{ padding: '25px', background: darkMode ? 'rgba(6, 182, 212, 0.2)' : 'linear-gradient(135deg, #cffafe, #a5f3fc)', borderRadius: '15px', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>📚</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#67e8f9' : '#0e7490', marginBottom: '5px' }}>10 Questions</div>
              <div style={{ fontSize: '14px', color: darkMode ? '#a5f3fc' : '#155e75' }}>Mixed from all levels</div>
            </div>
            <div style={{ padding: '25px', background: darkMode ? 'rgba(59, 130, 246, 0.2)' : 'linear-gradient(135deg, #dbeafe, #bfdbfe)', borderRadius: '15px', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>⏱️</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#93c5fd' : '#1e40af', marginBottom: '5px' }}>10 Minutes</div>
              <div style={{ fontSize: '14px', color: darkMode ? '#bfdbfe' : '#1e3a8a' }}>Time limit</div>
            </div>
            <div style={{ padding: '25px', background: darkMode ? 'rgba(139, 92, 246, 0.2)' : 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', borderRadius: '15px', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>📊</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#c4b5fd' : '#4338ca', marginBottom: '5px' }}>Category Scores</div>
              <div style={{ fontSize: '14px', color: darkMode ? '#ddd6fe' : '#3730a3' }}>Detailed feedback</div>
            </div>
          </div>

          {/* Mixed levels description */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <p style={{ fontSize: '16px', color: mutedText, marginBottom: '16px', lineHeight: '1.6' }}>
              Questions from all difficulty levels will be randomly mixed together for a comprehensive assessment.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { emoji: '🟢', label: 'Beginner' },
                { emoji: '🟡', label: 'Intermediate' },
                { emoji: '🔴', label: 'Advanced' },
              ].map((b, i) => (
                <span key={i} style={{ padding: '8px 16px', borderRadius: '20px', fontSize: '14px', fontWeight: '600', background: darkMode ? 'rgba(255,255,255,0.08)' : '#F3F4F6', color: mutedText }}>
                  {b.emoji} {b.label}
                </span>
              ))}
            </div>
          </div>

          <button onClick={handleStartTest} disabled={loading || !vocabularyData}
            style={{
              width: '100%', padding: '20px',
              background: (loading || !vocabularyData) ? (darkMode ? 'rgba(255,255,255,0.1)' : '#d1d5db') : 'linear-gradient(135deg, #06B6D4, #0891B2)',
              color: 'white', border: 'none', borderRadius: '15px', fontSize: '20px', fontWeight: 'bold',
              cursor: (loading || !vocabularyData) ? 'not-allowed' : 'pointer',
              boxShadow: (loading || !vocabularyData) ? 'none' : '0 10px 30px rgba(6, 182, 212, 0.4)'
            }}>
            {loading || !vocabularyData ? '⏳ Loading Questions...' : '🚀 Start Vocabulary Test'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: mutedText }}>
            📝 10 questions randomly selected from all difficulty levels.
          </p>
        </div>
      </div>
    </div>
  );
}