'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Target, Clock, Award, TrendingUp, BookOpen, Mic, PenTool, 
  Headphones, CheckCircle, Globe, Play, Lock, BarChart3, Zap, Sun, Moon
} from 'lucide-react';

const getUserId = () => '12345';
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

export default function IELTSTOEFLSimulation() {
  const router = useRouter();
  const [selectedExam, setSelectedExam] = useState('ielts');
  const [simulationHistory, setSimulationHistory] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [stats, setStats] = useState({
    totalTests: 0,
    averageScore: 0,
    highestScore: 0,
    totalTime: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load data on mount AND whenever window gains focus (user returns to page)
  useEffect(() => {
    loadSimulationData();
    const savedMode = getUserItem('darkMode', false);
    setDarkMode(savedMode);

    // Reload data when user returns to the page
    const handleFocus = () => {
      console.log('🔄 Page focused - reloading simulation data');
      loadSimulationData();
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    setUserItem('darkMode', newMode);
  };

  const loadSimulationData = () => {
    if (typeof window !== 'undefined') {
      const history = JSON.parse(localStorage.getItem('simulation_history') || '[]');
      console.log('✅ Loaded simulation history:', history.length, 'tests');
      console.log('Latest test:', history[history.length - 1]);
      
      setSimulationHistory(history);
      calculateStats(history);
      setIsLoading(false);
    }
  };

  const calculateStats = (history) => {
    if (history.length === 0) {
      setStats({
        totalTests: 0,
        averageScore: 0,
        highestScore: 0,
        totalTime: 0
      });
      return;
    }

    const total = history.length;
    const avgScore = history.reduce((sum, test) => sum + test.score, 0) / total;
    const highest = Math.max(...history.map(test => test.score));
    const totalTime = history.reduce((sum, test) => sum + test.duration, 0);

    setStats({
      totalTests: total,
      averageScore: Math.round(avgScore * 10) / 10,
      highestScore: highest,
      totalTime: totalTime
    });
  };

  const ieltsTests = [
    {
      id: 'ielts-reading',
      title: 'Reading Test',
      icon: <BookOpen size={32} />,
      duration: 60,
      questions: 300,
      description: '10 passages with comprehensive questions',
      sections: ['Academic Texts', 'Multiple Choice', 'True/False/Not Given'],
      difficulty: 'Academic',
      color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      bandScore: '9.0',
      route: '/simulation-reading',
      available: true
    },
    {
      id: 'ielts-writing',
      title: 'Writing Test',
      icon: <PenTool size={32} />,
      duration: 60,
      questions: 2,
      description: 'Task 1: Graph/Chart + Task 2: Essay',
      sections: ['Task 1 (150 words)', 'Task 2 (250 words)', 'AI Grading'],
      difficulty: 'Academic',
      color: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      bandScore: '9.0',
      route: '/simulation-writing',
      available: true
    },
    {
      id: 'ielts-listening',
      title: 'Listening Test',
      icon: <Headphones size={32} />,
      duration: 40,
      questions: 200,
      description: '20 sections with real AI-generated audio',
      sections: ['Social Context', 'Education', 'Academic Lecture', 'Real TTS Audio'],
      difficulty: 'General',
      color: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
      bandScore: '9.0',
      route: '/simulation-listening',
      available: true
    },
    {
      id: 'ielts-speaking',
      title: 'Speaking Test',
      icon: <Mic size={32} />,
      duration: 15,
      questions: 200,
      description: 'All 3 parts with AI evaluation',
      sections: ['Part 1: Intro', 'Part 2: Topic Card', 'Part 3: Discussion', 'AI Feedback'],
      difficulty: 'Interactive',
      color: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
      bandScore: '9.0',
      route: '/simulation-speaking',
      available: true
    }
  ];

  const toeflTests = [
    {
      id: 'toefl-reading',
      title: 'Reading Section',
      icon: <BookOpen size={32} />,
      duration: 54,
      questions: 200,
      description: '20 academic passages with varied question types',
      sections: ['Academic Texts', 'Multiple Choice', 'Insert Text', 'Prose Summary'],
      difficulty: 'Academic',
      color: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      score: '30',
      route: '/toefl-reading',
      available: true
    },
    {
      id: 'toefl-listening',
      title: 'Listening Section',
      icon: <Headphones size={32} />,
      duration: 41,
      questions: 200,
      description: 'Lectures and conversations with real AI audio',
      sections: ['Conversations', 'Lectures', 'Campus Life', 'Real TTS Audio'],
      difficulty: 'Academic',
      color: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
      score: '30',
      route: '/toefl-listening',
      available: true
    },
    {
      id: 'toefl-speaking',
      title: 'Speaking Section',
      icon: <Mic size={32} />,
      duration: 17,
      questions: 200,
      description: 'All 4 tasks with AI transcription & evaluation',
      sections: ['Independent', 'Integrated (Reading/Listening)', 'AI Transcription', 'AI Feedback'],
      difficulty: 'Academic',
      color: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
      score: '30',
      route: '/toefl-speaking',
      available: true
    },
    {
      id: 'toefl-writing',
      title: 'Writing Section',
      icon: <PenTool size={32} />,
      duration: 50,
      questions: 200,
      description: 'Integrated + Independent with AI grading',
      sections: ['Integrated Essay', 'Independent Essay', 'AI Grading', 'ML Analysis'],
      difficulty: 'Academic',
      color: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
      score: '30',
      route: '/toefl-writing',
      available: true
    }
  ];

  const startSimulation = (test) => {
    if (!test.available) {
      alert('🚧 This test is coming soon!');
      return;
    }

    const currentTest = {
      testId: test.id,
      examType: selectedExam,
      startTime: new Date().toISOString(),
      testName: test.title
    };
    
    localStorage.setItem('current_simulation', JSON.stringify(currentTest));
    console.log('🎯 Starting simulation:', test.title);
    router.push(test.route);
  };

  const getScoreColor = (score) => {
    if (selectedExam === 'ielts') {
      if (score >= 7.5) return '#10B981';
      if (score >= 6.5) return '#06b6d4';
      if (score >= 5.5) return '#F59E0B';
      return '#EF4444';
    } else {
      if (score >= 24) return '#10B981';
      if (score >= 20) return '#06b6d4';
      if (score >= 16) return '#F59E0B';
      return '#EF4444';
    }
  };

  const getScoreInterpretation = (score, examType) => {
    if (examType === 'ielts') {
      if (score >= 8.0) return 'Excellent';
      if (score >= 7.0) return 'Very Good';
      if (score >= 6.0) return 'Competent';
      if (score >= 5.0) return 'Modest';
      return 'Limited';
    } else {
      if (score >= 24) return 'Excellent';
      if (score >= 20) return 'Good';
      if (score >= 16) return 'Fair';
      return 'Limited';
    }
  };

  const currentTests = selectedExam === 'ielts' ? ieltsTests : toeflTests;

  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#333';

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          width: '100%',
          marginBottom: '40px',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '30px',
            flexWrap: 'wrap',
            gap: '15px'
          }}>
            <button
              onClick={() => router.push('/dashboard')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '16px',
                cursor: 'pointer',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            >
              ← Back to Dashboard
            </button>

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
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.3)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            >
              {darkMode ? <Sun size={24} color="white" /> : <Moon size={24} color="white" />}
            </button>
          </div>

          <div style={{ fontSize: '48px', marginBottom: '10px' }}>🎯</div>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '10px',
            textShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}>
            IELTS & TOEFL Simulation
          </h1>
          <p style={{
            fontSize: '20px',
            color: 'rgba(255,255,255,0.9)',
            maxWidth: '700px',
            margin: '0 auto'
          }}>
            Practice with realistic exam conditions and get instant AI feedback
          </p>
          <div style={{
            marginTop: '15px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            flexWrap: 'wrap'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '8px 16px',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              backdropFilter: 'blur(10px)'
            }}>
              ✅ 2,400+ Questions
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '8px 16px',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              backdropFilter: 'blur(10px)'
            }}>
              🎤 Real AI Speech
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '8px 16px',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              backdropFilter: 'blur(10px)'
            }}>
              🤖 AI Grading
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '40px'
        }}>
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <Target size={40} style={{ color: '#667eea', marginBottom: '15px' }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: darkMode ? 'white' : '#1E293B', marginBottom: '5px' }}>
              {stats.totalTests}
            </div>
            <div style={{ fontSize: '16px', color: darkMode ? '#CBD5E1' : '#64748B' }}>Tests Completed</div>
          </div>

          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <TrendingUp size={40} style={{ color: '#10B981', marginBottom: '15px' }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: darkMode ? 'white' : '#1E293B', marginBottom: '5px' }}>
              {stats.averageScore || '--'}
            </div>
            <div style={{ fontSize: '16px', color: darkMode ? '#CBD5E1' : '#64748B' }}>Average Score</div>
          </div>

          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <Award size={40} style={{ color: '#F59E0B', marginBottom: '15px' }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: darkMode ? 'white' : '#1E293B', marginBottom: '5px' }}>
              {stats.highestScore || '--'}
            </div>
            <div style={{ fontSize: '16px', color: darkMode ? '#CBD5E1' : '#64748B' }}>Highest Score</div>
          </div>

          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center',
            transition: 'transform 0.3s ease'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <Clock size={40} style={{ color: '#06b6d4', marginBottom: '15px' }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', color: darkMode ? 'white' : '#1E293B', marginBottom: '5px' }}>
              {Math.floor(stats.totalTime / 60) || 0}h
            </div>
            <div style={{ fontSize: '16px', color: darkMode ? '#CBD5E1' : '#64748B' }}>Total Practice</div>
          </div>
        </div>

        {/* Exam Type Selector */}
        <div style={{
          background: cardBg,
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: darkMode ? 'white' : '#1E293B',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            Choose Your Test Format
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px'
          }}>
            <button
              onClick={() => setSelectedExam('ielts')}
              style={{
                background: selectedExam === 'ielts'
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  : cardBg,
                border: selectedExam === 'ielts' ? 'none' : (darkMode ? '3px solid #475569' : '3px solid #E2E8F0'),
                borderRadius: '16px',
                padding: '30px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: selectedExam === 'ielts' 
                  ? '0 10px 30px rgba(102,126,234,0.4)'
                  : '0 5px 15px rgba(0,0,0,0.1)',
                color: selectedExam === 'ielts' ? 'white' : (darkMode ? 'white' : '#1E293B')
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '15px' }}>🇬🇧</div>
              <h3 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '10px' }}>IELTS</h3>
              <p style={{ fontSize: '16px', opacity: 0.9, lineHeight: '1.6' }}>
                International English Language Testing System
              </p>
              <div style={{ marginTop: '15px', fontSize: '14px', fontWeight: '600', opacity: 0.8 }}>
                Band Score: 0-9.0 • 800 Questions ✅
              </div>
            </button>

            <button
              onClick={() => setSelectedExam('toefl')}
              style={{
                background: selectedExam === 'toefl'
                  ? 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)'
                  : cardBg,
                border: selectedExam === 'toefl' ? 'none' : (darkMode ? '3px solid #475569' : '3px solid #E2E8F0'),
                borderRadius: '16px',
                padding: '30px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: selectedExam === 'toefl' 
                  ? '0 10px 30px rgba(59,130,246,0.4)'
                  : '0 5px 15px rgba(0,0,0,0.1)',
                color: selectedExam === 'toefl' ? 'white' : (darkMode ? 'white' : '#1E293B')
              }}
            >
              <div style={{ fontSize: '48px', marginBottom: '15px' }}>🇺🇸</div>
              <h3 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '10px' }}>TOEFL</h3>
              <p style={{ fontSize: '16px', opacity: 0.9, lineHeight: '1.6' }}>
                Test of English as a Foreign Language
              </p>
              <div style={{ marginTop: '15px', fontSize: '14px', fontWeight: '600', opacity: 0.8 }}>
                Score: 0-120 (30 per section) • 800 Questions ✅
              </div>
            </button>
          </div>
        </div>

        {/* Test Sections */}
        <div style={{
          background: cardBg,
          borderRadius: '20px',
          padding: '40px',
          marginBottom: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: darkMode ? 'white' : '#1E293B',
            marginBottom: '30px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <Globe size={32} />
            {selectedExam === 'ielts' ? 'IELTS' : 'TOEFL'} Test Sections
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '25px'
          }}>
            {currentTests.map((test) => {
              const isAvailable = test.available;
              
              return (
                <div
                  key={test.id}
                  style={{
                    background: darkMode ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
                    borderRadius: '16px',
                    padding: '30px',
                    border: darkMode ? '2px solid #475569' : '2px solid #E2E8F0',
                    transition: 'all 0.3s ease',
                    cursor: isAvailable ? 'pointer' : 'not-allowed',
                    opacity: isAvailable ? 1 : 0.6,
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => isAvailable && (e.currentTarget.style.transform = 'translateY(-5px)')}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  {!isAvailable && (
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      right: '15px',
                      background: '#F59E0B',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      <Lock size={14} />
                      Coming Soon
                    </div>
                  )}

                  {isAvailable && (
                    <div style={{
                      position: 'absolute',
                      top: '15px',
                      right: '15px',
                      background: '#10B981',
                      color: 'white',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}>
                      <CheckCircle size={14} />
                      Available
                    </div>
                  )}

                  <div style={{
                    width: '70px',
                    height: '70px',
                    background: test.color,
                    borderRadius: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    marginBottom: '20px'
                  }}>
                    {test.icon}
                  </div>

                  <h3 style={{
                    fontSize: '22px',
                    fontWeight: 'bold',
                    color: darkMode ? 'white' : '#1E293B',
                    marginBottom: '10px'
                  }}>
                    {test.title}
                  </h3>

                  <p style={{
                    fontSize: '15px',
                    color: darkMode ? '#CBD5E1' : '#64748B',
                    marginBottom: '20px',
                    lineHeight: '1.6'
                  }}>
                    {test.description}
                  </p>

                  <div style={{
                    display: 'flex',
                    gap: '15px',
                    marginBottom: '20px',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px',
                      color: darkMode ? '#CBD5E1' : '#64748B'
                    }}>
                      <Clock size={16} />
                      {test.duration} min
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '14px',
                      color: darkMode ? '#CBD5E1' : '#64748B'
                    }}>
                      <Target size={16} />
                      {test.questions} questions
                    </div>
                  </div>

                  <div style={{
                    background: darkMode ? 'rgba(255,255,255,0.05)' : 'white',
                    borderRadius: '10px',
                    padding: '15px',
                    marginBottom: '20px'
                  }}>
                    <div style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      color: darkMode ? '#94A3B8' : '#64748B',
                      marginBottom: '8px',
                      textTransform: 'uppercase'
                    }}>
                      Features:
                    </div>
                    {test.sections.map((section, idx) => (
                      <div
                        key={idx}
                        style={{
                          fontSize: '14px',
                          color: darkMode ? '#CBD5E1' : '#1E293B',
                          padding: '4px 0',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        <CheckCircle size={14} style={{ color: '#10B981' }} />
                        {section}
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => startSimulation(test)}
                    disabled={!isAvailable}
                    style={{
                      width: '100%',
                      background: isAvailable ? test.color : '#94A3B8',
                      border: 'none',
                      padding: '14px',
                      borderRadius: '12px',
                      color: 'white',
                      fontSize: '16px',
                      fontWeight: '600',
                      cursor: isAvailable ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {isAvailable ? (
                      <>
                        <Play size={20} />
                        Start Test
                      </>
                    ) : (
                      <>
                        <Lock size={20} />
                        Coming Soon
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Tests History */}
        {simulationHistory.length > 0 && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            marginBottom: '30px'
          }}>
            <h2 style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: darkMode ? 'white' : '#1E293B',
              marginBottom: '30px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <BarChart3 size={32} />
              Recent Test Results
            </h2>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px'
            }}>
              {simulationHistory.slice(-5).reverse().map((test, idx) => (
                <div
                  key={idx}
                  style={{
                    background: darkMode ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)',
                    borderRadius: '12px',
                    padding: '20px',
                    border: darkMode ? '2px solid #475569' : '2px solid #E2E8F0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '15px',
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '12px',
                      background: test.examType === 'ielts' 
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '20px',
                      fontWeight: 'bold'
                    }}>
                      {test.examType === 'ielts' ? '🇬🇧' : '🇺🇸'}
                    </div>
                    <div>
                      <div style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: darkMode ? 'white' : '#1E293B',
                        marginBottom: '4px'
                      }}>
                        {test.testName}
                      </div>
                      <div style={{
                        fontSize: '14px',
                        color: darkMode ? '#CBD5E1' : '#64748B'
                      }}>
                        {new Date(test.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '20px'
                  }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{
                        fontSize: '28px',
                        fontWeight: 'bold',
                        color: getScoreColor(test.score)
                      }}>
                        {test.score}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: darkMode ? '#94A3B8' : '#64748B',
                        textTransform: 'uppercase'
                      }}>
                        {getScoreInterpretation(test.score, test.examType)}
                      </div>
                    </div>

                    <div style={{ textAlign: 'center' }}>
                      <div style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: darkMode ? '#CBD5E1' : '#64748B'
                      }}>
                        {test.duration} min
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: darkMode ? '#94A3B8' : '#64748B',
                        textTransform: 'uppercase'
                      }}>
                        Duration
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips Section */}
        <div style={{
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
        }}>
          <h3 style={{
            fontSize: '22px',
            fontWeight: 'bold',
            color: '#1E3A8A',
            marginBottom: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Zap size={24} />
            Simulation Tips
          </h3>
          <ul style={{
            fontSize: '16px',
            color: '#1E40AF',
            lineHeight: '1.8',
            paddingLeft: '20px'
          }}>
            <li>✅ Simulate real exam conditions - quiet environment, no distractions</li>
            <li>⏱️ Use the timer to practice time management under pressure</li>
            <li>🎯 Complete all sections in one sitting for the full experience</li>
            <li>📝 Review your answers carefully before submitting</li>
            <li>📊 Analyze your mistakes and focus on weak areas</li>
            <li>🔄 Retake tests to track your progress over time</li>
          </ul>
        </div>
      </div>
    </div>
  );
}