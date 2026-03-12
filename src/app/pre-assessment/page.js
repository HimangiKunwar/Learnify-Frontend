'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, Headphones, PenTool, Mic, 
  FileText, BookMarked, Clock, CheckCircle2,
  ArrowRight, Trophy, Target, Home, LogOut, X,
  Info, Zap, Star, TrendingUp, Award, Download,
  Sun, Moon, BarChart3, Sparkles
} from 'lucide-react';
import { preAssessmentAPI } from '../../services/api';

export default function PreAssessmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [progress, setProgress] = useState({});
  const [scores, setScores] = useState({});
  const [authChecked, setAuthChecked] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [currentTime, setCurrentTime] = useState(null);
  const [mounted, setMounted] = useState(false);

  // 🔥 FIX: Track if celebration was already shown to prevent repeated popups
  const celebrationShownRef = useRef(false);

  const tests = [
    {
      id: 'reading',
      name: 'Reading Comprehension',
      icon: BookOpen,
      time: '5 min',
      questions: '300+ questions',
      description: 'Test your reading and comprehension skills with diverse passages',
      color: '#3B82F6',
      gradient: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
      route: '/pre-assessment/reading',
      difficulty: 'Intermediate',
      emoji: '📖'
    },
    {
      id: 'listening',
      name: 'Listening Comprehension',
      icon: Headphones,
      time: '5 min',
      questions: '200+ questions',
      description: 'Test your listening skills with real AI-generated audio',
      color: '#8B5CF6',
      gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
      route: '/pre-assessment/listening',
      difficulty: 'Intermediate',
      emoji: '🎧'
    },
    {
      id: 'writing',
      name: 'Writing Skills',
      icon: PenTool,
      time: '10 min',
      questions: '200+ prompts',
      description: 'Demonstrate your writing abilities with AI grading',
      color: '#10B981',
      gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
      route: '/pre-assessment/writing',
      difficulty: 'All Levels',
      emoji: '✍️'
    },
    {
      id: 'speaking',
      name: 'Speaking Skills',
      icon: Mic,
      time: '5 min',
      questions: '200+ prompts',
      description: 'Record your spoken responses with AI evaluation',
      color: '#EF4444',
      gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      route: '/pre-assessment/speaking',
      difficulty: 'All Levels',
      emoji: '🎤'
    },
    {
      id: 'grammar',
      name: 'Grammar & Tenses',
      icon: FileText,
      time: '8 min',
      questions: '16+ questions',
      description: 'Test grammar rules and verb tenses with AI-generated questions',
      color: '#F59E0B',
      gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      route: '/pre-assessment/grammar',
      difficulty: 'All Levels',
      emoji: '📖'
    },
    {
      id: 'vocabulary',
      name: 'Vocabulary',
      icon: BookMarked,
      time: '5 min',
      questions: '8 questions',
      description: 'Assess your vocabulary range and usage',
      color: '#06B6D4',
      gradient: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
      route: '/pre-assessment/vocabulary',
      difficulty: 'Intermediate',
      emoji: '📚'
    },

  ];

  // Mark component as mounted
  useEffect(() => {
    setMounted(true);
    setCurrentTime(new Date());
  }, []);

  // Update clock - only after mount
  useEffect(() => {
    if (!mounted) return;
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, [mounted]);

  // Load dark mode preference
  useEffect(() => {
    if (!mounted) return;
    const saved = localStorage.getItem('darkMode');
    if (saved) setDarkMode(JSON.parse(saved));
  }, [mounted]);

  // Initialize user and load progress
  useEffect(() => {
    if (!mounted) return;
    const token = localStorage.getItem('access_token') || localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.user_id || payload.sub || payload.id;
        const userData = {
          id: userId,
          username: payload.username || payload.name || 'Student'
        };
        setUser(userData);
        loadUserData(userId);
      } catch (error) {
        console.error('Failed to decode token:', error);
      }
    }
    setAuthChecked(true);
  }, [mounted]);

  // Load user progress - NOW FETCHES FROM DATABASE API
  const loadUserData = async (userId) => {
    if (!mounted) return;
    
    console.log('📂 Loading progress for user:', userId);
    
    try {
      // Try to fetch from database API first
      console.log('🔄 Calling preAssessmentAPI.getProgress()...');
      const apiResponse = await preAssessmentAPI.getProgress();
      console.log('📦 API Full Response:', apiResponse);
      
      // API returns { success, data: {...actual data...} }
      const responseData = apiResponse?.data || apiResponse;
      console.log('📦 Response Data:', responseData);
      
      if (responseData && responseData.success) {
        // Use data from API
        const progressData = responseData.progress || {};
        const scoresData = responseData.scores || {};
        
        console.log('✅ Progress loaded from DATABASE API:', progressData);
        console.log('✅ Scores loaded from DATABASE API:', scoresData);
        
        setProgress(progressData);
        setScores(scoresData);
        
        // Also update localStorage as backup
        const progressKey = `assessment_progress_${userId}`;
        const scoresKey = `assessment_scores_${userId}`;
        localStorage.setItem(progressKey, JSON.stringify(progressData));
        localStorage.setItem(scoresKey, JSON.stringify(scoresData));
        
        // Check if all completed - but DON'T trigger celebration here
        // Let the useEffect handle it to prevent repeated triggers
        if (responseData.all_completed) {
          const completionKey = `assessment_completed_${userId}`;
          localStorage.setItem(completionKey, 'true');
          // 🔥 REMOVED: setShowCelebration(true) - this was causing repeated popups
        }
        
        console.log('✅ Data source: DATABASE');
        return;
      } else {
        console.warn('⚠️ API returned success: false or no response', responseData);
      }
    } catch (apiError) {
      console.error('❌ API fetch failed:', apiError);
      console.error('Error details:', apiError.message);
      console.log('⚠️ Falling back to localStorage...');
    }
    
    // Fallback to localStorage
    console.log('📦 Data source: LOCALSTORAGE (fallback)');
    loadFromLocalStorage(userId);
  };
  
  // Fallback: Load from localStorage
  const loadFromLocalStorage = (userId) => {
    const progressKey = `assessment_progress_${userId}`;
    const scoresKey = `assessment_scores_${userId}`;
    
    console.log('🔍 Checking localStorage keys:', { progressKey, scoresKey });
    
    const savedProgress = localStorage.getItem(progressKey);
    const savedScores = localStorage.getItem(scoresKey);
    
    console.log('💾 Raw localStorage data:', { savedProgress, savedScores });
    
    if (savedProgress) {
      const progressData = JSON.parse(savedProgress);
      console.log('✅ Progress loaded from localStorage:', progressData);
      setProgress(progressData);
    } else {
      console.log('⚠️ No progress data found in localStorage');
      setProgress({});
    }
    
    if (savedScores) {
      const scoresData = JSON.parse(savedScores);
      console.log('✅ Scores loaded from localStorage:', scoresData);
      setScores(scoresData);
    } else {
      console.log('⚠️ No scores data found in localStorage');
      setScores({});
    }
  };

  // ✅ CRITICAL: Set up global save function - NOW SAVES TO API + LOCALSTORAGE
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.savePreAssessmentProgress = async (testId, scorePercentage, extraData = {}) => {
        console.log(`🔥 SAVE CALLED: ${testId} = ${scorePercentage}%`);
        console.log('🔍 Save function called with:', { testId, scorePercentage, extraData, timestamp: new Date().toISOString() });
        
        const token = localStorage.getItem('token') || localStorage.getItem('access_token');
        if (!token) {
          console.error('❌ No token found');
          return false;
        }

        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          const userId = payload.user_id || payload.sub || payload.id;
          
          console.log('👤 User ID extracted:', userId);
          
          if (!userId) {
            console.error('❌ No user ID');
            return false;
          }

          // 1. Save to API first
          try {
            const apiData = {
              skill_type: testId,
              score: scorePercentage,
              total_questions: extraData.total_questions || 0,
              correct_answers: extraData.correct_answers || 0,
              time_spent: extraData.time_spent || 0,
              metrics: extraData.metrics || {},
              detailed_results: extraData.detailed_results || [],
              feedback: extraData.feedback || {}
            };
            
            console.log('📤 Saving to API:', apiData);
            const apiResponse = await preAssessmentAPI.saveSkillResult(apiData);
            console.log('📦 Save API Response:', apiResponse);
            
            // API returns { success, data: {...actual data...} }
            const responseData = apiResponse?.data || apiResponse;
            
            if (responseData && responseData.success) {
              console.log('✅ Saved to database API:', responseData);
            } else {
              console.warn('⚠️ API save returned false:', responseData);
            }
          } catch (apiError) {
            console.error('⚠️ API save failed:', apiError);
          }

          // 2. Also save to localStorage as backup
          const progressKey = `assessment_progress_${userId}`;
          const scoresKey = `assessment_scores_${userId}`;
          
          console.log('🔑 Storage keys:', { progressKey, scoresKey });
          
          const currentProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
          const currentScores = JSON.parse(localStorage.getItem(scoresKey) || '{}');
          
          console.log('💾 BEFORE UPDATE:', { currentProgress, currentScores });
          
          currentProgress[testId] = true;
          currentScores[testId] = scorePercentage;
          
          console.log('💾 AFTER UPDATE:', { currentProgress, currentScores });
          
          localStorage.setItem(progressKey, JSON.stringify(currentProgress));
          localStorage.setItem(scoresKey, JSON.stringify(currentScores));
          
          console.log('💾 SAVED TO LOCALSTORAGE');
          
          // Update state to reflect changes
          setProgress({...currentProgress});
          setScores({...currentScores});
          
          console.log('🔄 STATE UPDATED');
          
          const completedCount = Object.values(currentProgress).filter(Boolean).length;
          console.log(`📊 Completed tests: ${completedCount}/6`);
          
          // 🔥 FIX: Don't trigger celebration here - let useEffect handle it
          if (completedCount === 6) {
            const completionKey = `assessment_completed_${userId}`;
            localStorage.setItem(completionKey, 'true');
            console.log('🎉 All tests completed! Celebration will be triggered by useEffect.');
          }
          
          console.log('✅ FINAL SAVE RESULT:');
          console.log('  - Progress Key:', progressKey);
          console.log('  - Progress Data:', currentProgress);
          console.log('  - Scores Data:', currentScores);
          
          // Dispatch storage event to notify other components
          window.dispatchEvent(new Event('storage'));
          console.log('📡 Storage event dispatched');
          
          return true;
        } catch (error) {
          console.error('❌ Save error:', error);
          console.error('Error details:', error.stack);
          return false;
        }
      };

      console.log('✅ Global save function ready');
    }

    return () => {
      if (typeof window !== 'undefined') {
        delete window.savePreAssessmentProgress;
      }
    };
  }, []);

  // 🔥 FIXED: Check completion and show celebration ONLY ONCE
  useEffect(() => {
    const completedTests = Object.values(progress).filter(Boolean).length;
    
    // Only show celebration ONCE when all 6 tests are completed
    if (completedTests >= 6 && !celebrationShownRef.current) {
      // Check if already celebrated in this session
      const alreadyCelebrated = sessionStorage.getItem('celebration_shown');
      
      if (!alreadyCelebrated) {
        console.log('🎉 Showing celebration for first time!');
        celebrationShownRef.current = true;
        sessionStorage.setItem('celebration_shown', 'true');
        setShowCelebration(true);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
          setShowCelebration(false);
        }, 5000);
      } else {
        console.log('🎉 Celebration already shown this session, skipping.');
      }
    }
  }, [progress]);

  // Reload progress when page becomes visible or storage changes
  useEffect(() => {
    if (!mounted) return;
    
    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        console.log('🔄 Page visible - reloading progress...');
        loadUserData(user.id);
      }
    };

    const handleStorageChange = () => {
      if (user) {
        console.log('💾 Storage changed - reloading progress...');
        loadUserData(user.id);
      }
    };

    const handleFocus = () => {
      if (user) {
        console.log('🔄 Window focused - reloading progress...');
        loadUserData(user.id);
      }
    };
    
    // 🔥 CRITICAL: Listen for immediate progress updates from tests
    const handleProgressUpdate = (event) => {
      if (user && event.detail) {
        console.log('📡 Received progress update:', event.detail);
        // Immediately reload progress data
        loadUserData(user.id);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('preAssessmentProgressUpdate', handleProgressUpdate);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('preAssessmentProgressUpdate', handleProgressUpdate);
    };
  }, [mounted, user]);

  // 🔥 CHANGED: Polling every 5 seconds instead of 2 (reduced API calls)
  useEffect(() => {
    if (!mounted || !user?.id) return;

    const pollInterval = setInterval(() => {
      console.log('🔄 Polling for progress updates...');
      loadUserData(user.id);
    }, 5000); // Changed from 2000 to 5000 (5 seconds)

    return () => clearInterval(pollInterval);
  }, [mounted, user]);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  const startTest = (testRoute) => {
    router.push(testRoute);
  };

  const viewResults = () => {
    // Ensure user has completed all tests before viewing results
    const completedCount = Object.values(progress).filter(Boolean).length;
    if (completedCount === 6) {
      router.push('/pre-assessment/results');
    } else {
      alert(`Please complete all tests first. You have completed ${completedCount} out of 6 tests.`);
    }
  };

  const skipAssessment = () => {
    if (window.confirm('Skip assessment and go to dashboard?')) {
      router.push('/dashboard');
    }
  };

  const goToDashboard = () => {
    router.push('/dashboard');
  };

  const handleLogout = () => {
    // Only clear authentication-related items, not all localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    // Also clear celebration flag on logout so it shows again for new session
    sessionStorage.removeItem('celebration_shown');
    router.push('/login');
  };

  const exportProgress = () => {
    const data = { user, progress, scores, date: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assessment-progress-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const completionPercentage = (Object.values(progress).filter(Boolean).length / 6) * 100;
  const completedTests = Object.values(progress).filter(Boolean).length;
  const allTestsCompleted = completedTests === 6;

  const calculateAverageScore = () => {
    const scoreValues = Object.values(scores).filter(score => score > 0);
    if (scoreValues.length === 0) return 0;
    return Math.round(scoreValues.reduce((sum, score) => sum + score, 0) / scoreValues.length);
  };

  const averageScore = calculateAverageScore();

  const getPerformanceLevel = (score) => {
    if (score >= 90) return { label: 'Excellent', color: '#10B981', emoji: '🌟' };
    if (score >= 80) return { label: 'Very Good', color: '#06B6D4', emoji: '⭐' };
    if (score >= 70) return { label: 'Good', color: '#F59E0B', emoji: '👍' };
    if (score >= 60) return { label: 'Fair', color: '#F97316', emoji: '📈' };
    return { label: 'Needs Work', color: '#EF4444', emoji: '💪' };
  };

  // Don't render until mounted to avoid hydration issues
  if (!mounted || loading) {
    return (
      <div style={{ 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            border: '8px solid rgba(255,255,255,0.3)',
            borderTop: '8px solid white',
            borderRadius: '50%',
            margin: '0 auto 24px',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ color: 'white', fontSize: '18px', fontWeight: '600' }}>Loading your progress...</p>
        </div>
      </div>
    );
  }

  const bgColor = darkMode ? '#1a1a2e' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#16213e' : 'white';
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';

  return (
    <div style={{
      minHeight: '100vh',
      background: bgColor,
      transition: 'background 0.3s ease'
    }}>
      {/* Celebration Animation - Now shows only ONCE */}
      {showCelebration && (
        <div style={{
          position: 'fixed',
          top: '100px',
          right: '20px',
          background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
          padding: '30px 40px',
          borderRadius: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
          zIndex: 9999,
          animation: 'slideInRight 0.5s ease',
          color: 'white',
          textAlign: 'center'
        }}>
          <button
            onClick={() => setShowCelebration(false)}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'rgba(255,255,255,0.3)',
              border: 'none',
              borderRadius: '50%',
              width: '30px',
              height: '30px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '18px'
            }}
          >
            ×
          </button>
          <div style={{ fontSize: '64px', marginBottom: '12px' }}>🎉</div>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
            All Tests Complete!
          </h3>
          <p style={{ fontSize: '16px', margin: 0 }}>
            Amazing work! View your results now! 🏆
          </p>
        </div>
      )}

      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: darkMode ? 'rgba(22, 33, 62, 0.95)' : 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '16px 24px'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={goToDashboard}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
            }}>
              📚
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>Learnify Pro</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>
                {currentTime && currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <div style={{
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              padding: '10px 20px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'white',
              fontWeight: '600',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <Trophy size={16} />
              {user?.username || 'Student'}
            </div>

            <button
              onClick={toggleDarkMode}
              style={{
                padding: '10px 20px',
                background: 'rgba(255, 255, 255, 0.15)',
                backdropFilter: 'blur(10px)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              onClick={exportProgress}
              style={{
                padding: '10px 20px',
                background: 'rgba(255, 255, 255, 0.15)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Download size={16} />
            </button>

            <button
              onClick={goToDashboard}
              style={{
                padding: '10px 20px',
                background: 'rgba(255,255,255,0.15)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Home size={16} />
            </button>

            <button
              onClick={handleLogout}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 2px 8px rgba(239, 68, 68, 0.3)'
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ padding: '100px 16px 48px 16px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          
          {/* Hero Section */}
          <div style={{
            background: cardBg,
            borderRadius: '24px',
            padding: '60px 40px',
            marginBottom: '32px',
            textAlign: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            transition: 'background 0.3s ease'
          }}>
            <div style={{
              width: '80px',
              height: '80px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '20px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '24px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
            }}>
              <Target style={{ width: '40px', height: '40px', color: 'white' }} />
            </div>
            
            <h1 style={{
              fontSize: '56px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '16px'
            }}>
              Welcome to Pre-Assessment! 🎯
            </h1>
            
            <p style={{
              fontSize: '24px',
              color: mutedText,
              maxWidth: '800px',
              margin: '0 auto 32px',
              lineHeight: '1.6'
            }}>
              Complete 6 comprehensive tests to determine your English level and get personalized recommendations
            </p>
            
            <div style={{
              display: 'flex',
              gap: '16px',
              justifyContent: 'center',
              flexWrap: 'wrap',
              marginBottom: '24px'
            }}>
              <div style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                padding: '12px 24px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '16px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
              }}>
                <Zap size={20} />
                2,200+ Questions
              </div>
              <div style={{
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                padding: '12px 24px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '16px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
              }}>
                <Star size={20} />
                AI-Powered Grading
              </div>
              <div style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                padding: '12px 24px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '16px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
              }}>
                <Clock size={20} />
                ~40 Minutes Total
              </div>
            </div>

            <button
              onClick={skipAssessment}
              style={{
                padding: '12px 32px',
                background: 'rgba(0,0,0,0.05)',
                border: '2px solid rgba(0,0,0,0.1)',
                borderRadius: '12px',
                color: textColor,
                fontWeight: '600',
                fontSize: '14px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(0,0,0,0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(0,0,0,0.05)';
              }}
            >
              <X size={16} />
              Skip for Now
            </button>
          </div>

          {/* Progress Dashboard */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px',
            marginBottom: '32px'
          }}>
            {/* Overall Progress Card */}
            <div style={{
              background: cardBg,
              borderRadius: '20px',
              padding: '32px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              border: '3px solid #667eea'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                boxShadow: '0 8px 16px rgba(102, 126, 234, 0.3)'
              }}>
                <BarChart3 style={{ width: '30px', height: '30px', color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '18px', color: mutedText, fontWeight: 'bold', marginBottom: '12px' }}>
                Overall Progress
              </h3>
              <p style={{
                fontSize: '48px',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                margin: '0 0 16px 0'
              }}>
                {completionPercentage.toFixed(0)}%
              </p>
              <div style={{
                width: '100%',
                height: '10px',
                background: darkMode ? '#2a2a3e' : '#E5E7EB',
                borderRadius: '10px',
                overflow: 'hidden',
                marginBottom: '12px'
              }}>
                <div style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                  width: `${completionPercentage}%`,
                  transition: 'width 1s ease',
                  borderRadius: '10px'
                }}></div>
              </div>
              <p style={{ fontSize: '14px', color: mutedText, margin: 0 }}>
                {completedTests} of 6 tests completed
              </p>
            </div>

            {/* Average Score Card */}
            {averageScore > 0 && (
              <div style={{
                background: cardBg,
                borderRadius: '20px',
                padding: '32px',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                border: '3px solid #10B981'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                  boxShadow: '0 8px 16px rgba(16, 185, 129, 0.3)'
                }}>
                  <Trophy style={{ width: '30px', height: '30px', color: 'white' }} />
                </div>
                <h3 style={{ fontSize: '18px', color: mutedText, fontWeight: 'bold', marginBottom: '12px' }}>
                  Average Score
                </h3>
                <p style={{
                  fontSize: '48px',
                  fontWeight: 'bold',
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  margin: '0 0 16px 0'
                }}>
                  {averageScore}%
                </p>
                <div style={{
                  padding: '8px 16px',
                  background: `${getPerformanceLevel(averageScore).color}15`,
                  borderRadius: '10px',
                  border: `2px solid ${getPerformanceLevel(averageScore).color}30`
                }}>
                  <p style={{
                    fontSize: '14px',
                    color: getPerformanceLevel(averageScore).color,
                    fontWeight: 'bold',
                    margin: 0
                  }}>
                    {getPerformanceLevel(averageScore).emoji} {getPerformanceLevel(averageScore).label}
                  </p>
                </div>
              </div>
            )}

            {/* Tests Remaining Card */}
            <div style={{
              background: cardBg,
              borderRadius: '20px',
              padding: '32px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              border: '3px solid #F59E0B'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '20px',
                boxShadow: '0 8px 16px rgba(245, 158, 11, 0.3)'
              }}>
                <Sparkles style={{ width: '30px', height: '30px', color: 'white' }} />
              </div>
              <h3 style={{ fontSize: '18px', color: mutedText, fontWeight: 'bold', marginBottom: '12px' }}>
                Tests Remaining
              </h3>
              <p style={{
                fontSize: '48px',
                fontWeight: 'bold',
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                margin: '0 0 16px 0'
              }}>
                {6 - completedTests}
              </p>
              <p style={{ fontSize: '14px', color: mutedText, margin: 0 }}>
                {allTestsCompleted ? '🎉 All done! View results' : '⚡ Keep going!'}
              </p>
            </div>
          </div>

          {/* Completion Banner */}
          {allTestsCompleted && (
            <div style={{
              marginBottom: '32px',
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              borderRadius: '24px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              padding: '48px',
              textAlign: 'center',
              border: '3px solid rgba(255,255,255,0.3)'
            }}>
              <div style={{ fontSize: '80px', marginBottom: '20px' }}>🎉</div>
              <h2 style={{
                fontSize: '48px',
                fontWeight: 'bold',
                color: 'white',
                marginBottom: '16px'
              }}>
                Congratulations!
              </h2>
              <p style={{
                color: 'rgba(255,255,255,0.95)',
                fontSize: '20px',
                maxWidth: '600px',
                margin: '0 auto 32px'
              }}>
                You've completed all 6 tests! View your comprehensive results now.
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={viewResults}
                  style={{
                    padding: '18px 40px',
                    background: 'white',
                    color: '#059669',
                    borderRadius: '15px',
                    fontWeight: 'bold',
                    fontSize: '18px',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 15px 35px rgba(0,0,0,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
                  }}
                >
                  📊 View Results
                  <ArrowRight size={24} />
                </button>
                <button
                  onClick={goToDashboard}
                  style={{
                    padding: '18px 40px',
                    background: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    color: 'white',
                    borderRadius: '15px',
                    fontWeight: 'bold',
                    fontSize: '18px',
                    border: '2px solid white',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.3s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  Dashboard
                  <Home size={24} />
                </button>
              </div>
            </div>
          )}

          {/* 🔥 FIXED: Test Cards Grid - Now with proper equal height cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            marginBottom: '48px',
            alignItems: 'stretch' // 🔥 Ensures all cards stretch to same height
          }}>
            {tests.map((test) => {
              const isCompleted = progress[test.id] || false;
              const scoreData = scores[test.id];
              const score = typeof scoreData === 'number' ? scoreData : (scoreData?.score || 0);
              const Icon = test.icon;
              const performance = score > 0 ? getPerformanceLevel(score) : null;
              const isHovered = hoveredCard === test.id;

              return (
                <div
                  key={test.id}
                  onMouseEnter={() => setHoveredCard(test.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                  style={{
                    background: cardBg,
                    borderRadius: '24px',
                    boxShadow: isHovered ? '0 25px 70px rgba(0,0,0,0.4)' : '0 20px 60px rgba(0,0,0,0.3)',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    border: isCompleted ? `3px solid ${test.color}` : '3px solid transparent',
                    cursor: 'pointer',
                    position: 'relative',
                    padding: '32px',
                    transform: isHovered ? 'translateY(-8px)' : 'translateY(0)',
                    // 🔥 FIX: Use flexbox for consistent card layout
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%', // 🔥 Make card fill grid cell height
                    minHeight: '420px' // 🔥 Minimum height for consistency
                  }}
                  onClick={() => startTest(test.route)}
                >
                  {isCompleted && (
                    <div style={{
                      position: 'absolute',
                      top: '20px',
                      right: '20px',
                      width: '48px',
                      height: '48px',
                      background: test.color,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
                      zIndex: 10
                    }}>
                      <CheckCircle2 style={{ width: '28px', height: '28px', color: 'white' }} />
                    </div>
                  )}

                  {/* 🔥 Top Section - Icon */}
                  <div style={{
                    width: '70px',
                    height: '70px',
                    background: test.gradient,
                    borderRadius: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '20px',
                    boxShadow: `0 8px 20px ${test.color}40`,
                    flexShrink: 0 // 🔥 Prevent shrinking
                  }}>
                    <Icon style={{ width: '36px', height: '36px', color: 'white' }} />
                  </div>
                  
                  {/* 🔥 Title */}
                  <h3 style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    color: textColor,
                    marginBottom: '8px',
                    lineHeight: '1.2',
                    flexShrink: 0
                  }}>{test.name}</h3>

                  {/* 🔥 Difficulty Badge */}
                  <div style={{
                    display: 'inline-block',
                    padding: '6px 14px',
                    background: `${test.color}15`,
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: '600',
                    color: test.color,
                    marginBottom: '12px',
                    border: `2px solid ${test.color}30`,
                    alignSelf: 'flex-start',
                    flexShrink: 0
                  }}>
                    {test.difficulty}
                  </div>

                  {/* 🔥 Description - Fixed height */}
                  <p style={{
                    color: mutedText,
                    marginBottom: '16px',
                    fontSize: '15px',
                    lineHeight: '1.5',
                    height: '45px', // 🔥 Fixed height for 2 lines
                    overflow: 'hidden',
                    flexShrink: 0
                  }}>{test.description}</p>
                  
                  {/* 🔥 Time & Questions Badges */}
                  <div style={{ 
                    display: 'flex', 
                    gap: '10px', 
                    flexWrap: 'wrap', 
                    marginBottom: '20px',
                    flexShrink: 0
                  }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      background: darkMode ? '#2a2a3e' : '#F3F4F6',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      fontWeight: '600',
                      fontSize: '13px',
                      color: test.color,
                      border: `2px solid ${test.color}30`
                    }}>
                      <Clock style={{ width: '14px', height: '14px', marginRight: '6px' }} />
                      {test.time}
                    </span>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      background: darkMode ? '#2a2a3e' : '#F3F4F6',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      fontWeight: '600',
                      fontSize: '13px',
                      color: test.color,
                      border: `2px solid ${test.color}30`
                    }}>
                      {test.emoji} {test.questions}
                    </span>
                  </div>

                  {/* 🔥 Spacer - pushes button/score to bottom */}
                  <div style={{ flexGrow: 1 }}></div>

                  {/* 🔥 Bottom Section - Score or Button (fixed height) */}
                  {isCompleted ? (
                    <div style={{
                      background: test.gradient,
                      borderRadius: '16px',
                      padding: '20px',
                      textAlign: 'center',
                      boxShadow: `0 8px 20px ${test.color}40`,
                      height: '120px', // 🔥 Fixed height for consistency
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      flexShrink: 0
                    }}>
                      <p style={{
                        fontSize: '11px',
                        fontWeight: 'bold',
                        textTransform: 'uppercase',
                        letterSpacing: '0.1em',
                        marginBottom: '6px',
                        color: 'white',
                        opacity: 0.9,
                        margin: 0
                      }}>✓ COMPLETED</p>
                      <p style={{
                        fontSize: '36px',
                        fontWeight: 'bold',
                        color: 'white',
                        margin: '4px 0'
                      }}>{score.toFixed(1)}%</p>
                      {performance && (
                        <p style={{
                          fontSize: '14px',
                          color: 'white',
                          fontWeight: '600',
                          margin: 0
                        }}>
                          {performance.emoji} {performance.label}
                        </p>
                      )}
                    </div>
                  ) : (
                    <button
                      style={{
                        width: '100%',
                        padding: '16px',
                        background: test.gradient,
                        color: 'white',
                        borderRadius: '14px',
                        fontWeight: 'bold',
                        fontSize: '16px',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: `0 6px 16px ${test.color}40`,
                        transition: 'all 0.3s',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        height: '120px', // 🔥 Same fixed height as completed section
                        flexShrink: 0
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.03)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      <span style={{ fontSize: '20px' }}>🚀</span>
                      Start Test
                      <ArrowRight size={20} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Info Section */}
          <div style={{
            background: cardBg,
            borderRadius: '24px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            padding: '48px',
            marginBottom: '40px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
              <Info style={{ width: '36px', height: '36px', color: '#667eea' }} />
              <h3 style={{
                fontSize: '36px',
                fontWeight: 'bold',
                color: textColor,
                margin: 0
              }}>About This Assessment</h3>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '28px'
            }}>
              {[
                { icon: '📚', text: '2,200+ questions across all English skills' },
                { icon: '🎯', text: 'Personalized recommendations based on performance' },
                { icon: '💾', text: 'Progress saved automatically - resume anytime' },
                { icon: '🤖', text: 'AI-powered evaluation for Speaking and Writing' },
                { icon: '📊', text: 'Detailed analytics and performance tracking' },
                { icon: '🎓', text: 'Customized learning path created for you' }
              ].map((item, i) => (
                <div key={i} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px',
                  background: darkMode ? '#2a2a3e' : '#F9FAFB',
                  borderRadius: '12px',
                  border: `2px solid ${darkMode ? '#3a3a5e' : '#E5E7EB'}`
                }}>
                  <div style={{ fontSize: '32px' }}>{item.icon}</div>
                  <p style={{
                    color: textColor,
                    fontSize: '16px',
                    lineHeight: '1.5',
                    margin: 0,
                    fontWeight: '500'
                  }}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}