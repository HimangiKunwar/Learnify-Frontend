// frontend/src/app/tests/writing/page.js
// Updated Writing Test Page with Database Integration
// UPDATED: Difficulty selection removed - random difficulty per prompt
// Supports IELTS, TOEFL, PTE exam-style prompts
// Enhanced with Score-Based Grammar & Vocabulary Error Highlighting
// FIXED: Back button, results display, and added history feature

'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, Clock, FileText, CheckCircle, AlertCircle, 
  Star, XCircle, Moon, Sun, Download, Home, RefreshCw,
  Filter, BookOpen, Award, Target, TrendingUp, AlertTriangle,
  Type, BookMarked, Eye, EyeOff, History, ChevronDown, ChevronUp
} from 'lucide-react';
import api, { preAssessmentAPI } from '@/services/api';

// Exam type configurations
const EXAM_CONFIGS = {
  ielts: {
    name: 'IELTS',
    icon: '🇬🇧',
    color: '#DC2626',
    description: 'International English Language Testing System',
    scoreType: 'Band Score (0-9)'
  },
  toefl: {
    name: 'TOEFL',
    icon: '🇺🇸',
    color: '#2563EB',
    description: 'Test of English as a Foreign Language',
    scoreType: 'Score (0-30)'
  },
  pte: {
    name: 'PTE',
    icon: '🌐',
    color: '#7C3AED',
    description: 'Pearson Test of English',
    scoreType: 'Score (10-90)'
  }
};

// Helper: get random difficulty
const getRandomDifficulty = () => {
  const levels = ['easy', 'medium', 'hard'];
  return levels[Math.floor(Math.random() * levels.length)];
};

// Error type configurations for highlighting
const ERROR_TYPES = {
  grammar: {
    label: 'Grammar Errors',
    color: '#EF4444',
    bgColor: '#FEE2E2',
    borderColor: '#FECACA',
    icon: Type,
    description: 'Grammatical issues in your writing'
  },
  vocabulary: {
    label: 'Vocabulary Suggestions',
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    borderColor: '#FDE68A',
    icon: BookMarked,
    description: 'Words that could be improved'
  },
  coherence: {
    label: 'Coherence Issues',
    color: '#8B5CF6',
    bgColor: '#EDE9FE',
    borderColor: '#DDD6FE',
    icon: AlertTriangle,
    description: 'Flow and organization suggestions'
  },
  task_response: {
    label: 'Task Response',
    color: '#3B82F6',
    bgColor: '#DBEAFE',
    borderColor: '#BFDBFE',
    icon: Target,
    description: 'How well you addressed the prompt'
  }
};

// Component to render text with highlighted errors
const HighlightedText = ({ text, errors, activeErrorTypes, darkMode, onErrorClick }) => {
  const textColor = darkMode ? '#eee' : '#1F2937';
  
  if (!errors || errors.length === 0 || activeErrorTypes.length === 0) {
    return (
      <div style={{
        fontSize: '15px',
        lineHeight: '1.8',
        color: textColor,
        whiteSpace: 'pre-wrap',
        fontFamily: 'Georgia, serif'
      }}>
        {text}
      </div>
    );
  }

  const activeErrors = errors.filter(err => activeErrorTypes.includes(err.type));
  const sortedErrors = [...activeErrors].sort((a, b) => a.start - b.start);
  
  const segments = [];
  let lastIndex = 0;
  
  sortedErrors.forEach((error, idx) => {
    if (error.start < lastIndex) return;
    
    if (error.start > lastIndex) {
      segments.push({
        type: 'text',
        content: text.slice(lastIndex, error.start)
      });
    }
    
    segments.push({
      type: 'error',
      content: text.slice(error.start, error.end),
      error: error,
      index: idx
    });
    
    lastIndex = error.end;
  });
  
  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      content: text.slice(lastIndex)
    });
  }

  return (
    <div style={{
      fontSize: '15px',
      lineHeight: '1.8',
      color: textColor,
      whiteSpace: 'pre-wrap',
      fontFamily: 'Georgia, serif'
    }}>
      {segments.map((segment, idx) => {
        if (segment.type === 'text') {
          return <span key={idx}>{segment.content}</span>;
        }
        
        const errorConfig = ERROR_TYPES[segment.error.type] || ERROR_TYPES.grammar;
        
        return (
          <span
            key={idx}
            onClick={() => onErrorClick && onErrorClick(segment.error)}
            style={{
              backgroundColor: errorConfig.bgColor,
              borderBottom: `2px wavy ${errorConfig.color}`,
              padding: '2px 4px',
              borderRadius: '4px',
              cursor: 'pointer',
              position: 'relative',
              transition: 'all 0.2s'
            }}
            title={`${segment.error.message}\n\nSuggestion: ${segment.error.suggestion || 'No suggestion available'}`}
          >
            {segment.content}
          </span>
        );
      })}
    </div>
  );
};

// Error Detail Card Component
const ErrorDetailCard = ({ error, darkMode, onClose }) => {
  if (!error) return null;
  
  const errorConfig = ERROR_TYPES[error.type] || ERROR_TYPES.grammar;
  const cardBg = darkMode ? '#1E293B' : 'white';
  const textColor = darkMode ? '#eee' : '#1F2937';
  
  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '350px',
      background: cardBg,
      borderRadius: '16px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
      border: `3px solid ${errorConfig.color}`,
      zIndex: 1000,
      overflow: 'hidden'
    }}>
      <div style={{
        background: errorConfig.bgColor,
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <errorConfig.icon size={20} style={{ color: errorConfig.color }} />
          <span style={{ fontWeight: 'bold', color: errorConfig.color }}>
            {errorConfig.label}
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px'
          }}
        >
          <XCircle size={20} style={{ color: errorConfig.color }} />
        </button>
      </div>
      
      <div style={{ padding: '20px' }}>
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>
            Original Text
          </div>
          <div style={{
            padding: '10px 14px',
            background: errorConfig.bgColor,
            borderRadius: '8px',
            fontFamily: 'Georgia, serif',
            color: textColor,
            textDecoration: 'line-through',
            textDecorationColor: errorConfig.color
          }}>
            "{error.original}"
          </div>
        </div>
        
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>
            Issue
          </div>
          <div style={{
            fontSize: '14px',
            color: textColor,
            lineHeight: '1.5'
          }}>
            {error.message}
          </div>
        </div>
        
        {error.suggestion && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>
              Suggestion
            </div>
            <div style={{
              padding: '10px 14px',
              background: '#D1FAE5',
              borderRadius: '8px',
              fontFamily: 'Georgia, serif',
              color: '#065F46',
              fontWeight: '500'
            }}>
              "{error.suggestion}"
            </div>
          </div>
        )}
        
        {error.explanation && (
          <div style={{
            padding: '12px',
            background: darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC',
            borderRadius: '8px',
            fontSize: '13px',
            color: '#6B7280',
            lineHeight: '1.5'
          }}>
            💡 {error.explanation}
          </div>
        )}
      </div>
    </div>
  );
};

