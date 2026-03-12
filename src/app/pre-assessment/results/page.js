'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Trophy, Target, TrendingUp, BookOpen, 
  CheckCircle2, AlertCircle, ArrowRight,
  BarChart3, Award, Lightbulb, Home, LogOut, RefreshCw, GraduationCap
} from 'lucide-react';
import { preAssessmentAPI, getAuthToken as getAuthTokenFromApi } from '../../../services/api';

export default function AssessmentResults() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  // Helper functions for user info
  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token') || localStorage.getItem('token');
    }
    return null;
  };

  const getUserFromToken = () => {
    const token = getAuthToken();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        id: payload.user_id || payload.sub || payload.id,
        username: payload.username || payload.name || payload.email?.split('@')[0] || 'User',
        email: payload.email || ''
      };
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  };

  const getUserInitials = () => {
    if (!user) return 'U';
    
    const name = user.username || user.email || '';
    const cleanName = name.split('@')[0];
    
    if (cleanName.includes(' ')) {
      const parts = cleanName.split(' ');
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return cleanName.substring(0, 2).toUpperCase();
  };

  const getUserDisplayName = () => {
    if (!user) return 'User';
    return user.username || user.email?.split('@')[0] || 'User';
  };

  // Check authentication
  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push('/login');
    } else {
      const userData = getUserFromToken();
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        router.push('/login');
      }
    }
  }, [router]);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchResults();
    }
  }, [isAuthenticated, user]);

  // Fetch results from database API (primary) or localStorage (fallback)
  const fetchResults = async () => {
    if (!user) return;
    
    console.log('📊 Fetching results for user:', user.username, user.id);
    
    try {
      // Try to fetch from database API first
      const apiResponse = await preAssessmentAPI.getResults();
      console.log('📦 API Full Response:', apiResponse);
      
      // API returns { success, data: {...actual data...} }
      const responseData = apiResponse?.data || apiResponse;
      console.log('📦 Response Data:', responseData);
      
      if (responseData && responseData.success && responseData.has_results) {
        // Use data from API - ensure ALL tests are included (even with 0)
        const allTests = ['reading', 'listening', 'writing', 'speaking', 'grammar', 'vocabulary'];
        const apiScores = responseData.test_scores || {};
        
        console.log('📊 API test_scores received:', apiScores);
        console.log('📊 All expected tests:', allTests);
        
        // Merge API scores with default structure (0 for uncompleted tests)
        const testScores = {};
        allTests.forEach(test => {
          testScores[test] = apiScores[test] !== undefined ? apiScores[test] : 0;
        });
        
        console.log('📊 Final testScores object:', testScores);
        
        const completedTests = responseData.completed_skills || allTests.filter(t => testScores[t] > 0);
        
        if (completedTests.length === 0) {
          router.push('/pre-assessment');
          return;
        }
        
        // Map strengths and weaknesses from API
        const strengths = (responseData.strengths || []).map(s => ({
          test: s.skill,
          score: s.score
        }));
        
        const weaknesses = (responseData.weaknesses || []).map(w => ({
          test: w.skill,
          score: w.score
        }));
        
        // ALWAYS generate recommendations locally (API can't send React components as icons)
        const recommendations = generateAIRecommendations(responseData.overall_level, weaknesses, testScores, responseData.overall_score);
        
        setResults({
          overallScore: Math.round(responseData.overall_score),
          level: responseData.overall_level,
          cefrLevel: responseData.cefr_level,
          testScores,
          strengths: strengths.slice(0, 3),
          weaknesses: weaknesses.slice(0, 3),
          recommendations,
          completedTests: completedTests.length,
          totalTests: responseData.total_skills,
          fromDatabase: true
        });
        
        setLoading(false);
        console.log('✅ Results loaded from DATABASE');
        return;
      } else {
        console.warn('⚠️ API returned no results or success: false', responseData);
      }
    } catch (apiError) {
      console.error('⚠️ API fetch failed, falling back to localStorage:', apiError);
    }
    
    // Fallback to localStorage if API fails
    console.log('📦 Data source: LOCALSTORAGE (fallback)');
    calculateResultsFromLocalStorage();
  };

  // Fallback: Calculate from localStorage
  const calculateResultsFromLocalStorage = () => {
    if (!user) return;

    // Use user ID to get their specific scores
    const progressKey = `assessment_progress_${user.id}`;
    const scoresKey = `assessment_scores_${user.id}`;
    
    const progress = JSON.parse(localStorage.getItem(progressKey) || '{}');
    const scores = JSON.parse(localStorage.getItem(scoresKey) || '{}');

    console.log('📦 LocalStorage Progress:', progress);
    console.log('📦 LocalStorage Scores:', scores);

    const allTests = ['reading', 'listening', 'writing', 'speaking', 'grammar', 'vocabulary'];
    const completedTests = allTests.filter(test => progress[test]);

    if (completedTests.length === 0) {
      router.push('/pre-assessment');
      return;
    }

    // Helper function to extract score value from both number and object formats
    const getScoreValue = (scoreData) => {
      if (typeof scoreData === 'number') {
        return scoreData;
      }
      if (typeof scoreData === 'object' && scoreData !== null) {
        return scoreData.score || 0;
      }
      return 0;
    };

    const testScores = {
      reading: getScoreValue(scores.reading),
      listening: getScoreValue(scores.listening),
      writing: getScoreValue(scores.writing),
      speaking: getScoreValue(scores.speaking),
      grammar: getScoreValue(scores.grammar),
      vocabulary: getScoreValue(scores.vocabulary)
    };

    const totalScore = Object.values(testScores).reduce((sum, score) => sum + score, 0);
    const overallScore = Math.round(totalScore / completedTests.length);

    const level = determineProficiencyLevel(overallScore);
    const cefrLevel = determineCEFRLevel(overallScore);

    const strengths = [];
    const weaknesses = [];
    
    Object.entries(testScores).forEach(([test, score]) => {
      if (score >= 80) strengths.push({ test, score });
      if (score < 65 && score > 0) weaknesses.push({ test, score });
    });

    strengths.sort((a, b) => b.score - a.score);
    weaknesses.sort((a, b) => a.score - b.score);

    const recommendations = generateAIRecommendations(level, weaknesses, testScores, overallScore);

    setResults({
      overallScore,
      level,
      cefrLevel,
      testScores,
      strengths: strengths.slice(0, 3),
      weaknesses: weaknesses.slice(0, 3),
      recommendations,
      completedTests: completedTests.length,
      totalTests: allTests.length,
      fromDatabase: false
    });

    setLoading(false);
    console.log('⚠️ Results loaded from localStorage (fallback)');
  };

  const determineProficiencyLevel = (score) => {
    if (score >= 80) return 'Advanced';
    if (score >= 60) return 'Intermediate';
    return 'Basic';
  };

  const determineCEFRLevel = (score) => {
    if (score >= 90) return 'C2';
    if (score >= 80) return 'C1';
    if (score >= 70) return 'B2';
    if (score >= 60) return 'B1';
    if (score >= 50) return 'A2';
    return 'A1';
  };

  const generateAIRecommendations = (level, weaknesses, testScores, overallScore) => {
    const aiRecs = [];
    
    // AI-Powered Learning Path Generator
    const generateLearningPath = () => {
      const timeToImprove = Math.ceil((85 - overallScore) / 10) * 2; // weeks
      const dailyTime = overallScore < 40 ? 45 : overallScore < 70 ? 30 : 20; // minutes
      
      return {
        estimatedTime: `${timeToImprove} weeks`,
        dailyCommitment: `${dailyTime} min/day`,
        targetScore: Math.min(overallScore + 25, 95),
        phase: overallScore < 40 ? 'Foundation Building' : overallScore < 70 ? 'Skill Enhancement' : 'Mastery'
      };
    };

    const learningPath = generateLearningPath();
    
    // AI Personalized Study Plan
    aiRecs.push({
      type: 'learning-path',
      title: `🎯 Your ${learningPath.phase} Plan`,
      description: `AI predicts ${learningPath.estimatedTime} to reach ${learningPath.targetScore}% with ${learningPath.dailyCommitment} daily practice`,
      icon: Target,
      priority: 'high',
      actionable: true,
      metrics: learningPath
    });

    // Smart Weakness Analysis - NOW SHOWS ALL CRITICAL WEAKNESSES
    const criticalThreshold = 50;
    const criticalWeaknesses = weaknesses.filter(w => w.score < criticalThreshold);
    
    const aiInsight = {
      vocabulary: 'Your vocabulary gap is limiting comprehension across all skills',
      speaking: 'Pronunciation and fluency need immediate attention for confidence',
      reading: 'Reading speed and comprehension strategies require focused practice',
      listening: 'Audio processing and accent recognition need development',
      grammar: 'Grammar foundation is affecting overall communication clarity',
      writing: 'Writing structure and coherence need systematic improvement',
      tenses: 'Tense usage errors are affecting your communication accuracy'
    };
    
    // Add Critical Focus card for EACH weakness below threshold
    if (criticalWeaknesses.length > 0) {
      criticalWeaknesses.sort((a, b) => a.score - b.score);
      
      criticalWeaknesses.forEach((weakness, index) => {
        const urgencyLevel = weakness.score < 25 ? 'CRITICAL' : weakness.score < 40 ? 'URGENT' : 'FOCUS';
        const improvementWeeks = weakness.score < 25 ? 4 : weakness.score < 40 ? 3 : 2;
        
        aiRecs.push({
          type: 'critical-focus',
          title: `🚨 ${urgencyLevel}: ${weakness.test.charAt(0).toUpperCase() + weakness.test.slice(1)} (${weakness.score}%)`,
          description: aiInsight[weakness.test] || 'This area needs immediate attention',
          icon: AlertCircle,
          priority: weakness.score < 25 ? 'critical' : 'high',
          score: weakness.score,
          improvement: `+${Math.ceil((65 - weakness.score) / 4)} points possible in ${improvementWeeks} weeks`,
          order: index
        });
      });
    }

    // Adaptive Resource Recommendations
    const getSmartResources = () => {
      const resources = [];
      
      if (testScores.vocabulary < 40) {
        resources.push({
          type: 'vocabulary-builder',
          title: '📚 AI Vocabulary Accelerator',
          description: 'Learn 50 high-impact words weekly with spaced repetition',
          icon: BookOpen,
          duration: '15 min/day',
          impact: 'High'
        });
      }
      
      if (testScores.speaking < 50) {
        resources.push({
          type: 'speaking-practice',
          title: '🎤 AI Speaking Coach',
          description: 'Daily pronunciation drills with real-time feedback',
          icon: TrendingUp,
          duration: '20 min/day',
          impact: 'Very High'
        });
      }
      
      if (testScores.reading < 60) {
        resources.push({
          type: 'reading-comprehension',
          title: '📖 Smart Reading Program',
          description: 'Adaptive texts that match your level and interests',
          icon: BookOpen,
          duration: '25 min/day',
          impact: 'High'
        });
      }
      
      return resources;
    };

    aiRecs.push(...getSmartResources());

    // Gamified Goals
    const weeklyGoals = {
      'Week 1': 'Master 35 new vocabulary words',
      'Week 2': 'Complete 5 speaking exercises with 80%+ accuracy',
      'Week 3': 'Read 3 articles and summarize key points',
      'Week 4': 'Take practice test and improve by 10 points'
    };

    aiRecs.push({
      type: 'weekly-challenge',
      title: '🏆 4-Week Challenge',
      description: 'Structured goals with progress tracking and rewards',
      icon: Trophy,
      goals: weeklyGoals,
      reward: 'Unlock Advanced Learning Modules'
    });

    return aiRecs;
  };

  const getLevelColor = (level) => {
    if (level === 'Advanced') return '#8B5CF6';
    if (level === 'Intermediate') return '#F59E0B';
    return '#10B981';
  };

  const getLevelGradient = (level) => {
    if (level === 'Advanced') return 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)';
    if (level === 'Intermediate') return 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)';
    return 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10B981';
    if (score >= 60) return '#F59E0B';
    return '#EF4444';
  };

  const capitalizeTest = (test) => {
    return test.charAt(0).toUpperCase() + test.slice(1);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('token');
    localStorage.removeItem('refresh_token');
    router.push('/login');
  };

  // Check if user has weaknesses (needs learning path)
  const hasWeaknesses = () => {
    if (!results) return false;
    return results.weaknesses && results.weaknesses.length > 0;
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{
            width: '80px',
            height: '80px',
            border: '4px solid rgba(255,255,255,0.3)',
            borderTopColor: 'white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 24px'
          }}></div>
          <p style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Analyzing your results...</p>
          <p style={{ fontSize: '16px', opacity: 0.9 }}>Please wait while we calculate your proficiency level</p>
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!results) {
    return null;
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '0'
    }}>
      {/* Navbar */}
      <nav style={{
        background: 'rgba(102, 126, 234, 0.95)',
        backdropFilter: 'blur(10px)',
        padding: '16px 24px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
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
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => router.push('/dashboard')}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
            }}>
              <BookOpen style={{ width: '28px', height: '28px', color: 'white' }} />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>Learnify Pro</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.9)' }}>Master English, Master Life</div>
            </div>
          </div>

          {/* User Info & Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              backdropFilter: 'blur(10px)',
              padding: '8px 20px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{
                width: '36px',
                height: '36px',
                background: 'linear-gradient(135deg, #06B6D4 0%, #3B82F6 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '14px'
              }}>
                {getUserInitials()}
              </div>
              <span style={{ color: 'white', fontWeight: '600', fontSize: '14px' }}>
                {getUserDisplayName()}
              </span>
            </div>

            {/* Learning Path Button in Navbar */}
            {hasWeaknesses() && (
              <button
                onClick={() => router.push('/pre-assessment/learning-path')}
                style={{
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '12px',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
                  transition: 'all 0.3s',
                  fontSize: '14px'
                }}
              >
                <GraduationCap style={{ width: '18px', height: '18px' }} />
                Learning Path
              </button>
            )}

            <button
              onClick={() => router.push('/dashboard')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                backdropFilter: 'blur(10px)',
                border: '2px solid rgba(255,255,255,0.3)',
                padding: '10px 20px',
                borderRadius: '12px',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                fontSize: '14px'
              }}
            >
              <Home style={{ width: '18px', height: '18px' }} />
              Home
            </button>

            <button
              onClick={handleLogout}
              style={{
                background: 'linear-gradient(135deg, #ec4899 0%, #ef4444 100%)',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '12px',
                color: 'white',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
                transition: 'all 0.3s',
                fontSize: '14px'
              }}
            >
              <LogOut style={{ width: '18px', height: '18px' }} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ padding: '48px 24px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          {/* Welcome Banner */}
          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '48px',
            marginBottom: '40px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎉</div>
            <h1 style={{
              fontSize: '48px',
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '16px'
            }}>
              Assessment Complete!
            </h1>
            <p style={{ fontSize: '20px', color: '#6B7280', marginBottom: '24px' }}>
              Ready to see your results? Let's check your progress! 🚀
            </p>
            
            {/* Quick Action - Start Learning Path */}
            {hasWeaknesses() && (
              <button
                onClick={() => router.push('/practice/learning-path')}
                style={{
                  padding: '16px 32px',
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '16px',
                  fontWeight: 'bold',
                  fontSize: '18px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '12px',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
                }}
              >
                <GraduationCap size={24} />
                Start Your Personalized Learning Path
                <ArrowRight size={20} />
              </button>
            )}
          </div>

          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
            marginBottom: '40px'
          }}>
            {/* Overall Score Card */}
            <div style={{
              background: getLevelGradient(results.level),
              borderRadius: '24px',
              padding: '32px',
              color: 'white',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              textAlign: 'center'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                background: 'rgba(255,255,255,0.2)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <Trophy style={{ width: '32px', height: '32px' }} />
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '8px' }}>Overall Score</div>
              <div style={{ fontSize: '56px', fontWeight: 'bold' }}>{results.overallScore}%</div>
            </div>

            {/* Level Card */}
            <div style={{
              background: 'white',
              borderRadius: '24px',
              padding: '32px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              textAlign: 'center',
              border: `3px solid ${getLevelColor(results.level)}`
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                background: `${getLevelColor(results.level)}20`,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <Award style={{ width: '32px', height: '32px', color: getLevelColor(results.level) }} />
              </div>
              <div style={{ fontSize: '14px', color: '#6B7280', marginBottom: '8px' }}>Proficiency Level</div>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: getLevelColor(results.level) }}>
                {results.level}
              </div>
              <div style={{ fontSize: '16px', color: '#9CA3AF', marginTop: '8px' }}>
                CEFR: {results.cefrLevel}
              </div>
            </div>

            {/* Tests Completed Card */}
            <div style={{
              background: 'white',
              borderRadius: '24px',
              padding: '32px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
              textAlign: 'center'
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                background: '#3B82F620',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px'
              }}>
                <CheckCircle2 style={{ width: '32px', height: '32px', color: '#3B82F6' }} />
              </div>
              <div style={{ fontSize: '14px', color: '#6B7280', marginBottom: '8px' }}>Tests Completed</div>
              <div style={{ fontSize: '56px', fontWeight: 'bold', color: '#1F2937' }}>
                {results.completedTests}/{results.totalTests}
              </div>
            </div>
          </div>

          {/* Level Description */}
          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '40px',
            marginBottom: '32px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1F2937', marginBottom: '16px' }}>
              {results.level} Level - What This Means
            </h2>
            <p style={{ fontSize: '18px', color: '#6B7280', lineHeight: '1.8' }}>
              {results.level === 'Basic' && 
                'You have a foundational understanding of English. You can handle basic conversations, understand simple texts, and express everyday needs. Focus on building your vocabulary and practicing core grammar structures to advance to the next level.'
              }
              {results.level === 'Intermediate' && 
                'You have a solid grasp of English! You can communicate effectively in most situations, understand complex texts with some effort, and express opinions clearly. Continue practicing to master advanced grammar and expand your vocabulary for professional contexts.'
              }
              {results.level === 'Advanced' && 
                'Excellent work! You have near-native proficiency in English. You can understand and produce complex texts, communicate fluently and spontaneously, and use language flexibly for social, academic, and professional purposes. Keep practicing to maintain and refine your skills.'
              }
            </p>
          </div>

          {/* Test Scores Grid */}
          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '40px',
            marginBottom: '32px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <BarChart3 style={{ width: '32px', height: '32px', color: '#3B82F6' }} />
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1F2937' }}>Individual Test Scores</h2>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '16px'
            }}>
              {Object.entries(results.testScores).map(([test, score]) => (
                <div key={test} style={{
                  background: 'linear-gradient(135deg, #F3F4F6 0%, #E5E7EB 100%)',
                  borderRadius: '16px',
                  padding: '20px',
                  border: '2px solid #E5E7EB',
                  transition: 'all 0.3s',
                  minWidth: '0',
                  overflow: 'hidden'
                }}>
                  <div style={{ 
                    fontSize: '14px', 
                    color: '#6B7280', 
                    marginBottom: '8px', 
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {capitalizeTest(test)}
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    <div style={{ 
                      fontSize: '36px', 
                      fontWeight: 'bold', 
                      color: getScoreColor(score),
                      lineHeight: '1'
                    }}>
                      {Math.round(score)}%
                    </div>
                    <div style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: score >= 80 ? '#D1FAE5' : score >= 60 ? '#FEF3C7' : '#FEE2E2',
                      color: score >= 80 ? '#065F46' : score >= 60 ? '#92400E' : '#991B1B',
                      fontSize: '11px',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      width: 'fit-content'
                    }}>
                      {score >= 80 ? 'Great!' : score >= 60 ? 'Good' : score > 0 ? 'Focus' : 'N/A'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Strengths and Weaknesses */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '32px',
            marginBottom: '32px'
          }}>
            {/* Strengths */}
            {results.strengths.length > 0 && (
              <div style={{
                background: 'white',
                borderRadius: '24px',
                padding: '40px',
                boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                border: '3px solid #D1FAE5'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <CheckCircle2 style={{ width: '28px', height: '28px', color: '#10B981' }} />
                  <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1F2937' }}>Your Strengths</h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {results.strengths.map(({ test, score }) => (
                    <div key={test} style={{
                      background: '#D1FAE5',
                      padding: '20px',
                      borderRadius: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ fontSize: '18px', fontWeight: '600', color: '#065F46' }}>
                        {capitalizeTest(test)}
                      </span>
                      <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#059669' }}>
                        {score}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Weaknesses */}
            {results.weaknesses.length > 0 && (
              <div style={{
                background: 'white',
                borderRadius: '24px',
                padding: '40px',
                boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                border: '3px solid #FED7AA'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                  <AlertCircle style={{ width: '28px', height: '28px', color: '#F59E0B' }} />
                  <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1F2937' }}>Areas to Improve</h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {results.weaknesses.map(({ test, score }) => (
                    <div key={test} style={{
                      background: '#FED7AA',
                      padding: '20px',
                      borderRadius: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ fontSize: '18px', fontWeight: '600', color: '#92400E' }}>
                        {capitalizeTest(test)}
                      </span>
                      <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#D97706' }}>
                        {score}%
                      </span>
                    </div>
                  ))}
                </div>
                
                {/* Start Learning Path Button */}
                <button
                  onClick={() => router.push('/practice/learning-path')}
                  style={{
                    marginTop: '20px',
                    width: '100%',
                    padding: '16px',
                    background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '16px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                >
                  <GraduationCap size={20} />
                  Start Improvement Plan
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>

          {/* AI-Powered Recommendations */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '24px',
            padding: '48px',
            marginBottom: '32px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            color: 'white'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px' }}>
              <div style={{
                width: '48px',
                height: '48px',
                background: 'rgba(255,255,255,0.2)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                🤖
              </div>
              <div>
                <h2 style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '4px' }}>AI Learning Assistant</h2>
                <p style={{ fontSize: '16px', opacity: 0.9, margin: 0 }}>Personalized roadmap based on your performance</p>
              </div>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {results.recommendations.map((rec, index) => {
                const Icon = rec.icon;
                const isLearningPath = rec.type === 'learning-path';
                const isCriticalFocus = rec.type === 'critical-focus';
                const isCritical = rec.priority === 'critical';
                const isHighPriority = rec.priority === 'high';
                const isChallenge = rec.type === 'weekly-challenge';
                
                // Determine badge text and color based on score
                const getBadgeInfo = () => {
                  if (!isCriticalFocus) return null;
                  if (rec.score < 25) return { text: 'CRITICAL', color: '#DC2626', bg: '#FEE2E2' };
                  if (rec.score < 40) return { text: 'URGENT', color: '#EA580C', bg: '#FFEDD5' };
                  return { text: 'FOCUS', color: '#D97706', bg: '#FEF3C7' };
                };
                const badgeInfo = getBadgeInfo();
                
                return (
                  <div key={index} style={{
                    background: isCritical ? 'rgba(239, 68, 68, 0.2)' : isHighPriority ? 'rgba(234, 88, 12, 0.15)' : 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '20px',
                    padding: isLearningPath ? '40px' : '32px',
                    border: isCritical ? '2px solid rgba(239, 68, 68, 0.5)' : isHighPriority ? '2px solid rgba(234, 88, 12, 0.4)' : '2px solid rgba(255,255,255,0.2)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    {badgeInfo && (
                      <div style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: badgeInfo.color,
                        color: 'white',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {badgeInfo.text}
                      </div>
                    )}
                    
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
                      <div style={{
                        width: isLearningPath ? '64px' : '56px',
                        height: isLearningPath ? '64px' : '56px',
                        background: isCritical ? 'rgba(239, 68, 68, 0.3)' : isHighPriority ? 'rgba(234, 88, 12, 0.25)' : 'rgba(255,255,255,0.2)',
                        borderRadius: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}>
                        {Icon ? (
                          <Icon style={{ width: isLearningPath ? '32px' : '28px', height: isLearningPath ? '32px' : '28px' }} />
                        ) : (
                          <AlertCircle style={{ width: isLearningPath ? '32px' : '28px', height: isLearningPath ? '32px' : '28px' }} />
                        )}
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <h3 style={{ 
                          fontSize: isLearningPath ? '24px' : '20px', 
                          fontWeight: 'bold', 
                          marginBottom: '12px',
                          lineHeight: '1.2'
                        }}>
                          {rec.title}
                        </h3>
                        
                        <p style={{ 
                          fontSize: '16px', 
                          opacity: 0.95, 
                          lineHeight: '1.6',
                          marginBottom: isLearningPath ? '20px' : '0'
                        }}>
                          {rec.description}
                        </p>
                        
                        {/* Learning Path Metrics */}
                        {rec.metrics && (
                          <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                            gap: '16px',
                            marginTop: '20px'
                          }}>
                            <div style={{
                              background: 'rgba(255,255,255,0.1)',
                              padding: '12px 16px',
                              borderRadius: '12px',
                              textAlign: 'center'
                            }}>
                              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{rec.metrics.estimatedTime}</div>
                              <div style={{ fontSize: '12px', opacity: 0.8 }}>To Target</div>
                            </div>
                            <div style={{
                              background: 'rgba(255,255,255,0.1)',
                              padding: '12px 16px',
                              borderRadius: '12px',
                              textAlign: 'center'
                            }}>
                              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{rec.metrics.dailyCommitment}</div>
                              <div style={{ fontSize: '12px', opacity: 0.8 }}>Daily</div>
                            </div>
                            <div style={{
                              background: 'rgba(255,255,255,0.1)',
                              padding: '12px 16px',
                              borderRadius: '12px',
                              textAlign: 'center'
                            }}>
                              <div style={{ fontSize: '20px', fontWeight: 'bold' }}>{rec.metrics.targetScore}%</div>
                              <div style={{ fontSize: '12px', opacity: 0.8 }}>Target Score</div>
                            </div>
                          </div>
                        )}
                        
                        {/* Weekly Goals */}
                        {rec.goals && (
                          <div style={{ marginTop: '20px' }}>
                            <h4 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>Weekly Milestones:</h4>
                            <div style={{ display: 'grid', gap: '8px' }}>
                              {Object.entries(rec.goals).map(([week, goal]) => (
                                <div key={week} style={{
                                  background: 'rgba(255,255,255,0.1)',
                                  padding: '8px 12px',
                                  borderRadius: '8px',
                                  fontSize: '14px',
                                  display: 'flex',
                                  justifyContent: 'space-between'
                                }}>
                                  <span style={{ fontWeight: 'bold' }}>{week}:</span>
                                  <span>{goal}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {/* Action Buttons - NOW WORKING */}
                        {rec.actionable && (
                          <button 
                            onClick={() => router.push('/practice/learning-path')}
                            style={{
                              marginTop: '20px',
                              padding: '12px 24px',
                              background: 'white',
                              color: '#667eea',
                              border: 'none',
                              borderRadius: '12px',
                              fontWeight: 'bold',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                            🚀 Start Learning Path
                            <ArrowRight size={16} />
                          </button>
                        )}
                        
                        {/* Improvement Indicator */}
                        {rec.improvement && (
                          <div style={{
                            marginTop: '12px',
                            padding: '8px 16px',
                            background: 'rgba(16, 185, 129, 0.2)',
                            borderRadius: '20px',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            display: 'inline-block'
                          }}>
                            📈 {rec.improvement}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* AI Insights Footer */}
            <div style={{
              marginTop: '32px',
              padding: '24px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '16px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>🧠 AI Insight</div>
              <p style={{ fontSize: '14px', opacity: 0.9, margin: 0 }}>
                Your learning pattern suggests focusing on {results.weaknesses[0]?.test || 'fundamentals'} first will create the biggest impact across all skills. 
                Consistency beats intensity - small daily progress compounds over time!
              </p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '20px',
            justifyContent: 'center'
          }}>
            {hasWeaknesses() && (
              <button
                onClick={() => router.push('/practice/learning-path')}
                style={{
                  padding: '20px 48px',
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  color: 'white',
                  borderRadius: '16px',
                  fontWeight: 'bold',
                  fontSize: '20px',
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 10px 15px -3px rgba(16, 185, 129, 0.3)',
                  transition: 'all 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <GraduationCap style={{ width: '24px', height: '24px' }} />
                Start Learning Path
              </button>
            )}

            <button
              onClick={() => router.push('/dashboard')}
              style={{
                padding: '20px 48px',
                background: 'white',
                color: '#667eea',
                borderRadius: '16px',
                fontWeight: 'bold',
                fontSize: '20px',
                border: '3px solid #667eea',
                cursor: 'pointer',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                transition: 'all 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <Home style={{ width: '24px', height: '24px' }} />
              Go to Dashboard
            </button>

            <button
              onClick={() => router.push('/pre-assessment')}
              style={{
                padding: '20px 48px',
                background: 'white',
                color: '#1F2937',
                borderRadius: '16px',
                fontWeight: 'bold',
                fontSize: '20px',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                transition: 'all 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <Target style={{ width: '24px', height: '24px' }} />
              Review Tests
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}