// frontend/src/app/pre-assessment/reading/page.js
// UPDATED: Difficulty labels removed - randomly picks level on start
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen, Clock, CheckCircle, XCircle, Moon, Sun, Download, Home, RefreshCw } from 'lucide-react';
import { getFullUrl, API_ENDPOINTS, getAuthToken, getRefreshToken, setAuthToken, refreshAccessToken, preAssessmentAPI } from '../../../services/api';

export default function ReadingTestPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [fetchingTest, setFetchingTest] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [userLevel, setUserLevel] = useState(null);
  const [error, setError] = useState(null);
  
  // UI Enhancement States
  const [darkMode, setDarkMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Test setup
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  
  // Test data from API
  const [passages, setPassages] = useState([]);
  const [currentPassageIndex, setCurrentPassageIndex] = useState(0);
  const [questions, setQuestions] = useState([]);
  const [testInfo, setTestInfo] = useState(null);
  
  // Test progress
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(null);
  
  // Results
  const [results, setResults] = useState(null);
  
  // Exit confirmation modal
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Dynamic colors based on dark mode
  const bgColor = darkMode ? '#1a1a2e' : 'linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%)';
  const cardBg = darkMode ? '#16213e' : 'white';
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';

  // Helper: Get random difficulty
  const getRandomDifficulty = () => {
    const difficulties = ['easy', 'medium', 'hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
  };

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

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  // Export results
  const exportResults = () => {
    if (!results) return;
    
    const exportData = {
      test: 'Reading Comprehension',
      difficulty: 'mixed (all levels)',
      passageTitle: passages[0]?.title || 'Unknown',
      score: results.score_percentage,
      grade: results.grade,
      ieltsBand: results.ielts_band,
      correctAnswers: results.correct_answers,
      totalQuestions: results.total_questions,
      timeSpent: results.time_taken_seconds,
      readingSpeed: results.reading_speed_wpm,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reading-test-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ===== TOKEN MANAGEMENT =====

  const authenticatedFetch = async (url, options = {}) => {
    let token = getAuthToken();
    
    if (!token) {
      router.push('/login');
      throw new Error('No access token');
    }

    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    let response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      token = await refreshAccessToken();
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
        response = await fetch(url, { ...options, headers });
      } else {
        router.push('/login');
        throw new Error('Failed to refresh token');
      }
    }

    return response;
  };

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const token = getAuthToken();
      const refreshToken = getRefreshToken();
      
      if (!token || !refreshToken) {
        router.push('/login');
        return;
      }

      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUserLevel(payload.english_level || 'Intermediate');
        setIsAuthenticated(true);
      } catch (err) {
        console.error('❌ Auth check error:', err);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // Timer countdown
  useEffect(() => {
    if (testStarted && timeLeft > 0 && !testCompleted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && testStarted && !testCompleted) {
      handleSubmitTest();
    }
  }, [testStarted, timeLeft, testCompleted]);

  // ===== API CALLS =====
  
  // Fetch reading test from backend - randomly picks difficulty
  const fetchReadingTest = async () => {
    setFetchingTest(true);
    setError(null);
    
    try {
      const randomDiff = getRandomDifficulty();
      console.log(`🎲 Randomly selected difficulty: ${randomDiff}`);
      
      const url = getFullUrl(`${API_ENDPOINTS.READING.GET_TEST}?difficulty=${randomDiff}`);
      
      const response = await authenticatedFetch(url);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch reading test');
      }
      
      const data = await response.json();
      
      if (data.success) {
        const passages = data.passages || (data.passage ? [data.passage] : []);
        
        setPassages(passages);
        setQuestions(data.questions);
        setTestInfo({
          ...data,
          time_limit_seconds: (data.estimated_time || data.time_limit || 15) * 60
        });
        setTimeLeft((data.estimated_time || data.time_limit || 15) * 60);
        setTestStarted(true);
        setStartTime(Date.now());
        setCurrentQuestionIndex(0);
        setCurrentPassageIndex(0);
        setUserAnswers({});
        console.log('✅ Reading test loaded:', passages[0]?.title || 'Test loaded');
      } else {
        throw new Error(data.error || 'Failed to load test');
      }
    } catch (err) {
      console.error('❌ Error fetching test:', err);
      setError(err.message);
    } finally {
      setFetchingTest(false);
    }
  };

  // ===== HELPER FUNCTIONS FOR TRUE/FALSE/NG FIX =====
  
  const getTFNGIndex = (value, options) => {
    if (!value) return -1;
    const upper = String(value).toUpperCase().trim();
    
    const letterMapping = { 'A': 0, 'B': 1, 'C': 2 };
    if (letterMapping[upper] !== undefined) return letterMapping[upper];
    
    const textMapping = { 'TRUE': 0, 'FALSE': 1, 'NOT_GIVEN': 2, 'NOT GIVEN': 2 };
    if (textMapping[upper] !== undefined) return textMapping[upper];
    
    if (options && options.length > 0) {
      for (let i = 0; i < options.length; i++) {
        const optId = String(options[i].id || '').toUpperCase().trim();
        const optText = String(options[i].text || '').toUpperCase().trim();
        if (upper === optId || upper === optText) return i;
      }
    }
    
    return -1;
  };

  const getTFNGDisplayText = (value, options) => {
    const index = getTFNGIndex(value, options);
    const tfngLabels = ['TRUE', 'FALSE', 'NOT GIVEN'];
    if (index >= 0 && index < 3) return tfngLabels[index];
    return value || 'Not available';
  };

  const mapCorrectAnswerForTFNG = (questionResult) => {
    const { correct_answer, correct_answer_raw, options, question_type } = questionResult;
    
    if (correct_answer && correct_answer.includes(':')) return correct_answer;
    
    const rawAnswer = correct_answer_raw || correct_answer;
    if (!rawAnswer || !options || options.length === 0) return correct_answer || 'Not available';
    
    if (question_type === 'true_false_ng') return getTFNGDisplayText(rawAnswer, options);
    
    for (const opt of options) {
      if (String(opt.id).toUpperCase() === String(rawAnswer).toUpperCase()) {
        if (opt.id !== opt.text) return `${opt.id}: ${opt.text}`;
        return opt.text;
      }
    }
    
    return correct_answer || rawAnswer || 'Not available';
  };

  const checkIsCorrectForTFNG = (questionResult) => {
    const { user_answer, user_answer_raw, correct_answer, correct_answer_raw, options, question_type } = questionResult;
    
    const userRaw = String(user_answer_raw || user_answer || '').toUpperCase().trim();
    const correctRaw = String(correct_answer_raw || correct_answer || '').toUpperCase().trim();
    
    if (!userRaw) return false;
    if (userRaw === correctRaw) return true;
    
    if (question_type === 'true_false_ng') {
      const userIndex = getTFNGIndex(userRaw, options);
      const correctIndex = getTFNGIndex(correctRaw, options);
      if (userIndex >= 0 && correctIndex >= 0) return userIndex === correctIndex;
    }
    
    return false;
  };

  const mapUserAnswerDisplay = (questionResult) => {
    const { user_answer, user_answer_raw, options, question_type } = questionResult;
    
    if (!user_answer && !user_answer_raw) return 'Not answered';
    
    const rawAnswer = user_answer_raw || user_answer;
    if (user_answer && user_answer.includes(':')) return user_answer;
    
    if (question_type === 'true_false_ng') return getTFNGDisplayText(rawAnswer, options);
    
    if (options && options.length > 0) {
      for (const opt of options) {
        if (String(opt.id).toUpperCase() === String(rawAnswer).toUpperCase()) {
          if (opt.id !== opt.text) return `${opt.id}: ${opt.text}`;
          return opt.text;
        }
      }
    }
    
    return user_answer || rawAnswer || 'Not answered';
  };

  // Submit test to backend
  const submitReadingTest = async () => {
    setSubmitting(true);
    
    try {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      
      const answersPayload = questions.map(q => {
        const qId = q.id;
        const userAnswer = userAnswers[qId] || '';
        return {
          question_number: q.question_number,
          selected_answer: userAnswer
        };
      });
      
      const response = await authenticatedFetch(
        getFullUrl(API_ENDPOINTS.READING.SUBMIT_TEST),
        {
          method: 'POST',
          body: JSON.stringify({
            passage_id: passages[0]?.id,
            test_id: testInfo?.test_id,
            answers: answersPayload,
            time_spent: timeSpent,
            questions: questions,
            passage_word_count: passages.reduce((total, p) => total + (p.word_count || 0), 0)
          })
        }
      );
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit test');
      }
      
      const data = await response.json();
      
      if (data.success) {
        const apiResults = data.results;
        
        const processedQuestionResults = (apiResults.detailed_results || []).map(dr => {
          const isCorrect = checkIsCorrectForTFNG(dr);
          const correctAnswerDisplay = mapCorrectAnswerForTFNG(dr);
          const userAnswerDisplay = mapUserAnswerDisplay(dr);
          
          return {
            question_id: dr.question_number,
            question_number: dr.question_number,
            question_text: dr.question_text,
            question_type: dr.question_type,
            options: dr.options,
            user_answer: userAnswerDisplay,
            user_answer_raw: dr.user_answer_raw,
            correct_answer: correctAnswerDisplay,
            correct_answer_raw: dr.correct_answer_raw,
            is_correct: isCorrect,
            explanation: dr.explanation,
            paragraph_reference: dr.paragraph_reference
          };
        });
        
        const recalculatedCorrect = processedQuestionResults.filter(qr => qr.is_correct).length;
        const totalQuestions = apiResults.total || questions.length;
        const recalculatedScore = Math.round((recalculatedCorrect / totalQuestions) * 100 * 10) / 10;
        
        let recalculatedGrade = 'F';
        if (recalculatedScore >= 90) recalculatedGrade = 'A+';
        else if (recalculatedScore >= 80) recalculatedGrade = 'A';
        else if (recalculatedScore >= 70) recalculatedGrade = 'B';
        else if (recalculatedScore >= 60) recalculatedGrade = 'C';
        else if (recalculatedScore >= 50) recalculatedGrade = 'D';
        
        let recalculatedBand = 4.0;
        if (recalculatedScore >= 90) recalculatedBand = 9.0;
        else if (recalculatedScore >= 80) recalculatedBand = 8.0;
        else if (recalculatedScore >= 70) recalculatedBand = 7.0;
        else if (recalculatedScore >= 60) recalculatedBand = 6.5;
        else if (recalculatedScore >= 50) recalculatedBand = 6.0;
        else if (recalculatedScore >= 40) recalculatedBand = 5.5;
        else if (recalculatedScore >= 30) recalculatedBand = 5.0;
        else if (recalculatedScore >= 20) recalculatedBand = 4.5;
        
        const mappedResults = {
          score_percentage: recalculatedScore,
          percentage: recalculatedScore,
          grade: recalculatedGrade,
          ielts_band: recalculatedBand,
          correct_answers: recalculatedCorrect,
          total_questions: totalQuestions,
          incorrect_answers: totalQuestions - recalculatedCorrect,
          time_taken_seconds: apiResults.time_spent || timeSpent,
          time_taken_formatted: formatTime(apiResults.time_spent || timeSpent),
          reading_speed_wpm: Math.round(apiResults.wpm || 0),
          question_results: processedQuestionResults,
          feedback: {
            ...apiResults.feedback,
            summary: recalculatedScore >= 70 
              ? `Good job! You scored ${recalculatedScore}% on this reading passage.`
              : `You scored ${recalculatedScore}%. Keep practicing to improve your reading comprehension.`
          },
          passage_title: apiResults.passage_title,
          passage_difficulty: apiResults.passage_difficulty,
          word_count: apiResults.word_count,
          attempt_id: apiResults.attempt_id,
          source: apiResults.source
        };
        
        setResults(mappedResults);
        setTestCompleted(true);
        saveProgress(mappedResults.score_percentage, mappedResults);
      } else {
        throw new Error(data.error || 'Failed to submit test');
      }
    } catch (err) {
      console.error('❌ Error submitting test:', err);
      setError(err.message);
      calculateLocalResults();
    } finally {
      setSubmitting(false);
    }
  };

  // Local fallback calculation
  const calculateLocalResults = () => {
    const timeSpent = Math.floor((Date.now() - startTime) / 1000);
    let correctCount = 0;
    const questionResults = [];
    
    const getLocalTFNGIndex = (value) => {
      if (!value) return -1;
      const upper = String(value).toUpperCase().trim();
      const letterMapping = { 'A': 0, 'B': 1, 'C': 2 };
      if (letterMapping[upper] !== undefined) return letterMapping[upper];
      const textMapping = { 'TRUE': 0, 'FALSE': 1, 'NOT_GIVEN': 2, 'NOT GIVEN': 2 };
      if (textMapping[upper] !== undefined) return textMapping[upper];
      return -1;
    };
    
    const tfngLabels = ['TRUE', 'FALSE', 'NOT GIVEN'];
    
    questions.forEach((q, idx) => {
      const userAnswer = userAnswers[q.id];
      const questionType = q.type || q.question_type || '';
      
      let isCorrect = false;
      if (userAnswer) {
        const userUpper = String(userAnswer).toUpperCase().trim();
        const correctUpper = String(q.correct_answer || '').toUpperCase().trim();
        
        if (userUpper === correctUpper) {
          isCorrect = true;
        } else if (questionType === 'true_false_ng') {
          const userIdx = getLocalTFNGIndex(userUpper);
          const correctIdx = getLocalTFNGIndex(correctUpper);
          if (userIdx >= 0 && correctIdx >= 0 && userIdx === correctIdx) isCorrect = true;
        }
      }
      
      if (isCorrect) correctCount++;
      
      let correctAnswerDisplay = q.correct_answer || 'Not available';
      let userAnswerDisplay = userAnswer || 'Not answered';
      
      if (questionType === 'true_false_ng') {
        const correctIdx = getLocalTFNGIndex(q.correct_answer);
        if (correctIdx >= 0 && correctIdx < 3) correctAnswerDisplay = tfngLabels[correctIdx];
        if (userAnswer) {
          const userIdx = getLocalTFNGIndex(userAnswer);
          if (userIdx >= 0 && userIdx < 3) userAnswerDisplay = tfngLabels[userIdx];
        }
      } else if (q.options && q.options.length > 0) {
        const correctOption = q.options.find(opt => String(opt.id).toUpperCase() === String(q.correct_answer).toUpperCase());
        if (correctOption) {
          correctAnswerDisplay = correctOption.id !== correctOption.text ? `${correctOption.id}: ${correctOption.text}` : correctOption.text;
        }
        if (userAnswer) {
          const userOption = q.options.find(opt => String(opt.id).toUpperCase() === String(userAnswer).toUpperCase());
          if (userOption) {
            userAnswerDisplay = userOption.id !== userOption.text ? `${userOption.id}: ${userOption.text}` : userOption.text;
          }
        }
      }
      
      questionResults.push({
        question_id: q.id,
        question_number: q.question_number || idx + 1,
        question_text: q.question,
        question_type: questionType,
        user_answer: userAnswerDisplay,
        correct_answer: correctAnswerDisplay,
        is_correct: isCorrect,
        explanation: q.explanation || ''
      });
    });
    
    const percentage = Math.round((correctCount / questions.length) * 100);
    const grade = percentage >= 90 ? 'A+' : percentage >= 80 ? 'A' : percentage >= 70 ? 'B+' : 
                  percentage >= 60 ? 'B' : percentage >= 50 ? 'C' : percentage >= 40 ? 'D' : 'F';
    
    let ieltsBand = 3.5;
    if (percentage >= 90) ieltsBand = 8.5;
    else if (percentage >= 80) ieltsBand = 7.5;
    else if (percentage >= 70) ieltsBand = 6.5;
    else if (percentage >= 60) ieltsBand = 5.5;
    else if (percentage >= 50) ieltsBand = 5.0;
    else if (percentage >= 40) ieltsBand = 4.5;
    
    const localResults = {
      total_questions: questions.length,
      correct_answers: correctCount,
      incorrect_answers: questions.length - correctCount,
      score_percentage: percentage,
      grade: grade,
      ielts_band: ieltsBand,
      time_taken_seconds: timeSpent,
      time_taken_formatted: formatTime(timeSpent),
      reading_speed_wpm: passages.length > 0 ? Math.round(passages.reduce((total, p) => total + (p.word_count || 0), 0) / (timeSpent / 60)) : 0,
      question_results: questionResults,
      feedback: {
        summary: percentage >= 70 
          ? `Good job! You scored ${percentage}% on this reading passage.`
          : `You scored ${percentage}%. Keep practicing to improve your reading comprehension.`,
        strengths: [],
        areas_to_improve: [],
        tips: ['Read the questions before reading the passage', 'Look for keywords in both questions and text']
      }
    };
    
    setResults(localResults);
    setTestCompleted(true);
    saveProgress(percentage, localResults);
  };

  // Save progress for pre-assessment - NOW SAVES TO DATABASE
  const saveProgress = async (percentage, resultsData = null) => {
    console.log('💾 Saving reading test results to database...');
    
    try {
      const skillData = {
        skill_type: 'reading',
        score: percentage,
        total_questions: resultsData?.total_questions || questions.length,
        correct_answers: resultsData?.correct_answers || 0,
        time_spent: resultsData?.time_taken_seconds || Math.floor((Date.now() - startTime) / 1000),
        metrics: {
          wpm: resultsData?.reading_speed_wpm || 0,
          passage_difficulty: 'mixed',
          passage_title: passages[0]?.title || 'Reading Test',
          word_count: passages.reduce((total, p) => total + (p.word_count || 0), 0)
        },
        detailed_results: resultsData?.question_results || [],
        feedback: resultsData?.feedback || {}
      };
      
      const response = await preAssessmentAPI.saveSkillResult(skillData);
      const responseData = response?.data || response;
      
      if (responseData && responseData.success) {
        console.log('✅ Reading result saved to database!', responseData);
        saveToLocalStorage(percentage);
        return responseData;
      } else {
        throw new Error(responseData?.error || 'Failed to save result');
      }
    } catch (error) {
      console.error('❌ Error saving to database:', error);
      saveToLocalStorage(percentage);
    }
  };
  
  const saveToLocalStorage = (percentage) => {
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
          
          currentProgress.reading = true;
          currentScores.reading = percentage;
          
          localStorage.setItem(progressKey, JSON.stringify(currentProgress));
          localStorage.setItem(scoresKey, JSON.stringify(currentScores));
        }
      } catch (error) {
        console.error('❌ LocalStorage save error:', error);
      }
    }
  };

  // ===== EVENT HANDLERS =====
  
  const handleStartTest = () => {
    fetchReadingTest();
  };

  const handleAnswerSelect = (questionId, answer) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const getCurrentQuestion = () => {
    return questions[currentQuestionIndex];
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      handleSubmitTest();
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmitTest = () => {
    submitReadingTest();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAnswerDisplayText = (question, answerId) => {
    if (!answerId) return 'Not answered';
    if (question.options && question.options.length > 0) {
      const option = question.options.find(o => o.id === answerId);
      return option ? `${option.id}: ${option.text}` : answerId;
    }
    return answerId;
  };

  // ===== NAVIGATION =====
  const handleBackClick = () => {
    if (testStarted && !testCompleted) {
      setShowExitConfirm(true);
    } else if (testCompleted) {
      setTestStarted(false);
      setTestCompleted(false);
      setResults(null);
      setPassages([]);
      setQuestions([]);
      setUserAnswers({});
      setCurrentPassageIndex(0);
      setCurrentQuestionIndex(0);
    } else {
      router.push('/pre-assessment');
    }
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    setTestStarted(false);
    setTestCompleted(false);
    setResults(null);
    setPassages([]);
    setQuestions([]);
    setUserAnswers({});
    setCurrentPassageIndex(0);
    setCurrentQuestionIndex(0);
    setTimeLeft(0);
  };

  const getBackButtonText = () => {
    if (testStarted && !testCompleted) return 'Exit Test';
    if (testCompleted) return 'New Test';
    return 'Back to Tests';
  };

  const NavBar = () => (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: darkMode ? 'rgba(22, 33, 62, 0.95)' : 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderBottom: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)'}`,
      padding: '15px 30px', display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', flexWrap: 'wrap', gap: '15px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <button onClick={handleBackClick} style={{
          padding: '8px 16px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)',
          border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600'
        }}>
          <ArrowLeft size={16} />{getBackButtonText()}
        </button>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
          📚 Reading Test
        </h2>
        <div style={{
          padding: '6px 14px', background: darkMode ? 'rgba(59, 130, 246, 0.2)' : 'rgba(255, 255, 255, 0.2)',
          borderRadius: '8px', fontSize: '14px', color: darkMode ? '#93c5fd' : '#fff', fontWeight: '600'
        }}>
          {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={toggleDarkMode} style={{
          padding: '10px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)',
          border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {testCompleted && (
          <button onClick={exportResults} style={{
            padding: '10px 16px', background: darkMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.2)',
            border: 'none', borderRadius: '10px', color: darkMode ? '#34d399' : '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600'
          }}>
            <Download size={18} />Export
          </button>
        )}
        <button onClick={() => router.push('/')} style={{
          padding: '10px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)',
          border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Home size={20} />
        </button>
      </div>
    </nav>
  );

  // ===== EXIT CONFIRMATION MODAL =====
  const ExitConfirmModal = () => {
    if (!showExitConfirm) return null;
    
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(5px)'
      }}>
        <div style={{
          background: cardBg, borderRadius: '20px', padding: '40px', maxWidth: '450px',
          width: '90%', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '15px' }}>Exit Test?</h3>
          <p style={{ fontSize: '16px', color: mutedText, marginBottom: '30px', lineHeight: '1.6' }}>
            Your progress will be lost if you exit now. Are you sure you want to go back to the setup screen?
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button onClick={() => setShowExitConfirm(false)} style={{
              padding: '14px 30px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb',
              color: textColor, border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer'
            }}>Continue Test</button>
            <button onClick={confirmExit} style={{
              padding: '14px 30px', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600',
              cursor: 'pointer', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)'
            }}>Exit Test</button>
          </div>
        </div>
      </div>
    );
  };

  // ===== LOADING TEST STATE =====
  if (fetchingTest) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: bgColor, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ width: '80px', height: '80px', border: `6px solid ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.3)'}`, borderTop: `6px solid ${darkMode ? '#93c5fd' : 'white'}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: darkMode ? '#eee' : 'white', fontSize: '20px', marginTop: '20px' }}>Loading Reading Test...</p>
        <style jsx>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ===== LOADING STATE =====
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: bgColor, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ width: '80px', height: '80px', border: `6px solid ${darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.3)'}`, borderTop: `6px solid ${darkMode ? '#93c5fd' : 'white'}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <p style={{ color: darkMode ? '#eee' : 'white', fontSize: '20px', marginTop: '20px' }}>Loading Reading Test...</p>
        <style jsx>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ===== RESULTS VIEW =====
  if (testCompleted && results) {
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '40px', paddingLeft: '20px', paddingRight: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          {/* Score Summary Card */}
          <div style={{
            background: cardBg, borderRadius: '25px', padding: '40px', marginBottom: '30px',
            boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <div style={{ fontSize: '60px', marginBottom: '15px' }}>🎉</div>
              <h1 style={{ fontSize: '42px', fontWeight: 'bold', color: textColor, margin: '0 0 10px 0' }}>
                Reading Test Complete!
              </h1>
              <p style={{ fontSize: '18px', color: mutedText, margin: 0 }}>
                {passages.length > 0 && `${passages.length} passage${passages.length > 1 ? 's' : ''}`} • Mixed Levels
              </p>
            </div>

            {/* Score Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginTop: '30px' }}>
              <div style={{ background: 'linear-gradient(135deg, #10b981, #059669)', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '8px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>{results.score_percentage || results.percentage || 0}%</div>
                <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '600', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>Score</div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #3b82f6, #2563eb)', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '8px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {typeof results.grade === 'string' && results.grade.includes('{') ? 'F' : (results.grade || 'F')}
                </div>
                <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '600', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>Grade</div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(139, 92, 246, 0.4)' }}>
                <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '8px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>{results.ielts_band}</div>
                <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '600', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>IELTS Band</div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(245, 158, 11, 0.4)' }}>
                <div style={{ fontSize: '40px', fontWeight: 'bold', marginBottom: '8px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>{results.correct_answers}/{results.total_questions}</div>
                <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '600', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>Correct</div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #ec4899, #db2777)', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(236, 72, 153, 0.4)' }}>
                <div style={{ fontSize: '40px', fontWeight: 'bold', marginBottom: '8px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>{results.time_taken_formatted || formatTime(results.time_taken_seconds)}</div>
                <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '600', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>Time</div>
              </div>

              {(results.reading_speed_wpm > 0 || results.reading_speed > 0) && (
                <div style={{ background: 'linear-gradient(135deg, #14b8a6, #0d9488)', borderRadius: '20px', padding: '30px 20px', textAlign: 'center', color: 'white', boxShadow: '0 10px 30px rgba(20, 184, 166, 0.4)' }}>
                  <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '8px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>{results.reading_speed_wpm || results.reading_speed || 0}</div>
                  <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '600', textShadow: '1px 1px 2px rgba(0,0,0,0.3)' }}>WPM</div>
                </div>
              )}
            </div>

            {/* Feedback Section */}
            {results.feedback && (
              <div style={{
                marginTop: '30px', padding: '25px',
                background: (results.score_percentage || results.percentage || 0) >= 70 
                  ? (darkMode ? 'rgba(16, 185, 129, 0.2)' : 'linear-gradient(135deg, #d1fae5, #a7f3d0)')
                  : (darkMode ? 'rgba(245, 158, 11, 0.2)' : 'linear-gradient(135deg, #fef3c7, #fde68a)'),
                borderRadius: '15px',
                border: `2px solid ${(results.score_percentage || results.percentage || 0) >= 70 ? '#86efac' : '#fbbf24'}`
              }}>
                <h3 style={{ fontSize: '22px', fontWeight: 'bold', color: (results.score_percentage || results.percentage || 0) >= 70 ? '#10B981' : '#F59E0B', margin: '0 0 10px 0' }}>
                  📊 {results.feedback?.summary || results.feedback?.message || 'Test completed!'}
                </h3>
                
                {results.feedback.strengths && results.feedback.strengths.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <strong style={{ color: '#10B981' }}>Strengths:</strong>
                    <ul style={{ margin: '5px 0 0 20px', color: textColor }}>{results.feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                )}
                {results.feedback.areas_to_improve && results.feedback.areas_to_improve.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <strong style={{ color: '#F59E0B' }}>Areas to Improve:</strong>
                    <ul style={{ margin: '5px 0 0 20px', color: textColor }}>{results.feedback.areas_to_improve.map((a, i) => <li key={i}>{a}</li>)}</ul>
                  </div>
                )}
                {results.feedback.tips && results.feedback.tips.length > 0 && (
                  <div style={{ marginTop: '15px' }}>
                    <strong style={{ color: '#3B82F6' }}>Tips:</strong>
                    <ul style={{ margin: '5px 0 0 20px', color: textColor }}>{results.feedback.tips.map((t, i) => <li key={i}>{t}</li>)}</ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Detailed Results */}
          <div style={{
            background: cardBg, borderRadius: '25px', padding: '40px', marginBottom: '30px',
            boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: textColor, marginBottom: '25px' }}>📝 Detailed Results</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {results.question_results && results.question_results.length > 0 ? (
                results.question_results.map((qr, idx) => (
                  <div key={idx} style={{
                    padding: '20px', borderRadius: '12px', border: '2px solid',
                    borderColor: qr.is_correct ? '#86efac' : '#fca5a5',
                    background: qr.is_correct ? (darkMode ? 'rgba(16, 185, 129, 0.1)' : '#f0fdf4') : (darkMode ? 'rgba(239, 68, 68, 0.1)' : '#fef2f2')
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      {qr.is_correct ? <CheckCircle style={{ width: '24px', height: '24px', color: '#10b981' }} /> : <XCircle style={{ width: '24px', height: '24px', color: '#ef4444' }} />}
                      <span style={{ fontSize: '16px', fontWeight: 'bold', color: qr.is_correct ? '#10b981' : '#ef4444' }}>
                        {qr.is_correct ? 'Correct' : 'Incorrect'}
                      </span>
                      {qr.question_type && (
                        <span style={{ padding: '4px 10px', background: darkMode ? 'rgba(59, 130, 246, 0.2)' : '#dbeafe', borderRadius: '6px', fontSize: '12px', color: darkMode ? '#93c5fd' : '#1e40af', fontWeight: '600', marginLeft: 'auto' }}>
                          {qr.question_type.replace(/_/g, ' ').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '16px', fontWeight: '600', color: textColor, marginBottom: '10px' }}>Q{qr.question_number || idx + 1}. {qr.question_text}</p>
                    <p style={{ fontSize: '15px', color: mutedText, marginBottom: '5px' }}><strong>Your Answer:</strong> {qr.user_answer || 'Not answered'}</p>
                    <p style={{ fontSize: '15px', color: '#10b981', fontWeight: '600' }}><strong>Correct Answer:</strong> {qr.correct_answer || 'Not available'}</p>
                    {qr.explanation && (
                      <p style={{ fontSize: '14px', color: mutedText, marginTop: '10px', padding: '10px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#f9fafb', borderRadius: '8px', fontStyle: 'italic' }}>
                        💡 {qr.explanation}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div style={{ padding: '40px', textAlign: 'center', color: mutedText, background: darkMode ? 'rgba(255,255,255,0.05)' : '#f9fafb', borderRadius: '12px' }}>
                  <p style={{ fontSize: '18px', margin: 0 }}>No detailed results available</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => { setTestStarted(false); setTestCompleted(false); setResults(null); setPassages([]); setQuestions([]); setUserAnswers({}); setCurrentPassageIndex(0); }}
              style={{
                padding: '16px 40px', background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white',
                border: 'none', borderRadius: '15px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 10px 30px rgba(16, 185, 129, 0.4)', display: 'flex', alignItems: 'center', gap: '10px'
              }}>
              <RefreshCw size={20} />Take Another Test
            </button>
            <button onClick={() => { window.dispatchEvent(new Event('storage')); router.push('/pre-assessment'); }}
              style={{
                padding: '16px 40px', background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', color: 'white',
                border: 'none', borderRadius: '15px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer',
                boxShadow: '0 10px 30px rgba(59, 130, 246, 0.4)', display: 'flex', alignItems: 'center', gap: '10px'
              }}>
              <ArrowLeft size={20} />Continue Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== TEST IN PROGRESS VIEW =====
  if (testStarted && passages && passages.length > 0 && questions && questions.length > 0) {
    const question = getCurrentQuestion();
    const currentPassage = passages[currentPassageIndex] || passages[0];
    const questionPassage = passages.find(p => question.passage_number === p.passage_number) || currentPassage;
    const questionType = question.type || question.question_type || '';
    
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '20px', paddingLeft: '20px', paddingRight: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <ExitConfirmModal />
        
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Header with timer */}
          <div style={{
            background: cardBg, borderRadius: '20px', padding: '20px 30px', marginBottom: '25px',
            boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px',
            border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
          }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, margin: '0 0 5px 0' }}>📚 {questionPassage.title}</h2>
              <p style={{ fontSize: '14px', color: mutedText, margin: 0 }}>
                Question {currentQuestionIndex + 1} of {questions.length} • Passage {questionPassage.passage_number} of {passages.length} • {questionPassage.word_count} words
              </p>
            </div>
            <div style={{
              padding: '12px 24px',
              background: timeLeft < 60 ? 'linear-gradient(135deg, #ef4444, #dc2626)' : 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
              borderRadius: '12px', color: 'white', display: 'flex', alignItems: 'center', gap: '10px'
            }}>
              <Clock style={{ width: '20px', height: '20px' }} />
              <span style={{ fontSize: '20px', fontWeight: 'bold' }}>{formatTime(timeLeft)}</span>
            </div>
          </div>

          {/* Main content grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 400px', gap: '25px' }}>
            {/* Passage panel */}
            <div style={{
              background: cardBg, borderRadius: '20px', padding: '35px',
              boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)',
              maxHeight: '75vh', overflowY: 'auto',
              border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '15px', borderBottom: `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'}` }}>
                <div>
                  <span style={{ display: 'inline-block', padding: '6px 14px', background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', color: 'white', borderRadius: '20px', fontSize: '13px', fontWeight: 'bold', marginBottom: '10px' }}>
                    {questionPassage.category?.charAt(0).toUpperCase() + questionPassage.category?.slice(1) || 'Reading Passage'} - Passage {questionPassage.passage_number}
                  </span>
                  <h3 style={{ fontSize: '26px', fontWeight: 'bold', color: textColor, margin: '8px 0 0 0' }}>{questionPassage.title}</h3>
                </div>
              </div>
              <div style={{ fontSize: '17px', lineHeight: '1.9', color: darkMode ? '#d1d5db' : '#374151', whiteSpace: 'pre-line', padding: '20px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#f9fafb', borderRadius: '12px' }}>
                {questionPassage.text || questionPassage.passage}
              </div>
            </div>

            {/* Question panel */}
            <div>
              <div style={{
                background: cardBg, borderRadius: '20px', padding: '30px',
                boxShadow: darkMode ? '0 10px 40px rgba(0,0,0,0.5)' : '0 10px 40px rgba(0,0,0,0.3)',
                position: 'sticky', top: '100px',
                border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
              }}>
                <div style={{ marginBottom: '20px', padding: '15px', background: darkMode ? 'rgba(59, 130, 246, 0.2)' : 'linear-gradient(135deg, #dbeafe, #bfdbfe)', borderRadius: '12px' }}>
                  <p style={{ fontSize: '14px', color: darkMode ? '#93c5fd' : '#1e40af', margin: 0, fontWeight: '600' }}>
                    Question {currentQuestionIndex + 1} of {questions.length}
                    {questionType && ` • ${questionType.replace(/_/g, ' ').toUpperCase()}`}
                  </p>
                </div>

                <h4 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '20px', lineHeight: '1.6' }}>{question.question}</h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '25px' }}>
                  {question.options && question.options.length > 0 ? (
                    question.options.map((option, idx) => {
                      const isSelected = userAnswers[question.id] === option.id;
                      const isTFNG = questionType === 'true_false_ng';
                      
                      let displayText;
                      if (isTFNG) {
                        const tfngLabels = ['TRUE', 'FALSE', 'NOT GIVEN'];
                        displayText = tfngLabels[idx] || option.text || option.id;
                      } else {
                        displayText = option.id !== option.text ? `${option.id}. ${option.text}` : option.text;
                      }
                      
                      return (
                        <button key={idx} onClick={() => handleAnswerSelect(question.id, option.id)}
                          style={{
                            width: '100%', padding: '16px 18px', borderRadius: '12px', border: '2px solid',
                            borderColor: isSelected ? '#3B82F6' : (darkMode ? 'rgba(255,255,255,0.2)' : '#d1d5db'),
                            background: isSelected ? (darkMode ? 'rgba(59, 130, 246, 0.2)' : '#dbeafe') : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'),
                            color: isSelected ? '#3B82F6' : textColor, fontSize: '15px', textAlign: 'left',
                            cursor: 'pointer', lineHeight: '1.6', fontWeight: isSelected ? '600' : '400'
                          }}>
                          {displayText}
                        </button>
                      );
                    })
                  ) : (
                    <input type="text" value={userAnswers[question.id] || ''} onChange={(e) => handleAnswerSelect(question.id, e.target.value)}
                      placeholder="Type your answer here..."
                      style={{
                        width: '100%', padding: '16px 18px', borderRadius: '12px',
                        border: `2px solid ${darkMode ? 'rgba(255,255,255,0.2)' : '#d1d5db'}`,
                        background: darkMode ? 'rgba(255,255,255,0.05)' : 'white',
                        color: textColor, fontSize: '16px', outline: 'none'
                      }}
                    />
                  )}
                </div>

                {/* Navigation buttons */}
                <div style={{ display: 'flex', gap: '10px', marginTop: '25px' }}>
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
                    <button onClick={handleSubmitTest} disabled={submitting}
                      style={{
                        flex: 1, padding: '14px',
                        background: submitting ? '#9ca3af' : 'linear-gradient(135deg, #10b981, #059669)',
                        color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: 'bold',
                        cursor: submitting ? 'not-allowed' : 'pointer',
                        boxShadow: submitting ? 'none' : '0 4px 12px rgba(16, 185, 129, 0.4)'
                      }}>{submitting ? 'Submitting...' : 'Submit Test ✓'}</button>
                  ) : (
                    <button onClick={handleNextQuestion} disabled={!userAnswers[question.id]}
                      style={{
                        flex: 1, padding: '14px',
                        background: userAnswers[question.id] ? 'linear-gradient(135deg, #3B82F6, #1D4ED8)' : (darkMode ? 'rgba(255,255,255,0.05)' : '#e5e7eb'),
                        color: userAnswers[question.id] ? 'white' : '#9ca3af',
                        border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: 'bold',
                        cursor: userAnswers[question.id] ? 'pointer' : 'not-allowed',
                        boxShadow: userAnswers[question.id] ? '0 4px 12px rgba(59, 130, 246, 0.4)' : 'none'
                      }}>Next →</button>
                  )}
                </div>

                {/* Progress bar */}
                <div style={{ marginTop: '25px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '13px', color: mutedText, fontWeight: '600' }}>Progress</span>
                    <span style={{ fontSize: '13px', color: '#3B82F6', fontWeight: 'bold' }}>{Object.keys(userAnswers).length} / {questions.length} answered</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{ width: `${(Object.keys(userAnswers).length / questions.length) * 100}%`, height: '100%', background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)', transition: 'width 0.3s ease', borderRadius: '10px' }}></div>
                  </div>
                </div>

                {/* Question navigation dots */}
                <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                  {questions.map((q, idx) => (
                    <button key={idx} onClick={() => setCurrentQuestionIndex(idx)}
                      style={{
                        width: '32px', height: '32px', borderRadius: '8px', border: 'none',
                        background: idx === currentQuestionIndex ? '#3B82F6' : userAnswers[q.id] ? '#10b981' : (darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb'),
                        color: idx === currentQuestionIndex || userAnswers[q.id] ? 'white' : mutedText,
                        fontSize: '12px', fontWeight: 'bold', cursor: 'pointer'
                      }}>{idx + 1}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== START SCREEN - NO DIFFICULTY SELECTION =====
  return (
    <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '40px', paddingLeft: '20px', paddingRight: '20px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <NavBar />
      
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Error display */}
        {error && (
          <div style={{ background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#fef2f2', border: '2px solid #fca5a5', borderRadius: '15px', padding: '20px', marginBottom: '20px', color: '#ef4444' }}>
            <strong>Error:</strong> {error}
            <button onClick={() => setError(null)} style={{ float: 'right', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '18px' }}>×</button>
          </div>
        )}

        <div style={{
          background: cardBg, borderRadius: '25px', padding: '50px',
          boxShadow: darkMode ? '0 20px 60px rgba(0,0,0,0.5)' : '0 20px 60px rgba(0,0,0,0.3)',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{
              display: 'inline-block', padding: '20px',
              background: 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
              borderRadius: '20px', marginBottom: '20px',
              boxShadow: '0 10px 30px rgba(59, 130, 246, 0.4)'
            }}>
              <BookOpen style={{ width: '48px', height: '48px', color: 'white' }} />
            </div>
            <h1 style={{ fontSize: '42px', fontWeight: 'bold', color: textColor, margin: '0 0 15px 0' }}>
              Reading Comprehension
            </h1>
            <p style={{ fontSize: '18px', color: mutedText, margin: 0 }}>
              Test your reading skills with IELTS-style passages
            </p>
          </div>

          {/* Features grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
            <div style={{ padding: '25px', background: darkMode ? 'rgba(59, 130, 246, 0.1)' : 'linear-gradient(135deg, #dbeafe, #bfdbfe)', borderRadius: '15px', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>📖</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#93c5fd' : '#1e40af', marginBottom: '5px' }}>Real Passages</div>
              <div style={{ fontSize: '14px', color: darkMode ? '#60a5fa' : '#1e3a8a' }}>Academic content</div>
            </div>
            <div style={{ padding: '25px', background: darkMode ? 'rgba(139, 92, 246, 0.1)' : 'linear-gradient(135deg, #e0e7ff, #c7d2fe)', borderRadius: '15px', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>⏱️</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#a78bfa' : '#4338ca', marginBottom: '5px' }}>Timed Test</div>
              <div style={{ fontSize: '14px', color: darkMode ? '#818cf8' : '#3730a3' }}>IELTS-style timing</div>
            </div>
            <div style={{ padding: '25px', background: darkMode ? 'rgba(16, 185, 129, 0.1)' : 'linear-gradient(135deg, #d1fae5, #a7f3d0)', borderRadius: '15px', textAlign: 'center' }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>📊</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#34d399' : '#047857', marginBottom: '5px' }}>IELTS Scoring</div>
              <div style={{ fontSize: '14px', color: darkMode ? '#6ee7b7' : '#065f46' }}>Band score results</div>
            </div>
          </div>

          {/* Mixed levels description */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <p style={{ fontSize: '16px', color: mutedText, marginBottom: '16px', lineHeight: '1.6' }}>
              A passage will be randomly selected from all difficulty levels for a comprehensive assessment.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                // { emoji: '🟢', label: 'Beginner' },
                // { emoji: '🟡', label: 'Intermediate' },
                // { emoji: '🔴', label: 'Advanced' },
              ].map((b, i) => (
                <span key={i} style={{
                  padding: '8px 16px', borderRadius: '20px', fontSize: '14px', fontWeight: '600',
                  background: darkMode ? 'rgba(255,255,255,0.08)' : '#F3F4F6', color: mutedText
                }}>
                  {b.emoji} {b.label}
                </span>
              ))}
            </div>
          </div>

          {/* Start button */}
          <button onClick={handleStartTest} disabled={fetchingTest}
            style={{
              width: '100%', padding: '20px',
              background: fetchingTest ? '#9ca3af' : 'linear-gradient(135deg, #3B82F6, #1D4ED8)',
              color: 'white', border: 'none', borderRadius: '15px', fontSize: '20px', fontWeight: 'bold',
              cursor: fetchingTest ? 'not-allowed' : 'pointer',
              boxShadow: fetchingTest ? 'none' : '0 10px 30px rgba(59, 130, 246, 0.4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
            }}>
            {fetchingTest ? (
              <><RefreshCw size={24} style={{ animation: 'spin 1s linear infinite' }} />Loading Test...</>
            ) : (
              <>🚀 Start Reading Test</>
            )}
          </button>

          <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: mutedText }}>
            📝 You'll read one passage and answer comprehension questions.
            <br />Grading based on official IELTS band descriptors.
          </p>
        </div>
      </div>

      <style jsx>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
    </div>
  );
}