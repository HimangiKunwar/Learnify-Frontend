'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import API, { authAPI } from '@/services/api';

export default function HomePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [activeTest, setActiveTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startingTest, setStartingTest] = useState(false);
  const [cancellingTest, setCancellingTest] = useState(false);

  

  const getAuthToken = () => {
    return API.getAuthToken();
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push('/login');
      return;
    }

    initializeUser();
  }, []);

  const initializeUser = async () => {
    await fetchUserData();
    await checkPreAssessmentStatus();
    await checkActiveTest();
  };

  const fetchUserData = async () => {
    try {
      const result = await authAPI.getProfile();
      if (result.success) {
        setUser(result.data);
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      router.push('/login');
    }
  };

  const checkPreAssessmentStatus = async () => {
    try {
      const url = `${API.API_CONFIG.BASE_URL}${API.API_CONFIG.API_PREFIX}/questions/pre-assessment/status/`;
      const token = getAuthToken();
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setUserProfile(data);
        
        // Redirect to pre-assessment if not completed
        if (data.needs_assessment) {
          router.push('/pre-assessment');
          return;
        }
      }
    } catch (err) {
      console.error('Error checking pre-assessment status:', err);
      // Continue anyway - pre-assessment is optional
    } finally {
      setLoading(false);
    }
  };

  const checkActiveTest = async () => {
    try {
      const url = `${API.API_CONFIG.BASE_URL}${API.API_CONFIG.API_PREFIX}/questions/test-history/`;
      const token = getAuthToken();
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.success && data.tests) {
        const active = data.tests.find(test => test.is_active);
        if (active) {
          setActiveTest(active);
        }
      }
    } catch (error) {
      console.error('Error checking active test:', error);
    }
  };

  const handleStartTest = async (testCategory = 'all') => {
    setStartingTest(true);
    try {
      const url = `${API.API_CONFIG.BASE_URL}${API.API_CONFIG.API_PREFIX}/questions/start-test/`;
      const token = getAuthToken();
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          test_id: 0,
          test_size: 10,
          category: testCategory
        })
      });

      const data = await response.json();

      if (data.success && data.session_id) {
        router.push(`/test?session=${data.session_id}`);
      } else {
        alert(data.error || 'Failed to start test');
        setStartingTest(false);
      }
    } catch (error) {
      console.error('Error starting test:', error);
      alert('Failed to start test: ' + error.message);
      setStartingTest(false);
    }
  };

  const handleTestClick = (testId, testType) => {
    // Special handling for writing and reading tests - redirect to dedicated pages
    if (testType === 'writing') {
      router.push('/writing');
    } else if (testType === 'reading-ai') {
      router.push('/reading');
    } else if (testType === 'listening') {
      router.push('/listening');
    } else if (testType === 'speaking-test') {
      router.push('/speaking');
    } else if (testType === 'vocabulary') {
      router.push('/vocabulary');
    } else if (testType === 'grammar-test') {
      router.push('/grammar');
    } else if (testType === 'mixed') {
      router.push('/mixed');
    } else {
      // For MCQ tests, use the normal start test flow
      handleStartTest(testId);
    }
  };

  const handleResumeTest = () => {
    if (activeTest) {
      router.push(`/test?session=${activeTest.id}`);
    }
  };

  const handleCancelTest = async () => {
    if (!activeTest || !window.confirm('Are you sure you want to cancel this test? It will be marked as complete.')) {
      return;
    }

    setCancellingTest(true);
    try {
      const url = `${API.API_CONFIG.BASE_URL}${API.API_CONFIG.API_PREFIX}/questions/submit-test/`;
      const token = getAuthToken();
      await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          session_id: activeTest.id
        })
      });

      setActiveTest(null);
      window.location.reload();
    } catch (error) {
      console.error('Error cancelling test:', error);
      alert('Failed to cancel test');
    } finally {
      setCancellingTest(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    router.push('/login');
  };

  // Get level badge color
  const getLevelColor = (level) => {
    switch(level) {
      case 'basic': return 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
      case 'intermediate': return 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)';
      case 'advanced': return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
      default: return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
    }
  };

  // Get recommended difficulty
  const getRecommendedDifficulty = (level) => {
    const difficultyMap = {
      'basic': 'Easy',
      'intermediate': 'Medium',
      'advanced': 'Hard'
    };
    return difficultyMap[level] || 'Medium';
  };

  // Check if test is recommended for user's level
  const isRecommendedTest = (testId) => {
    if (!userProfile || userProfile.english_level === 'not_assessed') return false;
    
    const recommendations = {
      'basic': ['vocabulary', 'grammar', 'all'],
      'intermediate': ['reading', 'writing', 'all', 'vocabulary', 'grammar'],
      'advanced': ['reading', 'writing', 'listening', 'all', 'mixed']
    };
    
    return recommendations[userProfile.english_level]?.includes(testId) || false;
  };

  const testCategories = [
    {
      id: 'all',
      name: 'Mixed Test',
      description: 'Comprehensive test covering all categories',
      icon: '🌐',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      questions: 10,
      duration: 15,
      type: 'mcq'
    },
    {
      id: 'reading',
      name: 'Reading Test',
      description: 'AI-generated passages with comprehension questions',
      icon: '📚',
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
      questions: '5-15',
      duration: 20,
      type: 'reading-ai',
      badge: '🤖 AI Powered'
    },
    {
      id: 'writing',
      name: 'Writing Test',
      description: 'AI-powered essay evaluation with detailed feedback',
      icon: '✏️',
      gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
      questions: 'Essay',
      duration: 30,
      type: 'writing',
      badge: '🤖 AI Powered'
    },
    {
      id: 'listening',
      name: 'Listening Test',
      description: 'Audio passages with comprehension questions',
      icon: '🎧',
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      questions: '5-10',
      duration: 15,
      type: 'listening',
      badge: '🎧 Audio'
    },
    {
      id: 'speaking-test',
      name: 'Speaking Test',
      description: 'Voice recording with AI pronunciation analysis',
      icon: '🎤',
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      questions: '5-8',
      duration: 20,
      type: 'speaking-test',
      badge: '🎤 Voice'
    },
    {
      id: 'vocabulary',
      name: 'Vocabulary Test',
      description: 'Test your knowledge of words and meanings',
      icon: '📖',
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      questions: 10,
      duration: 10,
      type: 'vocabulary'
    },
    {
      id: 'grammar',
      name: 'Grammar Test',
      description: 'Focus on grammar rules and sentence structure',
      icon: '✍️',
      gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
      questions: 10,
      duration: 12,
      type: 'grammar-test'
    },
    {
      id: 'mixed',
      name: 'Mixed Skills Test',
      description: 'Comprehensive assessment of all English skills',
      icon: '🎯',
      gradient: 'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
      questions: '20+',
      duration: 45,
      type: 'mixed',
      badge: '🏆 Complete'
    }
  ];

  if (loading) {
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
            width: '120px',
            height: '120px',
            border: '8px solid rgba(255,255,255,0.3)',
            borderTop: '8px solid white',
            borderRadius: '50%',
            margin: '0 auto',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ marginTop: '30px', color: 'white', fontSize: '20px', fontWeight: 'bold' }}>
            Loading Learnify Pro...
          </p>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Glassmorphism Navbar */}
      <nav style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '20px 0',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '0 40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ fontSize: '42px' }}>📚</div>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: 'white', margin: 0 }}>
                Learnify Pro
              </h1>
              <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', margin: 0 }}>
                Complete English Learning Platform
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {user && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: userProfile?.english_level 
                    ? getLevelColor(userProfile.english_level)
                    : 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '22px',
                  fontWeight: 'bold',
                  border: '3px solid white',
                  boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
                }}>
                  {user.first_name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p style={{ fontSize: '16px', fontWeight: 'bold', color: 'white', margin: 0 }}>
                    {user.first_name || 'User'}
                  </p>
                  <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                    {user.email}
                  </p>
                </div>
              </div>
            )}
            
            <button
              onClick={() => router.push('/dashboard')}
              style={{
                padding: '12px 24px',
                background: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              📊 Dashboard
            </button>
            
            <button
              onClick={() => router.push('/speaking')}
              style={{
                padding: '12px 24px',
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                boxShadow: '0 5px 15px rgba(245, 87, 108, 0.4)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 8px 20px rgba(245, 87, 108, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 5px 15px rgba(245, 87, 108, 0.4)';
              }}
            >
              🎤 Speaking
            </button>
            
            <button
              onClick={handleLogout}
              style={{
                padding: '12px 24px',
                background: 'rgba(255, 82, 82, 0.9)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255, 82, 82, 1)';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'rgba(255, 82, 82, 0.9)';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '60px 40px'
      }}>
        
        {/* Welcome Section */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: 'white',
            margin: '0 0 20px 0'
          }}>
            Welcome back, {user?.first_name || 'Student'}! 👋
          </h2>
          <p style={{
            fontSize: '22px',
            color: 'rgba(255,255,255,0.9)',
            margin: 0
          }}>
            Ready to test your English proficiency?
          </p>
        </div>

        {/* User Level Badge */}
        {userProfile && userProfile.english_level !== 'not_assessed' && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.15)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '30px',
            marginBottom: '40px',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  background: getLevelColor(userProfile.english_level),
                  padding: '15px 30px',
                  borderRadius: '15px',
                  boxShadow: '0 5px 20px rgba(0,0,0,0.3)'
                }}>
                  <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', marginBottom: '5px', fontWeight: 'bold' }}>
                    Your English Level
                  </div>
                  <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'white' }}>
                    {userProfile.english_level.toUpperCase()}
                  </div>
                </div>
                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.3)', paddingLeft: '20px' }}>
                  <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', marginBottom: '5px', fontWeight: 'bold' }}>
                    Recommended Difficulty
                  </div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>
                    {getRecommendedDifficulty(userProfile.english_level)}
                  </div>
                </div>
                <div style={{ borderLeft: '2px solid rgba(255,255,255,0.3)', paddingLeft: '20px', maxWidth: '400px' }}>
                  <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)', margin: 0, lineHeight: '1.5' }}>
                    ⭐ Tests recommended for your level are highlighted. You can choose any difficulty!
                  </p>
                </div>
              </div>
              <button
                onClick={() => router.push('/pre-assessment')}
                style={{
                  padding: '12px 24px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: '2px solid rgba(255, 255, 255, 0.5)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                }}
              >
                🔄 Retake Assessment
              </button>
            </div>
          </div>
        )}

        {/* Active Test Resume Card */}
        {activeTest && (
          <div style={{
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            borderRadius: '25px',
            padding: '40px',
            marginBottom: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            border: '3px solid rgba(255,255,255,0.3)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
              <div>
                <div style={{ fontSize: '42px', marginBottom: '10px' }}>🎯</div>
                <h3 style={{ fontSize: '28px', fontWeight: 'bold', color: 'white', margin: '0 0 10px 0' }}>
                  You have an active test in progress!
                </h3>
                <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', margin: 0 }}>
                  Question {activeTest.current_question_index + 1} of {activeTest.total_questions}
                </p>
              </div>
              <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleResumeTest}
                  style={{
                    padding: '16px 40px',
                    background: 'white',
                    color: '#43e97b',
                    border: 'none',
                    borderRadius: '15px',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-3px)';
                    e.target.style.boxShadow = '0 15px 40px rgba(0,0,0,0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
                  }}
                >
                  ▶️ Resume Test
                </button>
                <button
                  onClick={handleCancelTest}
                  disabled={cancellingTest}
                  style={{
                    padding: '16px 40px',
                    background: 'rgba(255,255,255,0.2)',
                    color: 'white',
                    border: '2px solid white',
                    borderRadius: '15px',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    cursor: cancellingTest ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    opacity: cancellingTest ? 0.6 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!cancellingTest) {
                      e.target.style.background = 'rgba(255,255,255,0.3)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.2)';
                  }}
                >
                  {cancellingTest ? '⏳ Cancelling...' : '❌ Cancel Test'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Test Categories */}
        <div style={{ marginBottom: '50px' }}>
          <h3 style={{
            fontSize: '36px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '30px',
            textAlign: 'center'
          }}>
            Choose Your Test 🎓
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '30px'
          }}>
            {testCategories.map((test) => {
              const isRecommended = isRecommendedTest(test.id);
              
              return (
                <div
                  key={test.id}
                  style={{
                    background: 'white',
                    borderRadius: '25px',
                    padding: '40px',
                    boxShadow: isRecommended 
                      ? '0 20px 60px rgba(255,215,0,0.4)' 
                      : '0 20px 60px rgba(0,0,0,0.3)',
                    border: isRecommended 
                      ? '3px solid gold' 
                      : '3px solid rgba(255,255,255,0.3)',
                    transition: 'all 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-10px)';
                    e.currentTarget.style.boxShadow = isRecommended
                      ? '0 30px 70px rgba(255,215,0,0.5)'
                      : '0 30px 70px rgba(0,0,0,0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = isRecommended
                      ? '0 20px 60px rgba(255,215,0,0.4)'
                      : '0 20px 60px rgba(0,0,0,0.3)';
                  }}
                >
                  {/* Recommended Badge */}
                  {isRecommended && (
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      left: '15px',
                      background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      boxShadow: '0 5px 15px rgba(255, 215, 0, 0.5)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      ⭐ Recommended
                    </div>
                  )}

                  {/* AI/Special Badge */}
                  {test.badge && (
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      right: '15px',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '20px',
                      fontSize: '14px',
                      fontWeight: 'bold',
                      boxShadow: '0 5px 15px rgba(102, 126, 234, 0.4)'
                    }}>
                      {test.badge}
                    </div>
                  )}

                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '20px',
                    background: test.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '42px',
                    marginBottom: '20px',
                    marginTop: isRecommended || test.badge ? '30px' : '0',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
                  }}>
                    {test.icon}
                  </div>
                  
                  <h4 style={{
                    fontSize: '28px',
                    fontWeight: 'bold',
                    color: '#333',
                    margin: '0 0 15px 0'
                  }}>
                    {test.name}
                  </h4>
                  
                  <p style={{
                    fontSize: '16px',
                    color: '#666',
                    lineHeight: '1.6',
                    marginBottom: '25px',
                    minHeight: '48px'
                  }}>
                    {test.description}
                  </p>
                  
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginBottom: '25px',
                    padding: '15px',
                    background: '#f8f9fa',
                    borderRadius: '12px'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '24px', marginBottom: '5px' }}>
                        {test.type === 'writing' ? '✍️' : test.type === 'reading-ai' ? '📚' : '📝'}
                      </div>
                      <div style={{ fontSize: '14px', color: '#666', fontWeight: 'bold' }}>
                        {test.questions} {test.type === 'writing' || test.type === 'reading-ai' ? '' : 'Questions'}
                      </div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: '24px', marginBottom: '5px' }}>⏱️</div>
                      <div style={{ fontSize: '14px', color: '#666', fontWeight: 'bold' }}>
                        {test.duration} Minutes
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleTestClick(test.id, test.type)}
                    disabled={startingTest}
                    style={{
                      width: '100%',
                      padding: '18px',
                      background: test.gradient,
                      color: 'white',
                      border: 'none',
                      borderRadius: '15px',
                      fontSize: '18px',
                      fontWeight: 'bold',
                      cursor: startingTest ? 'not-allowed' : 'pointer',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                      transition: 'all 0.3s ease',
                      opacity: startingTest ? 0.6 : 1
                    }}
                    onMouseEnter={(e) => {
                      if (!startingTest) {
                        e.target.style.transform = 'translateY(-2px)';
                        e.target.style.boxShadow = '0 15px 40px rgba(0,0,0,0.3)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
                    }}
                  >
                    {startingTest && test.type === 'mcq' ? '⏳ Starting...' : 'Start Test →'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* How It Works Section */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.15)',
          backdropFilter: 'blur(10px)',
          borderRadius: '25px',
          padding: '50px',
          border: '2px solid rgba(255, 255, 255, 0.3)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h3 style={{
            fontSize: '36px',
            fontWeight: 'bold',
            color: 'white',
            textAlign: 'center',
            marginBottom: '40px'
          }}>
            How It Works ✨
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '40px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px',
                margin: '0 auto 20px',
                boxShadow: '0 15px 40px rgba(79, 172, 254, 0.4)'
              }}>
                1️⃣
              </div>
              <h4 style={{ fontSize: '22px', fontWeight: 'bold', color: 'white', marginBottom: '10px' }}>
                Take Assessment
              </h4>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)', lineHeight: '1.6' }}>
                Complete the pre-assessment to determine your English level
              </p>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px',
                margin: '0 auto 20px',
                boxShadow: '0 15px 40px rgba(67, 233, 123, 0.4)'
              }}>
                2️⃣
              </div>
              <h4 style={{ fontSize: '22px', fontWeight: 'bold', color: 'white', marginBottom: '10px' }}>
                Get Recommendations
              </h4>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)', lineHeight: '1.6' }}>
                See personalized test recommendations based on your level
              </p>
            </div>
            
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '48px',
                margin: '0 auto 20px',
                boxShadow: '0 15px 40px rgba(250, 112, 154, 0.4)'
              }}>
                3️⃣
              </div>
              <h4 style={{ fontSize: '22px', fontWeight: 'bold', color: 'white', marginBottom: '10px' }}>
                Practice & Improve
              </h4>
              <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)', lineHeight: '1.6' }}>
                Take tests matched to your ability and track your progress
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}