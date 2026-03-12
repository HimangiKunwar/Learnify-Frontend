// frontend/src/app/pre-assessment/listening/page.js
// INTEGRATED LISTENING TEST MODULE - Audio Clips + Video Listening
// Uses centralized API service - NO hardcoded URLs
// UPDATED: Difficulty labels removed - all levels mixed randomly
'use client'
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Headphones, Play, Pause, RotateCcw, Loader, Volume2, AlertCircle, 
  Moon, Sun, Download, Home, ArrowLeft, Video, Music, ExternalLink,
  Clock, Star, Filter, CheckCircle, XCircle, ChevronRight, Search,
  Globe, BookOpen, BarChart3, Award, RefreshCw, Eye
} from 'lucide-react';
import { 
  listeningAPI, 
  videoListeningAPI, 
  getAuthToken, 
  isTokenExpired,
  preAssessmentAPI
} from '@/services/api';

export default function ListeningTestPage() {
  const router = useRouter();
  
  // ============================================
  // Core State
  // ============================================
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Test Mode: 'selection' | 'audio' | 'video'
  const [testMode, setTestMode] = useState('selection');
  
  // ============================================
  // AUDIO CLIPS TEST STATE
  // ============================================
  const [testStarted, setTestStarted] = useState(false);
  const [currentAudioIndex, setCurrentAudioIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [testData, setTestData] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [audioLoading, setAudioLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [debugInfo, setDebugInfo] = useState('');
  const [startTime, setStartTime] = useState(Date.now());
  const [showReview, setShowReview] = useState(false);
  const [listeningTestId, setListeningTestId] = useState(null);
  const audioRef = useRef(null);

  // ============================================
  // VIDEO LISTENING TEST STATE
  // ============================================
  const [videoTestView, setVideoTestView] = useState('browse'); // 'browse' | 'watch' | 'test' | 'results'
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoQuestions, setVideoQuestions] = useState([]);
  const [videoAnswers, setVideoAnswers] = useState({});
  const [videoCurrentQuestion, setVideoCurrentQuestion] = useState(0);
  const [videoTestResult, setVideoTestResult] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoAttemptId, setVideoAttemptId] = useState(null);
  const [videoFilters, setVideoFilters] = useState({
    category: '',
    accent: ''
  });
  const [videoSearchQuery, setVideoSearchQuery] = useState('');
  const [userVideoStats, setUserVideoStats] = useState(null);
  const [showVideoReview, setShowVideoReview] = useState(false);
  
  // ============================================
  // EXIT CONFIRMATION STATE
  // ============================================
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // ============================================
  // Theme & Colors
  // ============================================
  const bgColor = darkMode ? '#0f172a' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#1e293b' : 'white';
  const textColor = darkMode ? '#f1f5f9' : '#1F2937';
  const mutedText = darkMode ? '#94a3b8' : '#6B7280';
  const borderColor = darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';

  // ============================================
  // Auth Check Helper
  // ============================================
  const checkAuth = () => {
    const token = getAuthToken();
    if (!token) return false;
    if (isTokenExpired(token)) return false;
    return true;
  };

  // ============================================
  // HELPER: Extract option text (handles both string and object formats)
  // ============================================
  const getOptionText = (option) => {
    if (typeof option === 'string') return option;
    if (option && typeof option === 'object') {
      return option.text || option.label || option.value || JSON.stringify(option);
    }
    return String(option);
  };

  const getOptionId = (option, idx) => {
    if (option && typeof option === 'object' && option.id) {
      return option.id;
    }
    return String.fromCharCode(65 + idx);
  };

  // ============================================
  // Initialize & Auth Check
  // ============================================
  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved) setDarkMode(JSON.parse(saved));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      if (!checkAuth()) {
        setDebugInfo('⚠️ Authentication required. Redirecting to login...');
        setTimeout(() => {
          router.push('/login?redirect=/pre-assessment/listening');
        }, 2000);
        return;
      }
      
      setDebugInfo('');
      setLoading(false);
    };
    
    initAuth();
  }, [router]);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  // ============================================
  // HELPER: Get random difficulty
  // ============================================
  const getRandomDifficulty = () => {
    const difficulties = ['easy', 'medium', 'hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
  };

  // ============================================
  // VIDEO LISTENING FUNCTIONS
  // ============================================
  
  const fetchVideoCategories = async () => {
    try {
      const result = await videoListeningAPI.getCategories();
      if (result.success) {
        setCategories(result.data.categories || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchVideos = async () => {
    setVideoLoading(true);
    setErrorMessage('');
    
    try {
      const filters = {};
      if (videoFilters.category) {
        filters.category = typeof videoFilters.category === 'object' 
          ? videoFilters.category.id 
          : videoFilters.category;
      }
      if (videoFilters.accent) filters.accent = videoFilters.accent;
      if (videoSearchQuery) filters.search = videoSearchQuery;
      
      const result = await videoListeningAPI.getVideos(
        filters.category, 
        null,  // no difficulty filter - show all
        1, 
        filters.accent, 
        filters.search
      );
      
      if (result.success) {
        setVideos(result.data.videos || []);
      } else {
        if (result.code === 'UNAUTHORIZED') {
          setErrorMessage('Session expired. Please login again.');
          setTimeout(() => router.push('/login?redirect=/pre-assessment/listening'), 2000);
        } else {
          setErrorMessage(result.error || 'Failed to load videos');
        }
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
      setErrorMessage('Failed to load videos. Please check if the backend is running.');
    } finally {
      setVideoLoading(false);
    }
  };

  const fetchVideoStats = async () => {
    try {
      const result = await videoListeningAPI.getStats();
      if (result.success) {
        setUserVideoStats(result.data);
      } else {
        setUserVideoStats({ tests_taken: 0, average_score: 0, videos_watched: 0, best_score: 0 });
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      setUserVideoStats({ tests_taken: 0, average_score: 0, videos_watched: 0, best_score: 0 });
    }
  };

  // Start video test - no difficulty selection, mixed questions
  const startVideoTest = async (video) => {
    setVideoLoading(true);
    setErrorMessage('');
    
    try {
      console.log('🎬 Starting video test for:', video.title);
      console.log('📊 Difficulty: mixed (all levels)');
      
      // Pass null for difficulty to get mixed questions
      const result = await videoListeningAPI.startTest(video.id, null, 10);
      
      if (result.success) {
        const questions = result.data.questions || [];
        console.log('📝 Questions received:', questions.length);
        
        if (questions.length === 0) {
          setErrorMessage('No questions available for this video. Try another video.');
          return;
        }
        
        setSelectedVideo(video);
        setVideoQuestions(questions);
        setVideoAnswers({});
        setVideoCurrentQuestion(0);
        setVideoTestView('test');
        setVideoAttemptId(result.data.attempt_id);
      } else {
        if (result.code === 'UNAUTHORIZED') {
          setErrorMessage('Session expired. Please login again.');
          setTimeout(() => router.push('/login?redirect=/pre-assessment/listening'), 2000);
        } else {
          setErrorMessage(result.error || 'Failed to start test. Make sure questions have been generated for this video.');
        }
      }
    } catch (error) {
      console.error('Error starting test:', error);
      setErrorMessage('Failed to start test. Please try again.');
    } finally {
      setVideoLoading(false);
    }
  };

  // ============================================
  // FIXED: Submit video test with comprehensive answer formats
  // ============================================
  const submitVideoTest = async () => {
    setVideoLoading(true);
    setErrorMessage('');
    
    try {
      const answersById = {};
      const answersByNumber = {};
      const answersArray = [];
      
      videoQuestions.forEach((question, idx) => {
        const qId = question.id;
        const qNumber = question.question_number || (idx + 1);
        const userSelectedText = videoAnswers[qId];
        
        let answerLetter = '';
        const options = question.options || [];
        options.forEach((option, optIdx) => {
          const optText = getOptionText(option);
          const optId = getOptionId(option, optIdx);
          if (optText === userSelectedText) {
            answerLetter = optId;
          }
        });
        
        const finalAnswer = userSelectedText || '';
        answersById[qId] = finalAnswer;
        answersByNumber[qNumber] = finalAnswer;
        answersArray.push({
          question_id: qId,
          question_number: qNumber,
          answer: answerLetter || finalAnswer,
          answer_text: finalAnswer,
          selected_option: answerLetter
        });
      });
      
      const result = await videoListeningAPI.submitTest(videoAttemptId, answersById);
      
      if (result.success) {
        const data = result.data;
        
        const mappedResult = {
          score: data.results?.score_percentage || data.score_percentage || data.score || 0,
          correct_count: data.results?.correct_answers || data.correct_answers || data.correct_count || 0,
          total_questions: data.results?.total_questions || data.total_questions || 0,
          grade: data.results?.grade || data.grade || '-',
          ielts_band: data.results?.ielts_listening || data.ielts_listening || data.ielts_band || '-',
          details: (data.detailed_results || data.details || []).map((item, idx) => {
            const question = videoQuestions[idx];
            const frontendAnswer = question ? videoAnswers[question.id] : null;
            
            return {
              question: item.question_text || item.question,
              question_number: item.question_number,
              user_answer: item.user_answer || frontendAnswer || 'Not answered',
              correct_answer: item.correct_answer,
              is_correct: item.is_correct,
              explanation: item.explanation
            };
          }),
          feedback: data.feedback || {},
          frontend_answers: videoAnswers
        };
        
        setVideoTestResult(mappedResult);
        setVideoTestView('results');
        
        saveVideoListeningProgress(mappedResult.score, {
          total_questions: mappedResult.total_questions,
          correct_answers: mappedResult.correct_count,
          time_spent: 0,
          difficulty: 'mixed',
          metrics: {
            test_type: 'video',
            video_id: selectedVideo?.id,
            video_title: selectedVideo?.title,
            grade: mappedResult.grade,
            ielts_band: mappedResult.ielts_band
          },
          detailed_results: mappedResult.details,
          feedback: mappedResult.feedback
        });
      } else {
        if (result.code === 'UNAUTHORIZED') {
          setErrorMessage('Session expired. Please login again.');
        } else {
          setErrorMessage(result.error || 'Failed to submit test');
        }
      }
    } catch (error) {
      console.error('Error submitting test:', error);
      setErrorMessage('Failed to submit test. Please try again.');
    } finally {
      setVideoLoading(false);
    }
  };

  // Save video listening progress - NOW SAVES TO DATABASE
  const saveVideoListeningProgress = async (percentage, extraData = {}) => {
    console.log('💾 Saving listening test results to database...');
    
    try {
      const apiData = {
        skill_type: 'listening',
        score: percentage,
        total_questions: extraData.total_questions || 0,
        correct_answers: extraData.correct_answers || 0,
        time_spent: extraData.time_spent || 0,
        metrics: {
          test_type: extraData.metrics?.test_type || 'audio',
          difficulty: 'mixed',
          ...extraData.metrics
        },
        detailed_results: extraData.detailed_results || [],
        feedback: extraData.feedback || {}
      };
      
      const apiResponse = await preAssessmentAPI.saveSkillResult(apiData);
      if (apiResponse.success) {
        console.log('✅ Listening result saved to database!', apiResponse);
      }
    } catch (apiError) {
      console.error('⚠️ API save failed:', apiError);
    }
    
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
          
          if (!currentScores.listening || percentage > currentScores.listening) {
            currentProgress.listening = true;
            currentScores.listening = percentage;
            
            localStorage.setItem(progressKey, JSON.stringify(currentProgress));
            localStorage.setItem(scoresKey, JSON.stringify(currentScores));
          }
        }
      } catch (error) {
        console.error('❌ LocalStorage save error:', error);
      }
    }
  };

  useEffect(() => {
    if (testMode === 'video' && videoTestView === 'browse') {
      fetchVideoCategories();
      fetchVideos();
      fetchVideoStats();
    }
  }, [testMode, videoTestView]);

  useEffect(() => {
    if (testMode === 'video' && videoTestView === 'browse') {
      fetchVideos();
    }
  }, [videoFilters, videoSearchQuery]);

  // ============================================
  // AUDIO CLIPS FUNCTIONS
  // ============================================
  
  const handleStartAudioTest = async () => {
    setAudioLoading(true);
    setErrorMessage('');
    setDebugInfo('🎵 Loading test from server...');
    
    try {
      if (!checkAuth()) {
        setErrorMessage('Authentication required. Please login again.');
        router.push('/login?redirect=/pre-assessment/listening');
        return;
      }
      
      // Randomly pick a difficulty for mixed experience
      const randomDiff = getRandomDifficulty();
      console.log(`🎲 Randomly selected difficulty: ${randomDiff}`);
      
      const result = await listeningAPI.getTest(randomDiff, 3);
      
      if (!result.success) {
        if (result.code === 'UNAUTHORIZED') {
          setErrorMessage('Your session has expired. Please login again.');
          setTimeout(() => router.push('/login?redirect=/pre-assessment/listening'), 2000);
          return;
        }
        throw new Error(result.error || 'Failed to load test');
      }
      
      const data = result.data;
      
      const transformedData = data.clips.map(clip => ({
        id: clip.id,
        title: clip.title,
        transcript: clip.transcript,
        audio_url: clip.audio_url,
        duration: clip.duration,
        questions: clip.questions.map(q => ({
          id: q.id,
          question: q.question,
          options: q.options.map(opt => opt.substring(3)),
          correctAnswer: ['A', 'B', 'C', 'D'].indexOf(q.correct_answer),
          explanation: q.explanation
        }))
      }));
      
      setTestData(transformedData);
      setTestStarted(true);
      setCurrentAudioIndex(0);
      setCurrentQuestionIndex(0);
      setSelectedAnswers({});
      setStartTime(Date.now());
      setDebugInfo('✅ Test ready! Click Play to listen.');
      setListeningTestId(data.test_id);
      
    } catch (error) {
      console.error('❌ Error loading test:', error);
      setErrorMessage(`Failed to load test: ${error.message}`);
    } finally {
      setAudioLoading(false);
    }
  };

  const loadAudioForCurrentPassage = async () => {
    if (!testData[currentAudioIndex]) return;
    
    const passage = testData[currentAudioIndex];
    
    if (passage.audio_url && audioRef.current) {
      setDebugInfo('🎵 Loading audio...');
      audioRef.current.src = passage.audio_url;
      audioRef.current.load();
      
      audioRef.current.onloadeddata = () => {
        setDebugInfo(`✅ Audio ready (${Math.round(audioRef.current.duration)}s)`);
      };
      
      audioRef.current.onerror = () => {
        setDebugInfo('❌ Audio loading error');
        setErrorMessage('Failed to load audio. Please try again.');
      };
    }
  };

  useEffect(() => {
    if (testStarted && testData.length > 0) {
      loadAudioForCurrentPassage();
    }
  }, [currentAudioIndex, testStarted]);

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play()
          .then(() => setDebugInfo('▶️ Playing audio...'))
          .catch(err => setErrorMessage(`Unable to play audio: ${err.message}`));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleReplay = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play()
        .then(() => {
          setIsPlaying(true);
          setDebugInfo('🔄 Replaying audio...');
        })
        .catch(err => setDebugInfo(`❌ Replay error: ${err.message}`));
    }
  };

  const handleAnswerSelect = (questionId, answerIndex) => {
    const key = `${currentAudioIndex}-${questionId}`;
    setSelectedAnswers({ ...selectedAnswers, [key]: answerIndex });
  };

  const handleNextAudio = () => {
    if (currentAudioIndex < testData.length - 1) {
      setCurrentAudioIndex(currentAudioIndex + 1);
      setCurrentQuestionIndex(0);
      setIsPlaying(false);
      setShowTranscript(false);
    } else {
      calculateAudioScore();
    }
  };

  const calculateAudioScore = async () => {
    let correct = 0;
    let total = 0;
    
    testData.forEach((audio, audioIdx) => {
      audio.questions.forEach((q) => {
        total++;
        const userAnswer = selectedAnswers[`${audioIdx}-${q.id}`];
        if (userAnswer === q.correctAnswer) correct++;
      });
    });
    
    const percentage = Math.round((correct / total) * 100);
    setScore(percentage);
    
    try {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      
      const formattedAnswers = Object.keys(selectedAnswers).map(key => {
        const [audioIdx, questionId] = key.split('-');
        const answerIndex = selectedAnswers[key];
        const answerLetter = ['A', 'B', 'C', 'D'][answerIndex];
        
        return {
          question_id: parseInt(questionId),
          selected_answer: answerLetter
        };
      });
      
      await listeningAPI.submitTest({
        test_id: listeningTestId,
        answers: formattedAnswers,
        time_spent: timeSpent,
        questions: testData.flatMap((audio) => 
          audio.questions.map(q => ({
            id: q.id,
            question: q.question,
            correct_answer: ['A', 'B', 'C', 'D'][q.correctAnswer],
            question_type: 'comprehension'
          }))
        ),
        clips: testData.map((audio) => ({ id: audio.id }))
      });
    } catch (error) {
      console.warn('⚠️ Failed to submit to backend:', error);
    }
    
    setTestCompleted(true);
    
    const totalQuestions = testData.reduce((sum, audio) => sum + audio.questions.length, 0);
    const correctAnswers = Object.keys(selectedAnswers).filter(key => {
      const [audioIdx, questionId] = key.split('-');
      const audio = testData[parseInt(audioIdx)];
      const question = audio.questions.find(q => q.id === parseInt(questionId));
      return selectedAnswers[key] === question.correctAnswer;
    }).length;
    
    await saveVideoListeningProgress(percentage, {
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
      time_spent: Math.floor((Date.now() - startTime) / 1000),
      difficulty: 'mixed',
      metrics: {
        test_type: 'audio',
        audio_clips: testData.length
      }
    });
  };

  const exportResults = () => {
    const totalQuestions = testData.reduce((sum, audio) => sum + audio.questions.length, 0);
    const correctAnswers = Object.keys(selectedAnswers).filter(key => {
      const [audioIdx, questionId] = key.split('-');
      const audio = testData[parseInt(audioIdx)];
      const question = audio.questions.find(q => q.id === parseInt(questionId));
      return selectedAnswers[key] === question.correctAnswer;
    }).length;
    
    const exportData = {
      test: 'Listening Comprehension',
      difficulty: 'mixed',
      score: score,
      correctAnswers: correctAnswers,
      totalQuestions: totalQuestions,
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `listening-test-results-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ============================================
  // BACK BUTTON HANDLERS
  // ============================================
  
  const handleBackClick = () => {
    const audioTestInProgress = testMode === 'audio' && testStarted && !testCompleted;
    const videoTestInProgress = testMode === 'video' && videoTestView === 'test';
    
    if (audioTestInProgress || videoTestInProgress) {
      setShowExitConfirm(true);
    } else if (testMode === 'audio' && testCompleted) {
      setTestStarted(false);
      setTestCompleted(false);
      setSelectedAnswers({});
      setTestData([]);
      setScore(0);
      setErrorMessage('');
      setDebugInfo('');
    } else if (testMode === 'video' && videoTestView === 'results') {
      setVideoTestView('browse');
      setSelectedVideo(null);
      setVideoTestResult(null);
      setVideoAnswers({});
      setErrorMessage('');
    } else if (testMode === 'video' && videoTestView === 'watch') {
      setVideoTestView('browse');
      setSelectedVideo(null);
      setErrorMessage('');
    } else if (testMode === 'video' && videoTestView === 'browse') {
      setTestMode('selection');
    } else if (testMode === 'audio' && !testStarted) {
      setTestMode('selection');
    } else if (testMode === 'selection') {
      router.push('/pre-assessment');
    } else {
      router.push('/pre-assessment');
    }
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    
    if (testMode === 'audio') {
      setTestStarted(false);
      setTestCompleted(false);
      setSelectedAnswers({});
      setTestData([]);
      setCurrentAudioIndex(0);
      setCurrentQuestionIndex(0);
      setScore(0);
      setIsPlaying(false);
      setErrorMessage('');
      setDebugInfo('');
    } else if (testMode === 'video') {
      setVideoTestView('browse');
      setSelectedVideo(null);
      setVideoQuestions([]);
      setVideoAnswers({});
      setVideoCurrentQuestion(0);
      setVideoTestResult(null);
      setErrorMessage('');
    }
  };

  const getBackButtonText = () => {
    const audioTestInProgress = testMode === 'audio' && testStarted && !testCompleted;
    const videoTestInProgress = testMode === 'video' && videoTestView === 'test';
    
    if (audioTestInProgress || videoTestInProgress) return 'Exit Test';
    if (testMode === 'audio' && testCompleted) return 'New Test';
    if (testMode === 'video' && videoTestView === 'results') return 'Browse Videos';
    if (testMode === 'video' && videoTestView === 'watch') return 'Back';
    return 'Back';
  };

  // ============================================
  // EXIT CONFIRMATION MODAL
  // ============================================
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
            Your progress will be lost if you exit now. Are you sure you want to leave?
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

  // ============================================
  // SHARED COMPONENTS
  // ============================================
  
  const NavBar = () => (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: darkMode ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(12px)',
      borderBottom: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)'}`,
      padding: '12px 24px', display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', flexWrap: 'wrap', gap: '12px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button onClick={handleBackClick} style={{
          padding: '8px 16px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)',
          border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600'
        }}>
          <ArrowLeft size={16} />{getBackButtonText()}
        </button>
        <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
          {testMode === 'audio' ? '🎵 Audio Test' : testMode === 'video' ? '📺 Video Test' : '🎧 Listening'}
        </h2>
      </div>
      
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <div style={{
          padding: '6px 12px', background: 'rgba(255, 255, 255, 0.15)',
          borderRadius: '8px', fontSize: '13px', color: '#fff', fontWeight: '500'
        }}>
          {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <button onClick={toggleDarkMode} style={{
          padding: '8px', background: 'rgba(255, 255, 255, 0.15)',
          border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer'
        }}>
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {testCompleted && testMode === 'audio' && (
          <button onClick={exportResults} style={{
            padding: '8px 12px', background: 'rgba(16, 185, 129, 0.3)',
            border: 'none', borderRadius: '8px', color: '#34d399', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: '600'
          }}>
            <Download size={16} />Export
          </button>
        )}
        <button onClick={() => router.push('/')} style={{
          padding: '8px', background: 'rgba(255, 255, 255, 0.15)',
          border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer'
        }}>
          <Home size={18} />
        </button>
      </div>
    </nav>
  );

  // ============================================
  // LOADING STATE
  // ============================================
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ textAlign: 'center', background: cardBg, borderRadius: '24px', padding: '64px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
          <div style={{ fontSize: '72px', marginBottom: '16px' }}>🎧</div>
          <div style={{ fontSize: '20px', fontWeight: '600', color: textColor }}>Loading...</div>
          {debugInfo && <div style={{ fontSize: '14px', color: mutedText, marginTop: '12px' }}>{debugInfo}</div>}
        </div>
      </div>
    );
  }

  // ============================================
  // TEST MODE SELECTION
  // ============================================
  if (testMode === 'selection') {
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{ fontSize: '80px', marginBottom: '20px' }}>🎧</div>
            <h1 style={{ fontSize: '42px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>
              Listening Comprehension
            </h1>
            <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.85)', maxWidth: '600px', margin: '0 auto' }}>
              Choose your preferred listening test format to practice and improve your comprehension skills
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '40px' }}>
            
            {/* Audio Clips Card */}
            <div onClick={() => setTestMode('audio')} style={{
              background: cardBg, borderRadius: '20px', padding: '32px', cursor: 'pointer',
              border: '2px solid transparent', boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = '#8B5CF6'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ position: 'absolute', top: 0, right: 0, width: '120px', height: '120px', background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)', borderRadius: '0 0 0 100%', opacity: 0.1 }} />
              <div style={{ width: '64px', height: '64px', background: 'linear-gradient(135deg, #8B5CF6, #7C3AED)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Music size={32} color="white" />
              </div>
              <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '12px' }}>Audio Clips</h3>
              <p style={{ fontSize: '15px', color: mutedText, marginBottom: '20px', lineHeight: '1.6' }}>
                Listen to AI-generated audio passages and answer comprehension questions. 
                Perfect for IELTS/TOEFL-style practice.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                <span style={{ padding: '6px 12px', background: darkMode ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF', color: '#8B5CF6', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>Mixed Levels</span>
                <span style={{ padding: '6px 12px', background: darkMode ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF', color: '#8B5CF6', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>Pre-generated Audio</span>
                <span style={{ padding: '6px 12px', background: darkMode ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF', color: '#8B5CF6', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>Instant Results</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#8B5CF6', fontWeight: '600' }}>
                Start Audio Test <ChevronRight size={20} />
              </div>
            </div>

            {/* Video Listening Card */}
            <div onClick={() => setTestMode('video')} style={{
              background: cardBg, borderRadius: '20px', padding: '32px', cursor: 'pointer',
              border: '2px solid transparent', boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = '#EC4899'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ position: 'absolute', top: 0, right: 0, width: '120px', height: '120px', background: 'linear-gradient(135deg, #EC4899, #DB2777)', borderRadius: '0 0 0 100%', opacity: 0.1 }} />
              <div style={{ width: '64px', height: '64px', background: 'linear-gradient(135deg, #EC4899, #DB2777)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
                <Video size={32} color="white" />
              </div>
              <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '12px' }}>Video Listening</h3>
              <p style={{ fontSize: '15px', color: mutedText, marginBottom: '20px', lineHeight: '1.6' }}>
                Watch real YouTube videos (TED Talks, documentaries, interviews) 
                and test your comprehension with AI-generated questions.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                <span style={{ padding: '6px 12px', background: darkMode ? 'rgba(236, 72, 153, 0.2)' : '#FCE7F3', color: '#EC4899', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>Real Videos</span>
                <span style={{ padding: '6px 12px', background: darkMode ? 'rgba(236, 72, 153, 0.2)' : '#FCE7F3', color: '#EC4899', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>Multiple Accents</span>
                <span style={{ padding: '6px 12px', background: darkMode ? 'rgba(236, 72, 153, 0.2)' : '#FCE7F3', color: '#EC4899', borderRadius: '20px', fontSize: '12px', fontWeight: '600' }}>TED Talks</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#EC4899', fontWeight: '600' }}>
                Browse Videos <ChevronRight size={20} />
              </div>
            </div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '16px', padding: '24px', color: 'white', backdropFilter: 'blur(10px)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BookOpen size={20} /> Both test types count toward your listening assessment
            </h3>
            <p style={{ fontSize: '14px', opacity: 0.9, lineHeight: '1.6' }}>
              Complete either test type to mark your listening module as complete. 
              Your best score will be saved automatically.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // VIDEO LISTENING MODE
  // ============================================
  if (testMode === 'video') {
    
    // Video Browse View - NO difficulty filter
    if (videoTestView === 'browse') {
      return (
        <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <NavBar />
          
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
              <h1 style={{ fontSize: '36px', fontWeight: 'bold', color: 'white', marginBottom: '12px' }}>
                📺 Video Listening Practice
              </h1>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.85)' }}>
                Watch real YouTube videos and test your comprehension
              </p>
            </div>

            {userVideoStats && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px', marginBottom: '32px' }}>
                <div style={{ background: cardBg, borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#8B5CF6' }}>{userVideoStats.tests_taken || 0}</div>
                  <div style={{ fontSize: '13px', color: mutedText }}>Tests Taken</div>
                </div>
                <div style={{ background: cardBg, borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10B981' }}>{userVideoStats.average_score || 0}%</div>
                  <div style={{ fontSize: '13px', color: mutedText }}>Avg Score</div>
                </div>
                <div style={{ background: cardBg, borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#F59E0B' }}>{userVideoStats.videos_watched || 0}</div>
                  <div style={{ fontSize: '13px', color: mutedText }}>Videos Watched</div>
                </div>
                <div style={{ background: cardBg, borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#EC4899' }}>{userVideoStats.best_score || 0}%</div>
                  <div style={{ fontSize: '13px', color: mutedText }}>Best Score</div>
                </div>
              </div>
            )}

            {/* Filters - NO difficulty dropdown */}
            <div style={{ background: cardBg, borderRadius: '16px', padding: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1', minWidth: '200px' }}>
                  <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: mutedText }} />
                  <input type="text" placeholder="Search videos..." value={videoSearchQuery}
                    onChange={(e) => setVideoSearchQuery(e.target.value)}
                    style={{
                      width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px',
                      border: `1px solid ${borderColor}`, background: darkMode ? 'rgba(255,255,255,0.05)' : '#F9FAFB',
                      color: textColor, fontSize: '14px'
                    }}
                  />
                </div>
                
                <select value={videoFilters.accent}
                  onChange={(e) => setVideoFilters({...videoFilters, accent: e.target.value})}
                  style={{
                    padding: '10px 16px', borderRadius: '8px', border: `1px solid ${borderColor}`,
                    background: darkMode ? 'rgba(255,255,255,0.05)' : '#F9FAFB',
                    color: textColor, fontSize: '14px', cursor: 'pointer'
                  }}>
                  <option value="">All Accents</option>
                  <option value="american">American</option>
                  <option value="british">British</option>
                  <option value="australian">Australian</option>
                </select>
                
                <button onClick={() => { setVideoFilters({ category: '', accent: '' }); setVideoSearchQuery(''); }}
                  style={{
                    padding: '10px 16px', borderRadius: '8px', border: 'none',
                    background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2',
                    color: '#EF4444', fontSize: '14px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: '6px'
                  }}>
                  <RefreshCw size={16} /> Reset
                </button>
              </div>
            </div>

            {errorMessage && (
              <div style={{ background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', border: '1px solid #EF4444', borderRadius: '12px', padding: '16px', marginBottom: '24px', color: darkMode ? '#FCA5A5' : '#991B1B' }}>
                {errorMessage}
              </div>
            )}

            {/* Video Grid */}
            {videoLoading ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <Loader size={40} style={{ animation: 'spin 1s linear infinite', color: 'white' }} />
                <p style={{ color: 'white', marginTop: '16px' }}>Loading videos...</p>
              </div>
            ) : videos.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', background: cardBg, borderRadius: '16px' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📭</div>
                <h3 style={{ fontSize: '20px', color: textColor, marginBottom: '8px' }}>No videos found</h3>
                <p style={{ color: mutedText, marginBottom: '24px' }}>Videos need to be imported to the database first.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                {videos.map(video => (
                  <div key={video.id} style={{
                    background: cardBg, borderRadius: '16px', overflow: 'hidden',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.15)', transition: 'transform 0.2s', cursor: 'pointer'
                  }}
                  onClick={() => { setSelectedVideo(video); setVideoTestView('watch'); }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                    <div style={{ position: 'relative', paddingBottom: '56.25%', background: '#000' }}>
                      <img
                        src={video.thumbnail_url || `https://img.youtube.com/vi/${video.youtube_id}/maxresdefault.jpg`}
                        alt={video.title}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.target.src = `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`; }}
                      />
                      <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(0,0,0,0.8)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' }}>
                        {Math.floor(video.duration_seconds / 60)}:{String(video.duration_seconds % 60).padStart(2, '0')}
                      </div>
                      {video.is_featured && (
                        <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#F59E0B', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Star size={12} /> Featured
                        </div>
                      )}
                      {!video.questions_generated && (
                        <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(239, 68, 68, 0.9)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: '600' }}>
                          No Questions
                        </div>
                      )}
                    </div>
                    
                    <div style={{ padding: '16px' }}>
                      <h3 style={{ fontSize: '16px', fontWeight: '600', color: textColor, marginBottom: '8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {video.title}
                      </h3>
                      <p style={{ fontSize: '13px', color: mutedText, marginBottom: '12px' }}>{video.channel_name}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        <span style={{
                          padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '600', textTransform: 'capitalize',
                          background: darkMode ? 'rgba(139, 92, 246, 0.2)' : '#EDE9FE', color: '#7C3AED'
                        }}>{video.accent}</span>
                        <span style={{
                          padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: '600',
                          background: darkMode ? 'rgba(59, 130, 246, 0.2)' : '#DBEAFE', color: '#2563EB'
                        }}>{video.content_type?.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Video Watch View - NO difficulty selector
    if (videoTestView === 'watch' && selectedVideo) {
      return (
        <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <NavBar />
          
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            {errorMessage && (
              <div style={{ background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', border: '1px solid #EF4444', borderRadius: '12px', padding: '16px', marginBottom: '24px', color: darkMode ? '#FCA5A5' : '#991B1B' }}>
                {errorMessage}
              </div>
            )}
            
            <div style={{ background: cardBg, borderRadius: '20px', overflow: 'hidden', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
              <div style={{ padding: '24px', borderBottom: `1px solid ${borderColor}` }}>
                <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: textColor, marginBottom: '8px' }}>{selectedVideo.title}</h2>
                <p style={{ fontSize: '14px', color: mutedText, marginBottom: '12px' }}>
                  {selectedVideo.channel_name} • {Math.floor(selectedVideo.duration_seconds / 60)} min
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{
                    padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', textTransform: 'capitalize',
                    background: darkMode ? 'rgba(139, 92, 246, 0.2)' : '#EDE9FE', color: '#7C3AED'
                  }}>{selectedVideo.accent} Accent</span>
                </div>
              </div>

              <div style={{ padding: '24px', background: darkMode ? 'rgba(59, 130, 246, 0.1)' : '#EFF6FF', borderBottom: `1px solid ${borderColor}` }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: textColor, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertCircle size={18} color="#3B82F6" /> Instructions
                </h3>
                <ol style={{ margin: 0, paddingLeft: '20px', color: mutedText, fontSize: '14px', lineHeight: '1.8' }}>
                  <li>Click the button below to watch the video on YouTube</li>
                  <li>Watch the complete video carefully (you may take notes)</li>
                  <li>Return here and click "Start Comprehension Test"</li>
                  <li>Answer the questions based on what you watched</li>
                </ol>
              </div>

              <div style={{ padding: '24px' }}>
                <a href={`https://www.youtube.com/watch?v=${selectedVideo.youtube_id}`}
                  target="_blank" rel="noopener noreferrer"
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                    width: '100%', padding: '16px', background: '#FF0000', color: 'white',
                    borderRadius: '12px', fontSize: '16px', fontWeight: '600', textDecoration: 'none',
                    marginBottom: '12px'
                  }}>
                  <ExternalLink size={20} />Watch on YouTube
                </a>
                
                <button onClick={() => startVideoTest(selectedVideo)}
                  disabled={videoLoading}
                  style={{
                    width: '100%', padding: '16px',
                    background: videoLoading ? '#D1D5DB' : 'linear-gradient(135deg, #10B981, #059669)',
                    color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px',
                    fontWeight: '600', cursor: videoLoading ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                  }}>
                  {videoLoading ? (
                    <><Loader size={20} style={{ animation: 'spin 1s linear infinite' }} />Loading Questions...</>
                  ) : (
                    <><Play size={20} />Start Comprehension Test (Mixed Questions)</>
                  )}
                </button>
              </div>

              {selectedVideo.description && (
                <div style={{ padding: '24px', borderTop: `1px solid ${borderColor}` }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: textColor, marginBottom: '8px' }}>About this video</h3>
                  <p style={{ fontSize: '14px', color: mutedText, lineHeight: '1.6' }}>{selectedVideo.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Video Test View
    if (videoTestView === 'test' && selectedVideo && videoQuestions.length > 0) {
      const currentQ = videoQuestions[videoCurrentQuestion];
      
      if (!currentQ) {
        return (
          <div style={{ minHeight: '100vh', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            <div style={{ textAlign: 'center', background: cardBg, borderRadius: '24px', padding: '64px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
              <div style={{ fontSize: '72px', marginBottom: '16px' }}>⚠️</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: textColor, marginBottom: '16px' }}>Question not found</div>
              <button onClick={() => setVideoTestView('browse')} style={{ padding: '12px 24px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Back to Videos</button>
            </div>
          </div>
        );
      }
      
      return (
        <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <NavBar />
          <ExitConfirmModal />
          
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'white', fontSize: '14px', fontWeight: '600' }}>Question {videoCurrentQuestion + 1} of {videoQuestions.length}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>{selectedVideo.title.substring(0, 40)}...</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.2)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((videoCurrentQuestion + 1) / videoQuestions.length) * 100}%`, background: 'linear-gradient(90deg, #10B981, #34D399)', borderRadius: '4px', transition: 'width 0.3s' }} />
              </div>
            </div>

            {errorMessage && (
              <div style={{ background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', border: '1px solid #EF4444', borderRadius: '12px', padding: '16px', marginBottom: '24px', color: darkMode ? '#FCA5A5' : '#991B1B' }}>
                {errorMessage}
              </div>
            )}

            <div style={{ background: cardBg, borderRadius: '20px', padding: '32px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: textColor, marginBottom: '24px', lineHeight: '1.5' }}>
                {currentQ.question_text || currentQ.question || 'Question'}
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
                {(currentQ.options || []).map((option, idx) => {
                  const optionText = getOptionText(option);
                  const optionId = getOptionId(option, idx);
                  const isSelected = videoAnswers[currentQ.id] === optionText;
                  
                  return (
                    <button key={optionId || idx}
                      onClick={() => setVideoAnswers({...videoAnswers, [currentQ.id]: optionText})}
                      style={{
                        padding: '18px 20px', borderRadius: '12px',
                        border: isSelected ? '3px solid #8B5CF6' : `2px solid ${borderColor}`,
                        background: isSelected ? (darkMode ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF') : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'),
                        cursor: 'pointer', textAlign: 'left', fontSize: '15px', color: textColor,
                        transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '12px'
                      }}>
                      <div style={{
                        width: '28px', height: '28px', borderRadius: '50%',
                        border: isSelected ? '2px solid #8B5CF6' : `2px solid ${mutedText}`,
                        background: isSelected ? '#8B5CF6' : 'transparent',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        fontSize: '12px', fontWeight: '600', color: isSelected ? 'white' : mutedText
                      }}>
                        {isSelected ? <CheckCircle size={16} color="white" /> : optionId}
                      </div>
                      <span>{optionText}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                {videoCurrentQuestion > 0 && (
                  <button onClick={() => setVideoCurrentQuestion(videoCurrentQuestion - 1)} style={{
                    flex: 1, padding: '14px', background: darkMode ? 'rgba(107, 114, 128, 0.3)' : '#6B7280',
                    color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer'
                  }}>Previous</button>
                )}
                
                {videoCurrentQuestion < videoQuestions.length - 1 ? (
                  <button onClick={() => setVideoCurrentQuestion(videoCurrentQuestion + 1)}
                    disabled={!videoAnswers[currentQ.id]}
                    style={{
                      flex: 1, padding: '14px',
                      background: videoAnswers[currentQ.id] ? '#8B5CF6' : '#D1D5DB',
                      color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600',
                      cursor: videoAnswers[currentQ.id] ? 'pointer' : 'not-allowed'
                    }}>Next Question</button>
                ) : (
                  <button onClick={submitVideoTest}
                    disabled={!videoAnswers[currentQ.id] || videoLoading}
                    style={{
                      flex: 1, padding: '14px',
                      background: (videoAnswers[currentQ.id] && !videoLoading) ? 'linear-gradient(135deg, #10B981, #059669)' : '#D1D5DB',
                      color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600',
                      cursor: (videoAnswers[currentQ.id] && !videoLoading) ? 'pointer' : 'not-allowed',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                    }}>
                    {videoLoading ? (<><Loader size={18} style={{ animation: 'spin 1s linear infinite' }} />Submitting...</>) : 'Submit Test'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Video Results View
    if (videoTestView === 'results' && videoTestResult) {
      return (
        <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <NavBar />
          
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ background: cardBg, borderRadius: '24px', padding: '48px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)', textAlign: 'center' }}>
              <div style={{ fontSize: '72px', marginBottom: '16px' }}>
                {(videoTestResult.score || 0) >= 80 ? '🎉' : (videoTestResult.score || 0) >= 60 ? '👍' : '📚'}
              </div>
              
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: textColor, marginBottom: '16px' }}>Test Completed!</h2>
              
              <div style={{
                fontSize: '56px', fontWeight: 'bold', marginBottom: '8px',
                color: (videoTestResult.score || 0) >= 80 ? '#10B981' : (videoTestResult.score || 0) >= 60 ? '#F59E0B' : '#EF4444'
              }}>
                {Math.round(videoTestResult.score || 0)}%
              </div>
              
              <p style={{ fontSize: '16px', color: mutedText, marginBottom: '24px' }}>
                {videoTestResult.correct_count || 0} out of {videoTestResult.total_questions || 0} questions correct
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '32px' }}>
                <div style={{ padding: '16px 32px', background: darkMode ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF', borderRadius: '12px' }}>
                  <div style={{ fontSize: '12px', color: mutedText, marginBottom: '4px' }}>Grade</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#8B5CF6' }}>{videoTestResult.grade || '-'}</div>
                </div>
                <div style={{ padding: '16px 32px', background: darkMode ? 'rgba(16, 185, 129, 0.2)' : '#D1FAE5', borderRadius: '12px' }}>
                  <div style={{ fontSize: '12px', color: mutedText, marginBottom: '4px' }}>IELTS Band</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10B981' }}>{videoTestResult.ielts_band || '-'}</div>
                </div>
              </div>

              <button onClick={() => setShowVideoReview(!showVideoReview)} style={{
                width: '100%', padding: '14px',
                background: darkMode ? 'rgba(59, 130, 246, 0.3)' : '#3B82F6',
                color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600',
                cursor: 'pointer', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}>
                <Eye size={18} />{showVideoReview ? 'Hide' : 'Review'} Answers
              </button>
              
              {showVideoReview && (
                <div style={{ textAlign: 'left', marginBottom: '32px' }}>
                  <h3 style={{ fontSize: '18px', fontWeight: '600', color: textColor, marginBottom: '16px' }}>Review Answers</h3>
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {videoTestResult.details && videoTestResult.details.length > 0 ? (
                      videoTestResult.details.map((detail, idx) => (
                        <div key={idx} style={{
                          padding: '16px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#F9FAFB',
                          borderRadius: '12px', marginBottom: '12px',
                          border: `2px solid ${detail.is_correct ? '#10B981' : '#EF4444'}`
                        }}>
                          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                            {detail.is_correct ? (
                              <CheckCircle size={20} color="#10B981" style={{ flexShrink: 0, marginTop: '2px' }} />
                            ) : (
                              <XCircle size={20} color="#EF4444" style={{ flexShrink: 0, marginTop: '2px' }} />
                            )}
                            <div style={{ flex: 1 }}>
                              <p style={{ fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px' }}>
                                Q{detail.question_number || idx + 1}: {detail.question}
                              </p>
                              <p style={{ fontSize: '13px', color: detail.is_correct ? '#10B981' : '#EF4444' }}>
                                Your answer: {detail.user_answer || 'Not answered'}
                              </p>
                              {!detail.is_correct && (
                                <p style={{ fontSize: '13px', color: '#10B981' }}>Correct answer: {detail.correct_answer}</p>
                              )}
                              {detail.explanation && (
                                <p style={{ fontSize: '12px', color: mutedText, marginTop: '8px', fontStyle: 'italic' }}>
                                  💡 {detail.explanation}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      videoQuestions.map((question, idx) => {
                        const userAnswer = videoTestResult.frontend_answers?.[question.id] || videoAnswers[question.id];
                        const hasAnswer = userAnswer !== undefined && userAnswer !== null && userAnswer !== '';
                        
                        return (
                          <div key={idx} style={{
                            padding: '16px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#F9FAFB',
                            borderRadius: '12px', marginBottom: '12px',
                            border: `2px solid ${hasAnswer ? '#3B82F6' : '#6B7280'}`
                          }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                              {hasAnswer ? (
                                <CheckCircle size={20} color="#3B82F6" style={{ flexShrink: 0, marginTop: '2px' }} />
                              ) : (
                                <XCircle size={20} color="#6B7280" style={{ flexShrink: 0, marginTop: '2px' }} />
                              )}
                              <div style={{ flex: 1 }}>
                                <p style={{ fontSize: '14px', fontWeight: '500', color: textColor, marginBottom: '8px' }}>
                                  Q{idx + 1}: {question.question_text || question.question}
                                </p>
                                <p style={{ fontSize: '13px', color: hasAnswer ? '#3B82F6' : '#6B7280' }}>
                                  Your answer: {userAnswer || 'Not answered'}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button onClick={() => {
                  setVideoTestView('browse'); setSelectedVideo(null); setVideoTestResult(null);
                  setVideoAnswers({}); setErrorMessage('');
                }} style={{
                  flex: 1, minWidth: '180px', padding: '14px',
                  background: darkMode ? 'rgba(107, 114, 128, 0.3)' : '#6B7280',
                  color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer'
                }}>Browse More Videos</button>
                <button onClick={() => router.push('/pre-assessment')} style={{
                  flex: 1, minWidth: '180px', padding: '14px',
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer'
                }}>Back to Tests</button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Fallback for video mode
    return (
      <div style={{ minHeight: '100vh', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ textAlign: 'center', background: cardBg, borderRadius: '24px', padding: '64px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
          <div style={{ fontSize: '72px', marginBottom: '16px' }}>📺</div>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: textColor, marginBottom: '16px' }}>Loading Video Test...</div>
          <button onClick={() => setVideoTestView('browse')} style={{ padding: '12px 24px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Back to Videos</button>
        </div>
      </div>
    );
  }

  // ============================================
  // AUDIO CLIPS MODE
  // ============================================
  if (testMode === 'audio') {
    // Audio test completed view
    if (testCompleted) {
      const totalQuestions = testData.reduce((sum, audio) => sum + audio.questions.length, 0);
      const correctAnswers = Object.keys(selectedAnswers).filter(key => {
        const [audioIdx, questionId] = key.split('-');
        const audio = testData[parseInt(audioIdx)];
        const question = audio.questions.find(q => q.id === parseInt(questionId));
        return selectedAnswers[key] === question.correctAnswer;
      }).length;

      return (
        <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <NavBar />
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div style={{ background: cardBg, borderRadius: '24px', padding: '48px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
              <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <div style={{ fontSize: '72px', marginBottom: '16px' }}>
                  {score >= 80 ? '🎉' : score >= 60 ? '👍' : '📚'}
                </div>
                <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '16px', color: textColor }}>Test Completed!</h2>
                <div style={{ fontSize: '56px', fontWeight: 'bold', color: score >= 80 ? '#10B981' : score >= 60 ? '#F59E0B' : '#EF4444', marginBottom: '8px' }}>{score}%</div>
                <p style={{ fontSize: '16px', color: mutedText }}>{correctAnswers} out of {totalQuestions} questions correct</p>
              </div>
              
              <button onClick={() => setShowReview(!showReview)} style={{ width: '100%', padding: '14px', background: darkMode ? 'rgba(59, 130, 246, 0.3)' : '#3B82F6', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginBottom: '24px' }}>
                {showReview ? 'Hide' : 'Review'} Answers
              </button>
              
              {showReview && (
                <div style={{ background: darkMode ? 'rgba(255,255,255,0.05)' : '#F9FAFB', borderRadius: '12px', padding: '20px', marginBottom: '24px', maxHeight: '350px', overflowY: 'auto' }}>
                  {testData.map((audio, audioIdx) => (
                    <div key={audioIdx} style={{ marginBottom: '20px' }}>
                      <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: textColor, marginBottom: '12px' }}>{audio.title}</h4>
                      {audio.questions.map((question, qIdx) => {
                        const userAnswer = selectedAnswers[`${audioIdx}-${question.id}`];
                        const isCorrect = userAnswer === question.correctAnswer;
                        return (
                          <div key={qIdx} style={{ marginBottom: '12px', padding: '14px', background: darkMode ? 'rgba(255,255,255,0.05)' : 'white', borderRadius: '8px', border: `2px solid ${isCorrect ? '#10B981' : '#EF4444'}` }}>
                            <p style={{ fontSize: '14px', fontWeight: '600', color: textColor, marginBottom: '8px' }}>Q{qIdx + 1}: {question.question}</p>
                            <div style={{ fontSize: '13px', color: mutedText }}>
                              <div style={{ color: isCorrect ? '#10B981' : '#EF4444' }}>Your answer: {userAnswer !== undefined ? question.options[userAnswer] : 'Not answered'}</div>
                              <div style={{ color: '#10B981' }}>Correct: {question.options[question.correctAnswer]}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
              
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button onClick={() => { setTestCompleted(false); setTestStarted(false); setSelectedAnswers({}); setErrorMessage(''); setDebugInfo(''); }} style={{ flex: 1, minWidth: '180px', padding: '14px', background: darkMode ? 'rgba(107, 114, 128, 0.3)' : '#6B7280', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>Try Another Test</button>
                <button onClick={() => router.push('/pre-assessment')} style={{ flex: 1, minWidth: '180px', padding: '14px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' }}>Back to Tests</button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Audio test in progress
    if (testStarted && testData.length > 0) {
      const currentAudio = testData[currentAudioIndex];
      if (!currentAudio || !currentAudio.questions || currentAudio.questions.length === 0) {
        return (
          <div style={{ minHeight: '100vh', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            <div style={{ textAlign: 'center', background: cardBg, borderRadius: '24px', padding: '64px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
              <div style={{ fontSize: '72px', marginBottom: '16px' }}>⚠️</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: textColor, marginBottom: '16px' }}>Test Data Error</div>
              <button onClick={() => { setTestStarted(false); setTestData([]); }} style={{ padding: '12px 24px', background: '#667eea', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>Back to Setup</button>
            </div>
          </div>
        );
      }
      
      const currentQuestion = currentAudio.questions[currentQuestionIndex];
      if (!currentQuestion) {
        return (
          <div style={{ minHeight: '100vh', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
            <div style={{ textAlign: 'center', background: cardBg, borderRadius: '24px', padding: '64px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
              <div style={{ fontSize: '72px', marginBottom: '16px' }}>⚠️</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: textColor }}>Question Not Found</div>
            </div>
          </div>
        );
      }

      return (
        <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
          <NavBar />
          <ExitConfirmModal />
          <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            {debugInfo && <div style={{ background: darkMode ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', color: darkMode ? '#93c5fd' : '#1E40AF', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}><AlertCircle size={18} />{debugInfo}</div>}
            {errorMessage && <div style={{ background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', borderRadius: '12px', padding: '16px', marginBottom: '20px', color: darkMode ? '#fca5a5' : '#991B1B' }}><strong>Error:</strong> {errorMessage}</div>}
            
            <div style={{ background: cardBg, borderRadius: '16px', padding: '28px', marginBottom: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <Headphones size={28} color="#8B5CF6" />
                <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: textColor }}>{currentAudio.title}</h3>
              </div>
              <audio ref={audioRef} onEnded={() => { setIsPlaying(false); setDebugInfo('✅ Audio finished'); }} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
                <button onClick={handlePlayPause} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 28px', background: isPlaying ? '#EF4444' : '#10B981', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' }}>{isPlaying ? <Pause size={18} /> : <Play size={18} />}{isPlaying ? 'Pause' : 'Play'}</button>
                <button onClick={handleReplay} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 28px', background: darkMode ? 'rgba(107, 114, 128, 0.3)' : '#6B7280', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' }}><RotateCcw size={18} />Replay</button>
              </div>
            </div>

            <div style={{ background: cardBg, borderRadius: '16px', padding: '28px', marginBottom: '24px', boxShadow: '0 15px 35px rgba(0,0,0,0.2)' }}>
              <h4 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '20px', color: textColor }}>Question {currentQuestionIndex + 1} of {currentAudio.questions.length}</h4>
              <p style={{ fontSize: '17px', marginBottom: '20px', fontWeight: '500', color: textColor }}>{currentQuestion.question}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {currentQuestion.options.map((option, idx) => (
                  <button key={idx} onClick={() => handleAnswerSelect(currentQuestion.id, idx)} style={{ padding: '16px', borderRadius: '10px', border: selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] === idx ? '3px solid #8B5CF6' : `2px solid ${borderColor}`, background: selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] === idx ? (darkMode ? 'rgba(139, 92, 246, 0.2)' : '#F3E8FF') : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'), cursor: 'pointer', textAlign: 'left', fontSize: '15px', color: textColor, transition: 'all 0.2s' }}>{option}</button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {currentQuestionIndex > 0 && <button onClick={() => setCurrentQuestionIndex(currentQuestionIndex - 1)} style={{ flex: 1, padding: '14px', background: darkMode ? 'rgba(107, 114, 128, 0.3)' : '#6B7280', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600' }}>Previous</button>}
              {currentQuestionIndex < currentAudio.questions.length - 1 ? (
                <button onClick={() => setCurrentQuestionIndex(currentQuestionIndex + 1)} disabled={selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] === undefined} style={{ flex: 1, padding: '14px', background: selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] !== undefined ? '#8B5CF6' : '#D1D5DB', color: 'white', border: 'none', borderRadius: '10px', cursor: selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] !== undefined ? 'pointer' : 'not-allowed', fontSize: '15px', fontWeight: '600' }}>Next Question</button>
              ) : (
                <button onClick={handleNextAudio} disabled={selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] === undefined} style={{ flex: 1, padding: '14px', background: selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] !== undefined ? '#10B981' : '#D1D5DB', color: 'white', border: 'none', borderRadius: '10px', cursor: selectedAnswers[`${currentAudioIndex}-${currentQuestion.id}`] !== undefined ? 'pointer' : 'not-allowed', fontSize: '15px', fontWeight: '600' }}>{currentAudioIndex < testData.length - 1 ? 'Next Audio' : 'Finish Test'}</button>
              )}
            </div>
          </div>
        </div>
      );
    }

    // Audio test setup - NO difficulty selection
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ fontSize: '80px', marginBottom: '20px' }}>🎵</div>
            <h1 style={{ fontSize: '38px', fontWeight: 'bold', color: 'white', marginBottom: '12px' }}>Audio Listening Test</h1>
            <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.85)' }}>Professional audio clips with mixed difficulty levels</p>
          </div>
          {debugInfo && <div style={{ maxWidth: '700px', margin: '0 auto 20px', background: darkMode ? 'rgba(59, 130, 246, 0.2)' : '#EFF6FF', borderRadius: '12px', padding: '14px', color: darkMode ? '#93c5fd' : '#1E40AF', fontSize: '14px' }}>{debugInfo}</div>}
          {errorMessage && <div style={{ maxWidth: '700px', margin: '0 auto 24px', background: darkMode ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2', borderRadius: '12px', padding: '16px', color: darkMode ? '#fca5a5' : '#991B1B' }}><strong>⚠️ Error:</strong> {errorMessage}</div>}
          
          <div style={{ background: cardBg, borderRadius: '20px', padding: '36px', marginBottom: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', maxWidth: '700px', margin: '0 auto 24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '28px', color: textColor, textAlign: 'center' }}>Ready to Test Your Listening?</h2>
            
            <p style={{ fontSize: '16px', color: mutedText, textAlign: 'center', marginBottom: '28px', lineHeight: '1.6' }}>
              Questions from all difficulty levels will be randomly mixed together for a comprehensive assessment.
            </p>
            
            {/* Info badges */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '28px' }}>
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
            
            {/* Test Overview */}
            <div style={{ 
              background: darkMode ? 'rgba(139, 92, 246, 0.15)' : '#F3E8FF', 
              borderRadius: '16px', padding: '24px', marginBottom: '28px',
              border: `2px solid ${darkMode ? 'rgba(139, 92, 246, 0.3)' : '#DDD6FE'}`
            }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: darkMode ? '#C4B5FD' : '#7C3AED', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                📋 Test Overview
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px' }}>
                <div style={{ background: darkMode ? 'rgba(255,255,255,0.1)' : 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎧</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#8B5CF6' }}>3</div>
                  <div style={{ fontSize: '13px', color: mutedText, fontWeight: '500' }}>Audio Clips</div>
                </div>
                <div style={{ background: darkMode ? 'rgba(255,255,255,0.1)' : 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>❓</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10B981' }}>9-15</div>
                  <div style={{ fontSize: '13px', color: mutedText, fontWeight: '500' }}>Total Questions</div>
                </div>
                <div style={{ background: darkMode ? 'rgba(255,255,255,0.1)' : 'white', borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                  <div style={{ fontSize: '32px', marginBottom: '8px' }}>⏱️</div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#F59E0B' }}>10-15</div>
                  <div style={{ fontSize: '13px', color: mutedText, fontWeight: '500' }}>Minutes</div>
                </div>
              </div>
              
              <div style={{ marginTop: '16px', padding: '12px 16px', background: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(139, 92, 246, 0.1)', borderRadius: '8px', fontSize: '13px', color: mutedText, lineHeight: '1.5' }}>
                💡 <strong>Tip:</strong> Listen to each audio clip carefully. You can replay the audio as many times as needed before answering questions.
              </div>
            </div>
            
            <button onClick={handleStartAudioTest} disabled={audioLoading} style={{ width: '100%', padding: '18px', background: audioLoading ? '#D1D5DB' : 'linear-gradient(135deg, #8B5CF6, #7C3AED)', color: 'white', border: 'none', borderRadius: '14px', fontSize: '17px', fontWeight: 'bold', cursor: audioLoading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              {audioLoading ? (<><Loader size={22} style={{ animation: 'spin 1s linear infinite' }} />Loading Test...</>) : (<><Volume2 size={22} />Start Listening Test</>)}
            </button>
          </div>
          
          <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '14px', padding: '20px', color: 'white', maxWidth: '700px', margin: '0 auto' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '10px' }}>✨ How It Works</h3>
            <div style={{ fontSize: '14px', opacity: 0.9, lineHeight: '1.8' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>1</span>
                <span>Listen to each audio clip (you can replay multiple times)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>2</span>
                <span>Answer 3-5 comprehension questions per clip</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '50%', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>3</span>
                <span>Get instant results with detailed feedback</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}