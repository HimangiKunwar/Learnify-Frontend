'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import API from '@/services/api';
import { Home, LogOut, User, Mic, BookOpen, Brain, Library, Flame, TrendingUp, ArrowRight, Clock, Bell, Target, Award, ChevronRight, History, Download, Sun, Moon, Zap, TrendingDown  } from 'lucide-react';

// Simulated API for demo purposes
const API_BASE_URL = API.API_CONFIG.BASE_URL;
const getUserId = () => '12345'; // Mock user ID
const getUserItem = (key, defaultValue) => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(`${getUserId()}_${key}`);
    return stored ? JSON.parse(stored) : defaultValue;
  }
  return defaultValue;
};

const setUserItem = (key, value) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`${getUserId()}_${key}`, JSON.stringify(value));
  }
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState({ first_name: 'Student' });
  const [stats, setStats] = useState({
    overall_stats: {
      total_tests_taken: 0,
      total_questions_answered: 0,
      overall_accuracy: 0
    },
    recent_tests: []
  });
  const [activeTest, setActiveTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startingTest, setStartingTest] = useState(false);
  const [cancellingTest, setCancellingTest] = useState(false);
  const [learnedVocabCount, setLearnedVocabCount] = useState(0);
  const [vocabularyList, setVocabularyList] = useState([]);
  const [activeReminders, setActiveReminders] = useState(3);
  const [simulationStats, setSimulationStats] = useState({ totalTests: 8, averageScore: 7.5 });
  const [tensesMastered, setTensesMastered] = useState(0);
  const [phrasesLearned, setPhrasesLearned] = useState(0);
  const [preAssessmentAverage, setPreAssessmentAverage] = useState(0);
  
  // New functional states
  const [currentTime, setCurrentTime] = useState(new Date());
  const [darkMode, setDarkMode] = useState(false);
  const [showAchievement, setShowAchievement] = useState(false);
  const [dailyQuote, setDailyQuote] = useState('');
  const [expandedCards, setExpandedCards] = useState({});
  const [recentActivity, setRecentActivity] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  // Motivational quotes
  const quotes = [
    "Every expert was once a beginner. Keep learning! 🌟",
    "Success is the sum of small efforts repeated day in and day out. 💪",
    "The only way to learn a language is to practice it. 🗣️",
    "Believe you can and you're halfway there. 🚀",
    "Learning is a treasure that follows its owner everywhere. 📚",
    "The beautiful thing about learning is that no one can take it away from you. 💎"
  ];

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Set daily quote
  useEffect(() => {
    const quoteIndex = new Date().getDate() % quotes.length;
    setDailyQuote(quotes[quoteIndex]);
  }, []);

  // Load dark mode preference
  useEffect(() => {
    const savedMode = getUserItem('darkMode', false);
    setDarkMode(savedMode);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.altKey) {
        switch(e.key) {
          case 'n':
            e.preventDefault();
            handleStartTest();
            break;
          case 'h':
            e.preventDefault();
            router.push('/');
            break;
          case 'd':
            e.preventDefault();
            toggleDarkMode();
            break;
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Generate smart recommendations
  useEffect(() => {
    const generateRecommendations = () => {
      const recs = [];
      const accuracy = stats.overall_stats?.overall_accuracy || 0;
      
      if (accuracy < 70) {
        recs.push({
          icon: '📚',
          title: 'Focus on Fundamentals',
          description: 'Your accuracy is below 70%. Review grammar basics.',
          action: () => router.push('/pre-assessment/grammar')
        });
      }
      
      if (learnedVocabCount < 50) {
        recs.push({
          icon: '🧠',
          title: 'Expand Vocabulary',
          description: 'Learn 10 new words today to reach 75 words!',
          action: () => router.push('/vocabulary-builder')
        });
      }
      
      if (simulationStats.totalTests < 5) {
        recs.push({
          icon: '🎯',
          title: 'Try Full Simulation',
          description: 'Experience a complete IELTS or TOEFL test.',
          action: () => router.push('/simulation')
        });
      }
      
      setRecommendations(recs.slice(0, 3));
    };
    
    generateRecommendations();
  }, [stats, learnedVocabCount, simulationStats]);

  // Load vocabulary and calculate learned words count
  const loadVocabularyData = async () => {
    try {
      const response = await fetch('/vocabulary_list.json');
      const vocabularyData = await response.json();
      setVocabularyList(vocabularyData);
      
      // Count learned words from localStorage
      let learnedCount = 0;
      vocabularyData.forEach(word => {
        const isLearned = getUserItem(`learned_word_${word.word}`, false);
        if (isLearned) {
          learnedCount++;
        }
      });
      
      setLearnedVocabCount(learnedCount);
      console.log(`✅ Dashboard: Found ${learnedCount} learned words`);
    } catch (error) {
      console.error('Error loading vocabulary data:', error);
      setLearnedVocabCount(0);
    }
  };

  // Load phrases learned count
  const loadPhrasesData = async () => {
    try {
      const response = await fetch('/phrases_list.json');
      const phrasesData = await response.json();
      
      // Count learned phrases from localStorage
      let learnedCount = 0;
      phrasesData.forEach(phrase => {
        const isLearned = getUserItem(`learned_phrase_${phrase.phrase}`, false);
        if (isLearned) {
          learnedCount++;
        }
      });
      
      setPhrasesLearned(learnedCount);
      console.log(`✅ Dashboard: Found ${learnedCount} learned phrases`);
    } catch (error) {
      console.error('Error loading phrases data:', error);
      setPhrasesLearned(0);
    }
  };

  // Load tenses mastery count
  const loadTensesData = () => {
    try {
      const tenseTypes = ['present_simple', 'present_continuous', 'present_perfect', 'present_perfect_continuous',
                         'past_simple', 'past_continuous', 'past_perfect', 'past_perfect_continuous',
                         'future_simple', 'future_continuous', 'future_perfect', 'future_perfect_continuous'];
      
      let masteredCount = 0;
      tenseTypes.forEach(tense => {
        const isMastered = getUserItem(`tense_mastered_${tense}`, false);
        if (isMastered) {
          masteredCount++;
        }
      });
      
      setTensesMastered(masteredCount);
      console.log(`✅ Dashboard: Found ${masteredCount} tenses mastered`);
    } catch (error) {
      console.error('Error loading tenses data:', error);
      setTensesMastered(0);
    }
  };

  // Load pre-assessment average score
  const loadPreAssessmentData = () => {
    try {
      // Get actual user info from token
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      let actualUserId = '12345'; // fallback
      
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          actualUserId = payload.user_id || payload.sub || payload.id || '12345';
        } catch (e) {
          console.log('Could not decode token for user ID');
        }
      }
      
      console.log('🔍 Loading pre-assessment data for actual user:', actualUserId);
      
      // Try the exact keys used in pre-assessment results page
      const possibleKeys = [
        `assessment_scores_${actualUserId}`,
        `assessment_progress_${actualUserId}`,
        'assessment_scores',
        'preAssessmentScores'
      ];
      
      let scores = {};
      let foundKey = null;
      
      // Check each possible key
      for (const key of possibleKeys) {
        const data = localStorage.getItem(key);
        if (data) {
          try {
            const parsedData = JSON.parse(data);
            if (Object.keys(parsedData).length > 0) {
              scores = parsedData;
              foundKey = key;
              console.log(`✅ Found assessment data with key: ${key}`, scores);
              break;
            }
          } catch (e) {
            console.log(`❌ Failed to parse data for key: ${key}`);
          }
        }
      }
      
      if (!foundKey) {
        console.log('⚠️ No pre-assessment data found in localStorage');
        console.log('Available localStorage keys:', Object.keys(localStorage));
        setPreAssessmentAverage(0);
        return;
      }
      
      // Helper function to extract score value (same as results page)
      const getScoreValue = (scoreData) => {
        if (typeof scoreData === 'number') {
          return scoreData;
        }
        if (typeof scoreData === 'object' && scoreData !== null) {
          return scoreData.score || 0;
        }
        return 0;
      };
      
      // Extract scores exactly like results page does
      const testScores = {
        reading: getScoreValue(scores.reading),
        listening: getScoreValue(scores.listening),
        writing: getScoreValue(scores.writing),
        speaking: getScoreValue(scores.speaking),
        grammar: getScoreValue(scores.grammar),
        vocabulary: getScoreValue(scores.vocabulary)
      };
      
      console.log('📊 Extracted test scores:', testScores);
      
      const validScores = Object.values(testScores).filter(score => score > 0);
      console.log('✅ Valid scores:', validScores);
      
      const averageScore = validScores.length > 0 
        ? Math.round(validScores.reduce((sum, score) => sum + score, 0) / validScores.length)
        : 0;
      
      setPreAssessmentAverage(averageScore);
      console.log(`✅ Dashboard: Pre-assessment average: ${averageScore}% (from ${validScores.length} tests)`);
    } catch (error) {
      console.error('Error loading pre-assessment data:', error);
      setPreAssessmentAverage(0);
    }
  };

  // Fetch user data and stats
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Check if user is logged in
        const token = localStorage.getItem('access_token') || localStorage.getItem('token');
        if (!token) {
          console.log('No token found, redirecting to login');
          router.push('/login');
          return;
        }
        
        // Fetch user profile
        const userResponse = await API.get('/auth/profile/');
        if (userResponse.success === false && userResponse.code === 'UNAUTHORIZED') {
          console.log('Token expired, redirecting to login');
          localStorage.removeItem('access_token');
          localStorage.removeItem('token');
          router.push('/login');
          return;
        }
        if (userResponse && !userResponse.success) {
          setUser(userResponse);
        } else if (userResponse.data) {
          setUser(userResponse.data);
        }
        
        // Fetch dashboard stats
        const statsResponse = await API.get('/questions/dashboard-stats/');
        if (statsResponse && !statsResponse.success) {
          setStats(statsResponse);
        } else if (statsResponse.data) {
          setStats(statsResponse.data);
        }
        
        // Load vocabulary data and learned words count
        await loadVocabularyData();
        
        // Load phrases data
        await loadPhrasesData();
        
        // Load tenses mastery data
        loadTensesData();
        
        // Load pre-assessment average
        loadPreAssessmentData();
        
        // Clear any existing hardcoded test data
        if (typeof window !== 'undefined') {
          const userId = getUserId();
          const testKey = `assessment_scores_${userId}`;
          const existingData = localStorage.getItem(testKey);
          
          if (existingData) {
            try {
              const data = JSON.parse(existingData);
              // Check if it's the hardcoded sample data
              if (data.reading === 75 && data.writing === 82) {
                localStorage.removeItem(testKey);
                console.log('🗑️ Removed hardcoded sample data');
                loadPreAssessmentData();
              }
            } catch (e) {
              console.log('Error checking sample data');
            }
          }
        }
        
        // // Check for active test
        // try {
        //   const activeTestResponse = await API.get('/questions/current-test/');
        //   if (activeTestResponse.data && activeTestResponse.data.has_active_test !== false) {
        //     setActiveTest(activeTestResponse.data);
        //   }
        // } catch (error) {
        //   // No active test found, which is fine
        //   console.log('No active test found');
        // }
        
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Set fallback data for new users
        setStats({
          overall_stats: {
            total_tests_taken: 0,
            total_questions_answered: 0,
            overall_accuracy: 0
          },
          recent_tests: []
        });
        setLearnedVocabCount(0); // Ensure new users show 0 vocabulary count
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  // Listen for localStorage changes to update counts in real-time
  useEffect(() => {
    const handleStorageChange = () => {
      // Update vocabulary count
      if (vocabularyList.length > 0) {
        let learnedCount = 0;
        vocabularyList.forEach(word => {
          const isLearned = getUserItem(`learned_word_${word.word}`, false);
          if (isLearned) {
            learnedCount++;
          }
        });
        setLearnedVocabCount(learnedCount);
        console.log(`🔄 Dashboard updated: ${learnedCount} learned words`);
      }
      
      // Update phrases count
      loadPhrasesData();
      
      // Update tenses mastery
      loadTensesData();
      
      // Update pre-assessment average
      loadPreAssessmentData();
    };

    // Listen for custom storage events
    window.addEventListener('vocabularyUpdated', handleStorageChange);
    window.addEventListener('phrasesUpdated', handleStorageChange);
    window.addEventListener('tensesUpdated', handleStorageChange);
    window.addEventListener('assessmentUpdated', handleStorageChange);
    
    // Also listen for focus events to update when user comes back to dashboard
    window.addEventListener('focus', handleStorageChange);

    return () => {
      window.removeEventListener('vocabularyUpdated', handleStorageChange);
      window.removeEventListener('phrasesUpdated', handleStorageChange);
      window.removeEventListener('tensesUpdated', handleStorageChange);
      window.removeEventListener('assessmentUpdated', handleStorageChange);
      window.removeEventListener('focus', handleStorageChange);
    };
  }, [vocabularyList]);

  const handleStartTest = async () => {
    setStartingTest(true);
    router.push('/pre-assessment');
  };

  const handleResumeTest = () => {
    router.push('/pre-assessment');
  };

  const handleCancelTest = async () => {
    if (!confirm('Are you sure you want to cancel your current test? All progress will be lost.')) {
      return;
    }

    setCancellingTest(true);
    try {
      const response = await API.post('/questions/cancel-test/', {});
      if (response && !response.success) {
        setActiveTest(null);
      }
    } catch (error) {
      console.error('Error cancelling test:', error);
      alert('Failed to cancel test. Please try again.');
    } finally {
      setCancellingTest(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    setUserItem('darkMode', newMode);
  };

  // Loading spinner
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          border: '8px solid rgba(255,255,255,0.3)',
          borderTop: '8px solid white',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#333';

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      color: textColor
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(10px)',
        padding: window.innerWidth < 768 ? '20px 16px' : '25px 40px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          display: 'flex',
          flexDirection: window.innerWidth < 768 ? 'column' : 'row',
          justifyContent: 'space-between',
          alignItems: window.innerWidth < 768 ? 'stretch' : 'center',
          gap: window.innerWidth < 768 ? '16px' : '0',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{
              background: 'white',
              borderRadius: '15px',
              padding: window.innerWidth < 768 ? '10px' : '12px',
              boxShadow: '0 8px 25px rgba(0,0,0,0.2)'
            }}>
              <BookOpen size={window.innerWidth < 768 ? 28 : 35} color="#667eea" />
            </div>
            <div>
              <h1 style={{
                fontSize: window.innerWidth < 768 ? '24px' : '32px',
                fontWeight: 'bold',
                color: 'white',
                margin: 0
              }}>
                Learnify Pro
              </h1>
              <p style={{
                fontSize: window.innerWidth < 768 ? '14px' : '16px',
                color: 'rgba(255,255,255,0.9)',
                margin: 0
              }}>
                {window.innerWidth < 480 
                  ? currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  : `${currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ${currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`
                }
              </p>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            gap: window.innerWidth < 480 ? '8px' : '15px', 
            alignItems: 'center',
            flexDirection: window.innerWidth < 480 ? 'column' : 'row',
            width: window.innerWidth < 480 ? '100%' : 'auto'
          }}>
            <button
              onClick={toggleDarkMode}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: window.innerWidth < 480 ? '100%' : 'auto'
              }}
            >
              {darkMode ? <Sun size={24} color="white" /> : <Moon size={24} color="white" />}
            </button>

            <button
              onClick={() => router.push('/')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '12px',
                padding: window.innerWidth < 768 ? '10px 18px' : '12px 22px',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontSize: window.innerWidth < 768 ? '14px' : '16px',
                width: window.innerWidth < 480 ? '100%' : 'auto'
              }}
            >
              <Home size={20} /> Home
            </button>

            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '12px',
                padding: window.innerWidth < 768 ? '10px 18px' : '12px 22px',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                fontSize: window.innerWidth < 768 ? '14px' : '16px',
                width: window.innerWidth < 480 ? '100%' : 'auto'
              }}
            >
              <LogOut size={20} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: window.innerWidth < 768 ? '20px 16px 40px' : '40px 40px 60px'
      }}>
        {/* Welcome Section */}
        <div style={{
          background: 'rgba(255,255,255,0.15)',
          backdropFilter: 'blur(10px)',
          borderRadius: window.innerWidth < 768 ? '20px' : '25px',
          padding: window.innerWidth < 768 ? '24px 20px' : '40px',
          marginBottom: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: window.innerWidth < 768 ? '28px' : '42px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '15px',
            textAlign: window.innerWidth < 768 ? 'center' : 'left'
          }}>
            Welcome back, {user.first_name || 'Student'}! 👋
          </h2>
          <p style={{
            fontSize: window.innerWidth < 768 ? '16px' : '20px',
            color: 'rgba(255,255,255,0.95)',
            marginBottom: '25px',
            textAlign: window.innerWidth < 768 ? 'center' : 'left'
          }}>
            {dailyQuote}
          </p>

          {/* Stats Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: window.innerWidth < 480 
              ? 'repeat(2, 1fr)' 
              : 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: window.innerWidth < 768 ? '16px' : '20px'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: window.innerWidth < 768 ? '16px' : '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: window.innerWidth < 768 ? '28px' : '36px', marginBottom: '10px' }}>📚</div>
              <div style={{ fontSize: window.innerWidth < 768 ? '24px' : '32px', fontWeight: 'bold', color: 'white' }}>
                {tensesMastered}
              </div>
              <div style={{ fontSize: window.innerWidth < 768 ? '12px' : '14px', color: 'rgba(255,255,255,0.9)' }}>
                Tenses Mastered
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: window.innerWidth < 768 ? '16px' : '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: window.innerWidth < 768 ? '28px' : '36px', marginBottom: '10px' }}>💬</div>
              <div style={{ fontSize: window.innerWidth < 768 ? '24px' : '32px', fontWeight: 'bold', color: 'white' }}>
                {phrasesLearned}
              </div>
              <div style={{ fontSize: window.innerWidth < 768 ? '12px' : '14px', color: 'rgba(255,255,255,0.9)' }}>
                Phrases Learned
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: window.innerWidth < 768 ? '16px' : '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: window.innerWidth < 768 ? '28px' : '36px', marginBottom: '10px' }}>✅</div>
              <div style={{ fontSize: window.innerWidth < 768 ? '24px' : '32px', fontWeight: 'bold', color: 'white' }}>
                {preAssessmentAverage}%
              </div>
              <div style={{ fontSize: window.innerWidth < 768 ? '12px' : '14px', color: 'rgba(255,255,255,0.9)' }}>
                Overall Accuracy
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: window.innerWidth < 768 ? '16px' : '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: window.innerWidth < 768 ? '28px' : '36px', marginBottom: '10px' }}>🧠</div>
              <div style={{ fontSize: window.innerWidth < 768 ? '24px' : '32px', fontWeight: 'bold', color: 'white' }}>
                {learnedVocabCount}
              </div>
              <div style={{ fontSize: window.innerWidth < 768 ? '12px' : '14px', color: 'rgba(255,255,255,0.9)' }}>
                Words Learned
              </div>
            </div>
          </div>
        </div>

        {/* Active Test Banner */}
        {activeTest && (
          <div style={{
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            borderRadius: window.innerWidth < 768 ? '20px' : '25px',
            padding: window.innerWidth < 768 ? '30px 20px' : '50px 40px',
            marginBottom: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            border: '3px solid rgba(255,255,255,0.3)'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: window.innerWidth < 768 ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: window.innerWidth < 768 ? '20px' : '30px',
              textAlign: window.innerWidth < 768 ? 'center' : 'left'
            }}>
              <div>
                <div style={{ fontSize: window.innerWidth < 768 ? '50px' : '70px', marginBottom: '15px' }}>🎯</div>
                <h3 style={{
                  fontSize: window.innerWidth < 768 ? '24px' : '42px',
                  fontWeight: 'bold',
                  color: 'white',
                  marginBottom: '15px'
                }}>
                  You have an active test!
                </h3>
                <p style={{ fontSize: window.innerWidth < 768 ? '16px' : '20px', color: 'rgba(255,255,255,0.95)' }}>
                  Question {activeTest.current_question_index + 1} of {activeTest.total_questions}
                </p>
              </div>
              
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '15px',
                width: window.innerWidth < 768 ? '100%' : 'auto'
              }}>
                <button
                  onClick={handleResumeTest}
                  style={{
                    padding: window.innerWidth < 768 ? '16px 30px' : '18px 50px',
                    background: 'white',
                    color: '#43e97b',
                    border: 'none',
                    borderRadius: '15px',
                    fontWeight: 'bold',
                    fontSize: window.innerWidth < 768 ? '18px' : '22px',
                    cursor: 'pointer',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
                  }}
                >
                  ▶️ Resume Test
                </button>
                
                <button
                  onClick={handleCancelTest}
                  disabled={cancellingTest}
                  style={{
                    padding: window.innerWidth < 768 ? '12px 30px' : '14px 50px',
                    background: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    border: '2px solid white',
                    borderRadius: '15px',
                    fontWeight: 'bold',
                    fontSize: window.innerWidth < 768 ? '14px' : '16px',
                    cursor: cancellingTest ? 'not-allowed' : 'pointer',
                    opacity: cancellingTest ? 0.6 : 1
                  }}
                >
                  {cancellingTest ? 'Cancelling...' : '❌ Cancel Test'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Learning Cards - First Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: window.innerWidth < 768 
            ? '1fr' 
            : window.innerWidth < 1024 
              ? 'repeat(2, 1fr)' 
              : 'repeat(4, 1fr)',
          gap: window.innerWidth < 768 ? '20px' : '25px',
          marginBottom: '25px'
        }}>
          {[
            { path: '/tenses-learning', icon: '⏰', title: 'Tenses Mastery', desc: 'Master all 12 English tenses', badge: null },
            { path: '/vocabulary-builder', icon: '🧠', title: 'Vocabulary Builder', desc: 'Master 100+ essential words', badge: null },
            { path: '/essays-library', icon: '📚', title: 'Essays Library', desc: 'Read sample essays with analysis', badge: null },
            { path: '/everyday-english', icon: '💬', title: 'Everyday English', desc: 'Learn idioms, proverbs & daily phrases', badge: 'NEW' }
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => router.push(item.path)}
              style={{
                background: cardBg,
                borderRadius: window.innerWidth < 768 ? '20px' : '25px',
                padding: window.innerWidth < 768 ? '24px 20px' : '40px',
                textAlign: 'left',
                border: '3px solid #ddd',
                cursor: 'pointer',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                color: textColor,
                position: 'relative',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                if (window.innerWidth >= 768) {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 25px 70px rgba(0,0,0,0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (window.innerWidth >= 768) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3)';
                }
              }}
            >
              <div style={{ fontSize: window.innerWidth < 768 ? '40px' : '52px', marginBottom: '20px' }}>{item.icon}</div>
              <h4 style={{ fontSize: window.innerWidth < 768 ? '20px' : '28px', fontWeight: 'bold', marginBottom: '15px' }}>
                {item.title}
              </h4>
              <p style={{ 
                fontSize: window.innerWidth < 768 ? '14px' : '17px', 
                marginBottom: '20px', 
                opacity: 0.8, 
                minHeight: window.innerWidth < 768 ? '60px' : '80px' 
              }}>
                {item.desc}
              </p>
              <ArrowRight size={window.innerWidth < 768 ? 24 : 28} />
            </button>
          ))}
        </div>

        {/* Other Cards - Second Row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: window.innerWidth < 768 
            ? '1fr' 
            : 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: window.innerWidth < 768 ? '20px' : '25px',
          marginBottom: '40px'
        }}>
          {[
            { path: '/progress', icon: '📊', title: 'Progress Analytics & History', desc: 'View detailed learning analytics and past performance', badge: 'NEW' },
            { path: '/study-reminders', icon: '⏰', title: 'Study Reminders', desc: `${activeReminders} active reminders`, badge: 'NEW' },
            { path: '/simulation', icon: '🎯', title: 'IELTS/TOEFL Simulation', desc: 'Practice with realistic exams', badge: 'NEW' }
          ].map((item, idx) => (
            <button
              key={idx}
              onClick={() => router.push(item.path)}
              style={{
                background: cardBg,
                borderRadius: window.innerWidth < 768 ? '20px' : '25px',
                padding: window.innerWidth < 768 ? '24px 20px' : '40px',
                textAlign: 'left',
                border: '3px solid #ddd',
                cursor: 'pointer',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                color: textColor,
                position: 'relative',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                if (window.innerWidth >= 768) {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 25px 70px rgba(0,0,0,0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (window.innerWidth >= 768) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3)';
                }
              }}
            >
              {item.badge && (
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)',
                  color: 'white',
                  padding: window.innerWidth < 768 ? '4px 10px' : '6px 14px',
                  borderRadius: '10px',
                  fontSize: window.innerWidth < 768 ? '10px' : '12px',
                  fontWeight: 'bold'
                }}>
                  ⭐ {item.badge}
                </div>
              )}
              <div style={{ fontSize: window.innerWidth < 768 ? '40px' : '52px', marginBottom: '20px' }}>{item.icon}</div>
              <h4 style={{ fontSize: window.innerWidth < 768 ? '20px' : '28px', fontWeight: 'bold', marginBottom: '15px' }}>
                {item.title}
              </h4>
              <p style={{ 
                fontSize: window.innerWidth < 768 ? '14px' : '17px', 
                marginBottom: '20px', 
                opacity: 0.8, 
                minHeight: window.innerWidth < 768 ? '60px' : '80px' 
              }}>
                {item.desc}
              </p>
              <ArrowRight size={window.innerWidth < 768 ? 24 : 28} />
            </button>
          ))}
        </div>

      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '30px 20px',
        color: 'white',
        fontSize: '15px'
      }}>
        <p style={{ margin: '0 0 8px 0' }}>Made with ❤️ for English learners worldwide</p>
        <p style={{ margin: 0, opacity: 0.8 }}>© 2025 Learnify Pro. Master English, Master Life.</p>
      </footer>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        
        @media (max-width: 768px) {
          body {
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
}