// Error Summary Component
const ErrorSummary = ({ errors, activeErrorTypes, setActiveErrorTypes, darkMode, scores }) => {
  const textColor = darkMode ? '#eee' : '#1F2937';
  
  const errorCounts = useMemo(() => {
    if (!errors) return {};
    return errors.reduce((acc, err) => {
      acc[err.type] = (acc[err.type] || 0) + 1;
      return acc;
    }, {});
  }, [errors]);
  
  const toggleErrorType = (type) => {
    if (activeErrorTypes.includes(type)) {
      setActiveErrorTypes(activeErrorTypes.filter(t => t !== type));
    } else {
      setActiveErrorTypes([...activeErrorTypes, type]);
    }
  };

  const getScoreForType = (type) => {
    if (!scores) return null;
    switch(type) {
      case 'grammar': return scores.grammar_score;
      case 'vocabulary': return scores.vocabulary_score;
      case 'coherence': return scores.coherence_score;
      case 'task_response': return scores.relevance_score;
      default: return null;
    }
  };

  return (
    <div style={{
      display: 'flex',
      gap: '12px',
      flexWrap: 'wrap',
      marginBottom: '20px'
    }}>
      {Object.entries(ERROR_TYPES).map(([type, config]) => {
        const count = errorCounts[type] || 0;
        const isActive = activeErrorTypes.includes(type);
        const IconComponent = config.icon;
        const score = getScoreForType(type);
        
        return (
          <button
            key={type}
            onClick={() => toggleErrorType(type)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              borderRadius: '12px',
              border: `2px solid ${isActive ? config.color : (darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB')}`,
              background: isActive ? config.bgColor : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'),
              cursor: 'pointer',
              transition: 'all 0.2s',
              opacity: count === 0 ? 0.5 : 1
            }}
            disabled={count === 0}
          >
            <IconComponent size={18} style={{ color: isActive ? config.color : '#6B7280' }} />
            <span style={{
              fontWeight: '600',
              color: isActive ? config.color : textColor,
              fontSize: '14px'
            }}>
              {config.label}
            </span>
            {score !== null && (
              <span style={{
                padding: '2px 6px',
                borderRadius: '4px',
                background: score >= 80 ? '#D1FAE5' : score >= 60 ? '#FEF3C7' : '#FEE2E2',
                color: score >= 80 ? '#065F46' : score >= 60 ? '#92400E' : '#DC2626',
                fontSize: '11px',
                fontWeight: 'bold'
              }}>
                {score}%
              </span>
            )}
            <span style={{
              padding: '2px 8px',
              borderRadius: '6px',
              background: isActive ? config.color : '#E5E7EB',
              color: isActive ? 'white' : '#6B7280',
              fontSize: '12px',
              fontWeight: 'bold'
            }}>
              {count} {count === 1 ? 'issue' : 'issues'}
            </span>
            {isActive ? <Eye size={16} style={{ color: config.color }} /> : <EyeOff size={16} style={{ color: '#9CA3AF' }} />}
          </button>
        );
      })}
    </div>
  );
};

// Errors List Component
const ErrorsList = ({ errors, activeErrorTypes, darkMode, onErrorClick }) => {
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';
  
  const filteredErrors = useMemo(() => {
    if (!errors) return [];
    return errors.filter(err => activeErrorTypes.includes(err.type));
  }, [errors, activeErrorTypes]);
  
  if (filteredErrors.length === 0) {
    return (
      <div style={{
        padding: '32px',
        textAlign: 'center',
        color: mutedText
      }}>
        <CheckCircle size={48} style={{ marginBottom: '16px', color: '#10B981' }} />
        <div style={{ fontSize: '16px', fontWeight: '600' }}>
          {errors && errors.length > 0 
            ? 'No errors of selected types to display'
            : 'Great job! No significant errors detected in your writing.'
          }
        </div>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxHeight: '400px',
      overflow: 'auto'
    }}>
      {filteredErrors.map((error, idx) => {
        const config = ERROR_TYPES[error.type] || ERROR_TYPES.grammar;
        const IconComponent = config.icon;
        
        return (
          <div
            key={idx}
            onClick={() => onErrorClick(error)}
            style={{
              padding: '16px',
              background: darkMode ? 'rgba(255,255,255,0.03)' : config.bgColor,
              borderRadius: '12px',
              border: `2px solid ${config.borderColor}`,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}>
              <div style={{
                padding: '8px',
                background: config.color,
                borderRadius: '8px',
                flexShrink: 0
              }}>
                <IconComponent size={16} style={{ color: 'white' }} />
              </div>
              
              <div style={{ flex: 1 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '8px',
                  flexWrap: 'wrap'
                }}>
                  <span style={{
                    fontFamily: 'Georgia, serif',
                    textDecoration: 'line-through',
                    color: config.color,
                    fontWeight: '500'
                  }}>
                    "{error.original}"
                  </span>
                  {error.suggestion && (
                    <>
                      <span style={{ color: mutedText }}>→</span>
                      <span style={{
                        fontFamily: 'Georgia, serif',
                        color: '#10B981',
                        fontWeight: '500'
                      }}>
                        "{error.suggestion}"
                      </span>
                    </>
                  )}
                </div>
                
                <div style={{
                  fontSize: '13px',
                  color: textColor,
                  lineHeight: '1.4'
                }}>
                  {error.message}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Score-Based Analysis Component
const ScoreBasedAnalysis = ({ scores, darkMode }) => {
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';

  const analysisItems = [
    {
      label: 'Task Response',
      score: scores.relevance_score,
      icon: '🎯',
      color: '#667eea',
      analysis: scores.relevance_score >= 80 
        ? 'Excellent! You addressed all parts of the prompt effectively.'
        : scores.relevance_score >= 60
        ? 'Good attempt, but some aspects of the prompt could be addressed more fully.'
        : 'The response needs to address the prompt more directly.'
    },
    {
      label: 'Grammar & Accuracy',
      score: scores.grammar_score,
      icon: '📖',
      color: '#10b981',
      analysis: scores.grammar_score >= 80
        ? 'Strong grammatical control with few errors.'
        : scores.grammar_score >= 60
        ? 'Generally accurate with some grammatical errors.'
        : 'Multiple grammatical errors affecting clarity.'
    },
    {
      label: 'Vocabulary Range',
      score: scores.vocabulary_score,
      icon: '📚',
      color: '#f59e0b',
      analysis: scores.vocabulary_score >= 80
        ? 'Excellent vocabulary range with precise word choice.'
        : scores.vocabulary_score >= 60
        ? 'Adequate vocabulary but could use more varied choices.'
        : 'Limited vocabulary range. Try using more academic vocabulary.'
    },
    {
      label: 'Coherence & Organization',
      score: scores.coherence_score,
      icon: '🔗',
      color: '#ec4899',
      analysis: scores.coherence_score >= 80
        ? 'Well-organized with clear logical progression.'
        : scores.coherence_score >= 60
        ? 'Generally coherent but could improve transitions.'
        : 'Ideas need better organization.'
    }
  ];

  return (
    <div style={{
      background: darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC',
      borderRadius: '16px',
      padding: '24px',
      marginBottom: '24px'
    }}>
      <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: textColor, marginBottom: '20px' }}>
        📊 Score-Based Analysis
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {analysisItems.map((item, idx) => (
          <div key={idx} style={{
            padding: '16px',
            background: darkMode ? 'rgba(255,255,255,0.03)' : 'white',
            borderRadius: '12px',
            border: `2px solid ${item.score >= 80 ? '#D1FAE5' : item.score >= 60 ? '#FEF3C7' : '#FEE2E2'}`
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '24px' }}>{item.icon}</span>
                <span style={{ fontWeight: '600', color: textColor }}>{item.label}</span>
              </div>
              <div style={{
                padding: '6px 14px',
                borderRadius: '8px',
                background: item.score >= 80 ? '#D1FAE5' : item.score >= 60 ? '#FEF3C7' : '#FEE2E2',
                color: item.score >= 80 ? '#065F46' : item.score >= 60 ? '#92400E' : '#DC2626',
                fontWeight: 'bold',
                fontSize: '18px'
              }}>
                {item.score}%
              </div>
            </div>
            <div style={{ fontSize: '14px', color: mutedText, lineHeight: '1.5' }}>
              {item.analysis}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Test History Component
const TestHistoryPanel = ({ history, darkMode, onViewResult, onClose }) => {
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';
  const cardBg = darkMode ? '#16213e' : 'white';

  if (!history || history.length === 0) {
    return (
      <div style={{
        background: cardBg,
        borderRadius: '20px',
        padding: '40px',
        marginBottom: '32px',
        textAlign: 'center'
      }}>
        <History size={48} style={{ color: mutedText, marginBottom: '16px' }} />
        <h3 style={{ fontSize: '20px', color: textColor, marginBottom: '8px' }}>No Previous Tests</h3>
        <p style={{ color: mutedText }}>Your test history will appear here after you complete tests.</p>
      </div>
    );
  }

  return (
    <div style={{
      background: cardBg,
      borderRadius: '20px',
      padding: '32px',
      marginBottom: '32px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px'
      }}>
        <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: textColor, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <History size={24} />
          Your Test History ({history.length} tests)
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              padding: '8px 16px',
              background: darkMode ? 'rgba(255,255,255,0.1)' : '#F3F4F6',
              border: 'none',
              borderRadius: '8px',
              color: textColor,
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            Hide History
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '400px', overflow: 'auto' }}>
        {history.map((attempt, idx) => (
          <div
            key={attempt.id || idx}
            style={{
              padding: '20px',
              background: darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC',
              borderRadius: '12px',
              border: `2px solid ${attempt.score >= 80 ? '#D1FAE5' : attempt.score >= 60 ? '#FEF3C7' : '#FEE2E2'}`,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => onViewResult(attempt)}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <div style={{ fontWeight: '600', color: textColor, marginBottom: '4px' }}>
                  {attempt.prompt_title || 'Writing Test'}
                </div>
                <div style={{ fontSize: '13px', color: mutedText }}>
                  {new Date(attempt.created_at).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  padding: '8px 16px',
                  borderRadius: '10px',
                  background: attempt.score >= 80 ? '#D1FAE5' : attempt.score >= 60 ? '#FEF3C7' : '#FEE2E2',
                  color: attempt.score >= 80 ? '#065F46' : attempt.score >= 60 ? '#92400E' : '#DC2626',
                  fontWeight: 'bold',
                  fontSize: '18px'
                }}>
                  {attempt.score}%
                </div>
                <div style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: '#667eea',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '14px'
                }}>
                  {attempt.grade}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {attempt.exam_type && (
                <span style={{
                  padding: '4px 10px',
                  background: EXAM_CONFIGS[attempt.exam_type]?.color || '#667eea',
                  color: 'white',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: '600'
                }}>
                  {attempt.exam_type.toUpperCase()}
                </span>
              )}
              <span style={{ fontSize: '13px', color: mutedText }}>
                {attempt.word_count} words
              </span>
              <span style={{ fontSize: '13px', color: mutedText }}>
                {Math.floor(attempt.time_taken / 60)}:{(attempt.time_taken % 60).toString().padStart(2, '0')} min
              </span>
              {attempt.ielts_band && (
                <span style={{ fontSize: '13px', color: '#DC2626', fontWeight: '600' }}>
                  IELTS: {attempt.ielts_band}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function WritingTestPage() {
  const router = useRouter();
  
  // Core state
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState(null);
  const [userText, setUserText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const timerRef = useRef(null);
  
  // Filter state - exam type only (difficulty removed)
  const [selectedExamType, setSelectedExamType] = useState(null);
  const [categories, setCategories] = useState(null);
  
  // UI state
  const [darkMode, setDarkMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [error, setError] = useState(null);
  const [showAnswerReview, setShowAnswerReview] = useState(false);
  
  // History state
  const [testHistory, setTestHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [viewingHistoryResult, setViewingHistoryResult] = useState(null);
  
  // Error highlighting state
  const [activeErrorTypes, setActiveErrorTypes] = useState(['grammar', 'vocabulary', 'coherence', 'task_response']);
  const [selectedError, setSelectedError] = useState(null);
  const [reviewTab, setReviewTab] = useState('highlighted');
  
  // Exit confirmation modal state
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Theme colors
  const bgColor = darkMode ? '#1a1a2e' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#16213e' : 'white';
  const textColor = darkMode ? '#eee' : '#1F2937';
  const mutedText = darkMode ? '#aaa' : '#6B7280';

  // Load preferences
  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved) setDarkMode(JSON.parse(saved));
  }, []);

  // Clock update
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Check auth and load categories
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('access_token') || localStorage.getItem('token');
      if (!token) {
        router.push('/login');
        return;
      }

      try {
        const response = await api.get('/questions/writing/categories/');
        if (response.data.success) {
          setCategories(response.data);
        }
      } catch (err) {
        console.error('Error loading categories:', err);
      }
      
      await loadTestHistory();
      setLoading(false);
    };

    init();
  }, [router]);

  // Load test history
  const loadTestHistory = async () => {
    setLoadingHistory(true);
    try {
      const response = await api.get('/questions/writing/history/');
      if (response.data.success) {
        setTestHistory(response.data.attempts || []);
      }
    } catch (err) {
      console.error('Error loading test history:', err);
    }
    setLoadingHistory(false);
  };

  // View historical result
  const handleViewHistoryResult = async (attempt) => {
    try {
      const response = await api.get(`/questions/writing/attempt/${attempt.id}/`);
      if (response.data.success) {
        setViewingHistoryResult(response.data);
      }
    } catch (err) {
      console.error('Error loading attempt details:', err);
      setViewingHistoryResult({
        attempt: attempt,
        evaluation: {
          overall_score: attempt.score,
          grade: attempt.grade,
          grammar_score: attempt.grammar_score || 0,
          vocabulary_score: attempt.vocabulary_score || 0,
          coherence_score: attempt.coherence_score || 0,
          relevance_score: attempt.relevance_score || 0,
          ielts_band: attempt.ielts_band,
          toefl_score: attempt.toefl_score,
          pte_score: attempt.pte_score,
          detailed_feedback: attempt.feedback || 'No detailed feedback available.',
          strengths: attempt.strengths || [],
          weaknesses: attempt.weaknesses || []
        },
        word_count: attempt.word_count,
        time_taken: attempt.time_taken,
        response_text: attempt.response_text || ''
      });
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  // UPDATED: Load prompt with random difficulty
  const loadPromptFromDB = async (autoStart = false) => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      if (selectedExamType) params.append('exam_type', selectedExamType);
      // UPDATED: Always use random difficulty
      const randomDiff = getRandomDifficulty();
      params.append('difficulty', randomDiff);
      params.append('avoid_recent', '5');
      
      console.log(`📝 Loading writing prompt with random difficulty: ${randomDiff}`);
      
      const response = await api.get(`/questions/writing/prompt/db/?${params}`);
      
      if (response.data.success) {
        const promptData = response.data.prompt;
        setPrompt(promptData);
        setTimeLeft(promptData.time_limit * 60);
        
        if (autoStart) {
          startTest();
        }
      } else {
        setError(response.data.error || 'Failed to load prompt');
      }
    } catch (err) {
      console.error('Error loading prompt:', err);
      setError('Failed to load writing prompt. Please try again.');
    }
    
    setLoading(false);
  };

  // Start test
  const startTest = () => {
    setTestStarted(true);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Handle text change
  const handleTextChange = (e) => {
    const text = e.target.value;
    setUserText(text);
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    setWordCount(words.length);
  };

  // Generate score-based errors
  const generateScoreBasedErrors = (text, evaluation) => {
    const errors = [];
    if (evaluation.grammar_score < 90) errors.push(...analyzeGrammarIssues(text, evaluation.grammar_score));
    if (evaluation.vocabulary_score < 90) errors.push(...analyzeVocabularyIssues(text, evaluation.vocabulary_score));
    if (evaluation.coherence_score < 90) errors.push(...analyzeCoherenceIssues(text, evaluation.coherence_score));
    if (evaluation.relevance_score < 90) errors.push(...analyzeTaskResponseIssues(text, evaluation.relevance_score));
    return errors;
  };

  const analyzeGrammarIssues = (text, score) => {
    const errors = [];
    const maxErrors = Math.ceil((100 - score) / 10);
    const grammarPatterns = [
      { pattern: /\bi\s+(?=[a-z])/gi, message: 'Capitalize "I"', suggestion: 'I ', severity: 'high' },
      { pattern: /\b(dont|wont|cant|didnt)\b/gi, message: 'Missing apostrophe', severity: 'medium' },
      { pattern: /\.\s+[a-z]/g, message: 'Capitalize after period', severity: 'high' },
      { pattern: /\b(alot)\b/gi, message: '"Alot" should be "a lot"', suggestion: 'a lot', severity: 'medium' },
      { pattern: /\b(could of|would of|should of)\b/gi, message: 'Use "could have/would have/should have"', severity: 'high' }
    ];
    let errorCount = 0;
    for (const patternConfig of grammarPatterns) {
      if (errorCount >= maxErrors) break;
      const { pattern, message, suggestion, severity } = patternConfig;
      let match;
      const regex = new RegExp(pattern.source, pattern.flags);
      while ((match = regex.exec(text)) !== null && errorCount < maxErrors) {
        errors.push({ type: 'grammar', start: match.index, end: match.index + match[0].length, original: match[0], message, suggestion: suggestion || null, severity });
        errorCount++;
      }
    }
    return errors;
  };

  const analyzeVocabularyIssues = (text, score) => {
    const errors = [];
    const maxErrors = Math.ceil((100 - score) / 8);
    const vocabularyUpgrades = [
      { word: 'good', suggestions: ['beneficial', 'advantageous', 'favorable'] },
      { word: 'bad', suggestions: ['detrimental', 'adverse', 'unfavorable'] },
      { word: 'big', suggestions: ['significant', 'substantial', 'considerable'] },
      { word: 'very', suggestions: ['extremely', 'considerably', 'remarkably'] },
      { word: 'thing', suggestions: ['aspect', 'factor', 'element'] }
    ];
    let errorCount = 0;
    for (const vocab of vocabularyUpgrades) {
      if (errorCount >= maxErrors) break;
      const regex = new RegExp(`\\b${vocab.word}\\b`, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null && errorCount < maxErrors) {
        errors.push({ type: 'vocabulary', start: match.index, end: match.index + match[0].length, original: match[0], message: `Consider using more academic vocabulary instead of "${vocab.word}"`, suggestion: vocab.suggestions[0], explanation: `Alternatives: ${vocab.suggestions.join(', ')}`, severity: 'low' });
        errorCount++;
      }
    }
    return errors;
  };

  const analyzeCoherenceIssues = (text, score) => {
    const errors = [];
    const paragraphs = text.split(/\n\n+/);
    if (score < 70 && paragraphs.length === 1 && wordCount > 150) {
      errors.push({ type: 'coherence', start: 0, end: 50, original: text.slice(0, 50) + '...', message: 'Consider organizing your essay into clear paragraphs', suggestion: null, severity: 'high' });
    }
    return errors;
  };

  const analyzeTaskResponseIssues = (text, score) => {
    const errors = [];
    if (score < 70) {
      errors.push({ type: 'task_response', start: 0, end: Math.min(text.length, 100), original: text.slice(0, Math.min(text.length, 100)) + '...', message: 'Your response may not fully address all parts of the prompt', suggestion: null, severity: 'high' });
    }
    return errors;
  };

  // Submit test
  const handleSubmit = async () => {
    if (submitting) return;
    if (wordCount < 50) { alert('Please write at least 50 words before submitting.'); return; }

    setSubmitting(true);
    clearInterval(timerRef.current);

    try {
      const timeTaken = prompt.time_limit * 60 - timeLeft;
      
      const response = await api.post('/questions/writing/submit/db/', {
        prompt_id: prompt.id,
        response_text: userText,
        time_taken: timeTaken
      });

      if (response.data.success) {
        const evaluation = response.data.evaluation;
        const scoreBasedErrors = response.data.errors || generateScoreBasedErrors(userText, evaluation);
        
        setResults({
          success: true,
          evaluation: evaluation,
          word_count: response.data.word_count,
          time_taken: response.data.time_taken,
          attempt_id: response.data.attempt_id,
          errors: scoreBasedErrors,
          ai_powered: response.data.ai_powered || false
        });
        
        // Save pre-assessment progress
        try {
          const apiData = {
            skill_type: 'writing',
            score: evaluation.overall_score,
            total_questions: 1,
            correct_answers: evaluation.overall_score >= 60 ? 1 : 0,
            time_spent: timeTaken,
            metrics: {
              difficulty: 'mixed',
              word_count: response.data.word_count,
              exam_type: prompt?.exam_type,
              grammar_score: evaluation.grammar_score,
              vocabulary_score: evaluation.vocabulary_score,
              coherence_score: evaluation.coherence_score,
              relevance_score: evaluation.relevance_score
            },
            detailed_results: [{
              prompt: prompt?.prompt_text,
              response_text: userText.substring(0, 500),
              scores: evaluation
            }],
            feedback: {
              grade: evaluation.grade,
              feedback: evaluation.feedback_detailed
            }
          };
          
          console.log('📤 Saving writing result to API:', apiData);
          const apiResponse = await preAssessmentAPI.saveSkillResult(apiData);
          if (apiResponse.success) console.log('✅ Writing result saved to database!');
          
          // Backup to localStorage
          const token = localStorage.getItem('access_token') || localStorage.getItem('token');
          if (token) {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const userId = payload.user_id || payload.sub || payload.id;
            if (userId) {
              const progressKey = `assessment_progress_${userId}`;
              const scoresKey = `assessment_scores_${userId}`;
              const currentProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
              const currentScores = JSON.parse(localStorage.getItem(scoresKey) || '{}');
              currentProgress.writing = true;
              currentScores.writing = evaluation.overall_score;
              localStorage.setItem(progressKey, JSON.stringify(currentProgress));
              localStorage.setItem(scoresKey, JSON.stringify(currentScores));
              window.dispatchEvent(new Event('storage'));
            }
          }
        } catch (error) {
          console.error('Error saving progress:', error);
        }
        
        await loadTestHistory();
      } else {
        setError(response.data.error || 'Submission failed');
      }
    } catch (err) {
      console.error('Error submitting:', err);
      setError('Failed to submit. Please try again.');
    }

    setSubmitting(false);
  };

  const exportResults = () => {
    if (!results) return;
    const exportData = {
      test: 'Writing',
      difficulty: 'mixed',
      examType: prompt?.exam_type,
      score: results.evaluation.overall_score,
      grade: results.evaluation.grade,
      wordCount: results.word_count,
      timeTaken: results.time_taken,
      evaluation: results.evaluation,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `writing-${prompt?.exam_type}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleErrorClick = (error) => { setSelectedError(error); };

  // Back button handlers
  const resetWritingTest = () => {
    setTestStarted(false);
    setPrompt(null);
    setUserText('');
    setWordCount(0);
    setTimeLeft(0);
    setResults(null);
    setShowAnswerReview(false);
    setSelectedError(null);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleBackClick = () => {
    if (testStarted && !results) setShowExitConfirm(true);
    else if (results) resetWritingTest();
    else router.push('/pre-assessment');
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    if (timerRef.current) clearInterval(timerRef.current);
    resetWritingTest();
  };

  const getBackButtonText = () => {
    if (testStarted && !results) return 'Exit Test';
    if (results) return 'New Test';
    return 'Back to Tests';
  };

  // Exit Confirmation Modal
  const ExitConfirmModal = () => {
    if (!showExitConfirm) return null;
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(5px)' }}>
        <div style={{ background: cardBg, borderRadius: '20px', padding: '40px', maxWidth: '450px', width: '90%', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.4)', border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '15px' }}>Exit Writing Test?</h3>
          <p style={{ fontSize: '16px', color: mutedText, marginBottom: '30px', lineHeight: '1.6' }}>Your essay progress will be lost if you exit now. You have written {wordCount} words so far.</p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button onClick={() => setShowExitConfirm(false)} style={{ padding: '14px 30px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb', color: textColor, border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}>Continue Writing</button>
            <button onClick={confirmExit} style={{ padding: '14px 30px', background: 'linear-gradient(135deg, #ef4444, #dc2626)', color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)' }}>Exit Test</button>
          </div>
        </div>
      </div>
    );
  };

  // Navigation bar
  const NavBar = () => (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: darkMode ? 'rgba(22, 33, 62, 0.95)' : 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderBottom: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)'}`,
      padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <button onClick={handleBackClick} style={{ padding: '8px 16px', background: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '8px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600' }}>
          <ArrowLeft size={16} />{getBackButtonText()}
        </button>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
          ✍️ Writing Test
          {prompt && (
            <span style={{ padding: '4px 12px', background: EXAM_CONFIGS[prompt.exam_type]?.color || '#667eea', borderRadius: '8px', fontSize: '12px' }}>
              {prompt.exam_type?.toUpperCase()}
            </span>
          )}
        </h2>
        <div style={{ padding: '6px 14px', background: 'rgba(255, 255, 255, 0.2)', borderRadius: '8px', fontSize: '14px', color: '#fff', fontWeight: '600' }}>
          {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={toggleDarkMode} style={{ padding: '10px', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer' }}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {results && (
          <button onClick={exportResults} style={{ padding: '10px 16px', background: 'rgba(16, 185, 129, 0.3)', border: 'none', borderRadius: '10px', color: '#34d399', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600' }}>
            <Download size={18} />Export
          </button>
        )}
        <button onClick={() => router.push('/')} style={{ padding: '10px', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer' }}>
          <Home size={20} />
        </button>
      </div>
    </nav>
  );

  // Loading screen
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ textAlign: 'center', background: cardBg, borderRadius: '24px', padding: '64px', boxShadow: '0 25px 50px rgba(0,0,0,0.25)' }}>
          <div style={{ fontSize: '80px', marginBottom: '24px' }}>✍️</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: textColor }}>Loading...</div>
        </div>
      </div>
    );
  }

  // Viewing historical result
  if (viewingHistoryResult) {
    const historyEval = viewingHistoryResult.evaluation;
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '60px', marginBottom: '16px' }}>📜</div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: textColor, marginBottom: '8px' }}>Previous Test Result</h1>
            <p style={{ color: mutedText }}>
              {viewingHistoryResult.attempt?.prompt_title || 'Writing Test'} • 
              {viewingHistoryResult.attempt?.created_at && new Date(viewingHistoryResult.attempt.created_at).toLocaleDateString()}
            </p>
            <div style={{ fontSize: '72px', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginTop: '24px' }}>
              {historyEval.overall_score}%
            </div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: mutedText }}>Grade: {historyEval.grade}</div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
            {[
              { label: 'Task Response', score: historyEval.relevance_score, icon: '🎯', color: '#667eea' },
              { label: 'Grammar', score: historyEval.grammar_score, icon: '📖', color: '#10b981' },
              { label: 'Vocabulary', score: historyEval.vocabulary_score, icon: '📚', color: '#f59e0b' },
              { label: 'Coherence', score: historyEval.coherence_score, icon: '🔗', color: '#ec4899' }
            ].map(item => (
              <div key={item.label} style={{ background: cardBg, borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>{item.icon}</div>
                <div style={{ fontSize: '28px', fontWeight: 'bold', color: item.color }}>{item.score || 0}%</div>
                <div style={{ fontSize: '14px', color: mutedText }}>{item.label}</div>
              </div>
            ))}
          </div>

          {historyEval.detailed_feedback && (
            <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginBottom: '16px' }}>💡 Feedback</h2>
              <div style={{ fontSize: '16px', lineHeight: '1.8', color: textColor, whiteSpace: 'pre-wrap' }}>{historyEval.detailed_feedback}</div>
            </div>
          )}

          {viewingHistoryResult.response_text && (
            <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginBottom: '16px' }}>✍️ Your Response ({viewingHistoryResult.word_count} words)</h2>
              <div style={{ padding: '20px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC', borderRadius: '12px', fontSize: '15px', lineHeight: '1.8', color: textColor, whiteSpace: 'pre-wrap', fontFamily: 'Georgia, serif' }}>
                {viewingHistoryResult.response_text}
              </div>
            </div>
          )}

          <div style={{ textAlign: 'center' }}>
            <button onClick={() => setViewingHistoryResult(null)} style={{ padding: '16px 48px', fontSize: '18px', fontWeight: '600', color: 'white', background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '16px', cursor: 'pointer' }}>
              ← Back to Test Selection
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Results screen
  if (results) {
    const evaluation = results.evaluation;
    const isRelevant = evaluation.is_relevant !== false;

    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          {/* Main Score Card */}
          <div style={{
            background: isRelevant ? cardBg : '#FEE2E2',
            borderRadius: '24px', padding: '48px', marginBottom: '32px', textAlign: 'center',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            border: isRelevant ? 'none' : '4px solid #EF4444'
          }}>
            <div style={{ fontSize: '80px', marginBottom: '24px' }}>
              {isRelevant ? (evaluation.overall_score >= 80 ? '🎉' : evaluation.overall_score >= 70 ? '👍' : '📝') : '❌'}
            </div>
            <h1 style={{ fontSize: '40px', fontWeight: 'bold', marginBottom: '16px', color: isRelevant ? textColor : '#DC2626' }}>
              {isRelevant ? 'Essay Evaluated!' : 'Topic Mismatch'}
            </h1>
            
            {results.ai_powered && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'linear-gradient(135deg, #10B981, #059669)', borderRadius: '20px', marginBottom: '16px', boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)' }}>
                <span style={{ fontSize: '16px' }}>🤖</span>
                <span style={{ color: 'white', fontWeight: '600', fontSize: '14px' }}>AI-Powered Analysis</span>
              </div>
            )}
            
            <div style={{
              fontSize: '96px', fontWeight: 'bold',
              background: isRelevant ? 'linear-gradient(135deg, #667eea, #764ba2)' : 'linear-gradient(135deg, #ef4444, #dc2626)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '16px'
            }}>
              {evaluation.overall_score}%
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: mutedText, marginBottom: '24px' }}>Grade: {evaluation.grade}</div>

            {isRelevant && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', flexWrap: 'wrap', marginTop: '24px' }}>
                {evaluation.ielts_band && (
                  <div style={{ padding: '16px 24px', background: '#FEE2E2', borderRadius: '12px', border: '2px solid #DC2626' }}>
                    <div style={{ fontSize: '14px', color: '#DC2626', fontWeight: '600' }}>IELTS Band</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#DC2626' }}>{evaluation.ielts_band}</div>
                  </div>
                )}
                {evaluation.toefl_score && (
                  <div style={{ padding: '16px 24px', background: '#DBEAFE', borderRadius: '12px', border: '2px solid #2563EB' }}>
                    <div style={{ fontSize: '14px', color: '#2563EB', fontWeight: '600' }}>TOEFL</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2563EB' }}>{evaluation.toefl_score}/30</div>
                  </div>
                )}
                {evaluation.pte_score && (
                  <div style={{ padding: '16px 24px', background: '#EDE9FE', borderRadius: '12px', border: '2px solid #7C3AED' }}>
                    <div style={{ fontSize: '14px', color: '#7C3AED', fontWeight: '600' }}>PTE</div>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#7C3AED' }}>{evaluation.pte_score}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Score Breakdown */}
          {isRelevant && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
              {[
                { label: 'Task Response', score: evaluation.relevance_score, icon: '🎯', color: '#667eea' },
                { label: 'Grammar', score: evaluation.grammar_score, icon: '📖', color: '#10b981' },
                { label: 'Vocabulary', score: evaluation.vocabulary_score, icon: '📚', color: '#f59e0b' },
                { label: 'Coherence', score: evaluation.coherence_score, icon: '🔗', color: '#ec4899' }
              ].map(item => (
                <div key={item.label} style={{ background: cardBg, borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                  <div style={{ fontSize: '36px', marginBottom: '8px' }}>{item.icon}</div>
                  <div style={{ fontSize: '32px', fontWeight: 'bold', color: item.color }}>{item.score}%</div>
                  <div style={{ fontSize: '14px', color: mutedText, fontWeight: '600' }}>{item.label}</div>
                </div>
              ))}
            </div>
          )}

          {/* Detailed Feedback */}
          <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginBottom: '16px' }}>💡 Detailed Feedback</h2>
            <div style={{ fontSize: '16px', lineHeight: '1.8', color: textColor, whiteSpace: 'pre-wrap' }}>{evaluation.detailed_feedback}</div>
          </div>

          {/* Strengths & Weaknesses */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
            {/* Strengths */}
            <div style={{ background: cardBg, borderRadius: '20px', padding: '32px', border: '3px solid #10B981', position: 'relative' }}>
              {results.ai_powered && (
                <div style={{ position: 'absolute', top: '-12px', right: '16px', background: 'linear-gradient(135deg, #10B981, #059669)', padding: '4px 12px', borderRadius: '12px', fontSize: '11px', fontWeight: '600', color: 'white', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  🤖 AI Analysis
                </div>
              )}
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#10B981', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                ✅ Strengths
                {evaluation.strengths && evaluation.strengths.length > 0 && (
                  <span style={{ background: '#D1FAE5', color: '#065F46', padding: '2px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: '600' }}>{evaluation.strengths.length}</span>
                )}
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {evaluation.strengths && evaluation.strengths.length > 0 ? (
                  evaluation.strengths.map((strength, idx) => (
                    <li key={idx} style={{ padding: '14px 16px', background: darkMode ? 'rgba(16, 185, 129, 0.15)' : '#D1FAE5', borderRadius: '10px', marginBottom: '10px', color: darkMode ? '#6EE7B7' : '#065F46', fontWeight: '500', display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', lineHeight: '1.5', border: darkMode ? '1px solid rgba(16, 185, 129, 0.3)' : 'none' }}>
                      <span style={{ fontSize: '16px', flexShrink: 0 }}>{idx === 0 ? '🌟' : idx === 1 ? '💪' : idx === 2 ? '👍' : '✨'}</span>
                      <span>{strength}</span>
                    </li>
                  ))
                ) : (
                  <li style={{ padding: '20px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#F3F4F6', borderRadius: '10px', color: mutedText, textAlign: 'center', fontSize: '14px' }}>Keep practicing to discover your writing strengths! 📝</li>
                )}
              </ul>
            </div>

            {/* Weaknesses */}
            <div style={{ background: cardBg, borderRadius: '20px', padding: '32px', border: '3px solid #F59E0B', position: 'relative' }}>
              {results.ai_powered && (
                <div style={{ position: 'absolute', top: '-12px', right: '16px', background: 'linear-gradient(135deg, #F59E0B, #D97706)', padding: '4px 12px', borderRadius: '12px', fontSize: '11px', fontWeight: '600', color: 'white', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  🤖 AI Detected
                </div>
              )}
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#F59E0B', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🔧 Areas to Improve
                {evaluation.weaknesses && evaluation.weaknesses.length > 0 && (
                  <span style={{ background: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: '10px', fontSize: '12px', fontWeight: '600' }}>{evaluation.weaknesses.length}</span>
                )}
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {evaluation.weaknesses && evaluation.weaknesses.length > 0 ? (
                  evaluation.weaknesses.map((weakness, idx) => (
                    <li key={idx} style={{ padding: '14px 16px', background: darkMode ? 'rgba(245, 158, 11, 0.15)' : '#FEF3C7', borderRadius: '10px', marginBottom: '10px', color: darkMode ? '#FCD34D' : '#92400E', fontWeight: '500', display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', lineHeight: '1.5', border: darkMode ? '1px solid rgba(245, 158, 11, 0.3)' : 'none' }}>
                      <span style={{ fontSize: '16px', flexShrink: 0 }}>
                        {weakness.toLowerCase().includes('grammar') ? '📝' : weakness.toLowerCase().includes('vocabulary') ? '📚' : weakness.toLowerCase().includes('coherence') || weakness.toLowerCase().includes('organization') ? '🔗' : weakness.toLowerCase().includes('word') ? '📊' : idx === 0 ? '⚠️' : '📌'}
                      </span>
                      <span>{weakness}</span>
                    </li>
                  ))
                ) : (
                  <li style={{ padding: '20px', background: darkMode ? 'rgba(16, 185, 129, 0.1)' : '#D1FAE5', borderRadius: '10px', color: '#065F46', textAlign: 'center', fontSize: '14px', fontWeight: '500' }}>🎉 Excellent! No major issues detected!</li>
                )}
              </ul>
              
              {results.errors && results.errors.length > 0 && (
                <div style={{ marginTop: '16px', padding: '12px 16px', background: darkMode ? 'rgba(239, 68, 68, 0.1)' : '#FEE2E2', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: darkMode ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid #FECACA' }}>
                  <span style={{ fontSize: '13px', color: darkMode ? '#FCA5A5' : '#DC2626', fontWeight: '500' }}>📋 Total errors highlighted: {results.errors.length}</span>
                  <button onClick={() => setShowAnswerReview(true)} style={{ padding: '6px 12px', background: '#EF4444', color: 'white', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>Review Errors</button>
                </div>
              )}
            </div>
          </div>

          {/* Answer Review */}
          {showAnswerReview && (
            <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea', marginBottom: '24px' }}>📝 Your Answer Review</h2>
              <ErrorSummary errors={results.errors} activeErrorTypes={activeErrorTypes} setActiveErrorTypes={setActiveErrorTypes} darkMode={darkMode} scores={evaluation} />
              <div style={{ padding: '20px', background: darkMode ? 'rgba(255,255,255,0.02)' : 'white', borderRadius: '12px', border: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#E2E8F0'}`, maxHeight: '500px', overflow: 'auto' }}>
                <HighlightedText text={userText} errors={results.errors} activeErrorTypes={activeErrorTypes} darkMode={darkMode} onErrorClick={handleErrorClick} />
              </div>
            </div>
          )}

          {selectedError && <ErrorDetailCard error={selectedError} darkMode={darkMode} onClose={() => setSelectedError(null)} />}

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            <button onClick={() => setShowAnswerReview(!showAnswerReview)} style={{
              padding: '20px', fontSize: '18px', fontWeight: '600',
              color: showAnswerReview ? 'white' : '#10B981',
              background: showAnswerReview ? 'linear-gradient(135deg, #10B981, #059669)' : cardBg,
              border: showAnswerReview ? 'none' : '3px solid #10B981', borderRadius: '16px', cursor: 'pointer'
            }}>
              {showAnswerReview ? 'Hide Review' : 'Review Errors'}
            </button>
            <button onClick={() => { setResults(null); setPrompt(null); setUserText(''); setWordCount(0); setTestStarted(false); setShowAnswerReview(false); setSelectedError(null); }} style={{
              padding: '20px', fontSize: '18px', fontWeight: '600', color: 'white',
              background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '16px', cursor: 'pointer'
            }}>Take Another Test</button>
            <button onClick={() => { window.dispatchEvent(new Event('storage')); router.push('/pre-assessment'); }} style={{
              padding: '20px', fontSize: '18px', fontWeight: '600', color: '#667eea',
              background: cardBg, border: '3px solid #667eea', borderRadius: '16px', cursor: 'pointer'
            }}>Back to Tests</button>
          </div>
        </div>
      </div>
    );
  }

  // Writing interface (during test)
  if (prompt && testStarted) {
    return (
      <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <NavBar />
        <ExitConfirmModal />
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          {/* Timer Bar */}
          <div style={{ background: cardBg, borderRadius: '20px', padding: '20px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ background: timeLeft < 300 ? '#FEE2E2' : '#EFF6FF', padding: '12px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={24} style={{ color: timeLeft < 300 ? '#DC2626' : '#667eea' }} />
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: timeLeft < 300 ? '#DC2626' : '#667eea' }}>{formatTime(timeLeft)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: wordCount >= prompt.min_words ? '#10B981' : '#F59E0B' }}>{wordCount}</div>
              <div style={{ fontSize: '16px', color: mutedText }}>/ {prompt.min_words} words</div>
              {wordCount >= prompt.min_words && <CheckCircle size={24} style={{ color: '#10B981' }} />}
            </div>
          </div>

          {/* Main Content */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
            {/* Prompt Panel */}
            <div style={{ background: cardBg, borderRadius: '20px', padding: '32px', position: 'sticky', top: '100px', maxHeight: 'calc(100vh - 200px)', overflow: 'auto' }}>
              <div style={{ background: `${EXAM_CONFIGS[prompt.exam_type]?.color || '#667eea'}20`, padding: '12px 16px', borderRadius: '12px', marginBottom: '20px', border: `2px solid ${EXAM_CONFIGS[prompt.exam_type]?.color || '#667eea'}` }}>
                <div style={{ fontSize: '16px', fontWeight: 'bold', color: textColor }}>{prompt.title}</div>
              </div>
              <div style={{ fontSize: '15px', lineHeight: '1.7', color: textColor, whiteSpace: 'pre-wrap', padding: '20px', background: darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC', borderRadius: '12px' }}>
                {prompt.prompt}
              </div>
              <div style={{ marginTop: '20px', padding: '16px', background: '#EFF6FF', borderRadius: '12px' }}>
                <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1E40AF', marginBottom: '8px' }}>📋 Requirements</div>
                <div style={{ fontSize: '13px', color: '#1E3A8A', lineHeight: '1.5' }}>
                  • Write {prompt.min_words}-{prompt.max_words} words<br/>
                  • Time limit: {prompt.time_limit} minutes<br/>
                  • Address all parts of the topic
                </div>
              </div>
            </div>

            {/* Writing Panel */}
            <div style={{ background: cardBg, borderRadius: '20px', padding: '32px', display: 'flex', flexDirection: 'column' }}>
              <textarea
                value={userText}
                onChange={handleTextChange}
                placeholder="Start writing your essay here..."
                style={{
                  flex: 1, minHeight: '500px', padding: '20px', borderRadius: '12px',
                  border: `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#E2E8F0'}`,
                  fontSize: '16px', lineHeight: '1.8', resize: 'vertical', outline: 'none',
                  fontFamily: 'Georgia, serif',
                  background: darkMode ? 'rgba(255,255,255,0.05)' : 'white', color: textColor
                }}
              />
              <div style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: textColor }}>Progress</span>
                  <span style={{ fontSize: '14px', fontWeight: '600', color: wordCount >= prompt.min_words ? '#10B981' : '#F59E0B' }}>
                    {Math.min(100, Math.round((wordCount / prompt.min_words) * 100))}%
                  </span>
                </div>
                <div style={{ width: '100%', height: '8px', background: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.min(100, (wordCount / prompt.min_words) * 100)}%`, height: '100%',
                    background: wordCount >= prompt.min_words ? 'linear-gradient(90deg, #10B981, #059669)' : 'linear-gradient(90deg, #F59E0B, #D97706)',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ marginTop: '32px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button onClick={() => router.push('/pre-assessment')} style={{ padding: '16px 32px', fontSize: '16px', fontWeight: '600', color: '#667eea', background: cardBg, border: '2px solid #667eea', borderRadius: '12px', cursor: 'pointer' }}>
              Back to Tests
            </button>
            <button onClick={handleSubmit} disabled={submitting || wordCount < 50} style={{
              padding: '16px 48px', fontSize: '18px', fontWeight: 'bold', color: 'white',
              background: submitting || wordCount < 50 ? '#9CA3AF' : 'linear-gradient(135deg, #10B981, #059669)',
              border: 'none', borderRadius: '16px', cursor: submitting || wordCount < 50 ? 'not-allowed' : 'pointer'
            }}>
              {submitting ? '🤖 Analyzing with AI...' : `Submit Essay (${wordCount} words)`}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== SETUP SCREEN - DIFFICULTY REMOVED =====
  return (
    <div style={{ minHeight: '100vh', background: bgColor, paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <NavBar />
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <div style={{ fontSize: '96px', marginBottom: '24px' }}>✍️</div>
          <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>Writing Practice</h1>
          <p style={{ fontSize: '20px', color: 'rgba(255,255,255,0.9)' }}>Practice with IELTS, TOEFL & PTE writing prompts</p>
        </div>

        {/* Test History */}
        {testHistory.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <button onClick={() => setShowHistory(!showHistory)} style={{
              width: '100%', padding: '20px', background: cardBg, borderRadius: '16px', border: 'none', cursor: 'pointer',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showHistory ? '16px' : '0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <History size={24} style={{ color: '#667eea' }} />
                <span style={{ fontSize: '18px', fontWeight: '600', color: textColor }}>View Previous Results ({testHistory.length} tests)</span>
              </div>
              {showHistory ? <ChevronUp size={24} style={{ color: mutedText }} /> : <ChevronDown size={24} style={{ color: mutedText }} />}
            </button>
            {showHistory && <TestHistoryPanel history={testHistory} darkMode={darkMode} onViewResult={handleViewHistoryResult} onClose={() => setShowHistory(false)} />}
          </div>
        )}

        {/* UPDATED: Mixed Levels Info (replaces Difficulty Selection) */}
        <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px' }}>
          {/* <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Target size={28} />
            Mixed Difficulty Levels
          </h2> */}
          <p style={{ fontSize: '16px', color: mutedText, marginBottom: '20px', lineHeight: '1.6' }}>
            Writing prompts are randomly selected from all difficulty levels for a comprehensive assessment of your writing skills.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              // { emoji: '🟢', label: 'Easy', desc: 'Everyday topics' },
              // { emoji: '🟡', label: 'Medium', desc: 'Academic topics' },
              // { emoji: '🔴', label: 'Hard', desc: 'Complex arguments' }
            ].map((b, i) => (
              <div key={i} style={{
                padding: '14px 20px',
                borderRadius: '12px',
                background: darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC',
                border: `2px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB'}`,
                textAlign: 'center',
                flex: '1',
                minWidth: '140px'
              }}>
                <div style={{ fontSize: '28px', marginBottom: '6px' }}>{b.emoji}</div>
                <div style={{ fontWeight: '600', color: textColor, fontSize: '16px' }}>{b.label}</div>
                <div style={{ fontSize: '13px', color: mutedText }}>{b.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Exam Type Filter (optional) */}
        <div style={{ background: cardBg, borderRadius: '24px', padding: '40px', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <BookOpen size={28} />
            Exam Type (Optional)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            {Object.entries(EXAM_CONFIGS).map(([key, config]) => (
              <button key={key} onClick={() => setSelectedExamType(selectedExamType === key ? null : key)} style={{
                padding: '20px', borderRadius: '12px',
                border: selectedExamType === key ? `4px solid ${config.color}` : `3px solid ${darkMode ? 'rgba(255,255,255,0.1)' : '#E5E7EB'}`,
                background: selectedExamType === key ? `${config.color}20` : (darkMode ? 'rgba(255,255,255,0.05)' : 'white'),
                cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>{config.icon}</div>
                <div style={{ fontWeight: 'bold', fontSize: '18px', color: textColor }}>{config.name}</div>
                <div style={{ fontSize: '12px', color: mutedText, marginTop: '4px' }}>{config.scoreType}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Start Button */}
        <div style={{ textAlign: 'center' }}>
          {error && (
            <div style={{ background: '#FEE2E2', color: '#DC2626', padding: '16px', borderRadius: '12px', marginBottom: '20px', fontWeight: '600' }}>
              {error}
            </div>
          )}
          <button onClick={() => loadPromptFromDB(true)} style={{
            padding: '20px 64px', fontSize: '20px', fontWeight: 'bold', color: 'white',
            background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: '16px',
            cursor: 'pointer', boxShadow: '0 10px 30px rgba(102, 126, 234, 0.4)',
            display: 'inline-flex', alignItems: 'center', gap: '12px'
          }}>
            <Award size={24} />
            Start Writing Test
          </button>
          <p style={{ marginTop: '16px', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
            {selectedExamType 
              ? `${EXAM_CONFIGS[selectedExamType].name} prompt • Random difficulty`
              : 'Random prompt from all exam types & difficulty levels'
            }
          </p>
        </div>
      </div>
    </div>
  );
}