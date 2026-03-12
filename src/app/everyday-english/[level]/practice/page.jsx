'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { everydayEnglishAPI } from '@/services/api';

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories', emoji: '🎯', count: 'Mix of All', description: 'Practice from all categories' },
  { value: 'idioms', label: 'Idioms', emoji: '🧩', count: '24 items', description: 'Common expressions & phrases' },
  { value: 'proverbs', label: 'Proverbs', emoji: '💭', count: '18 items', description: 'Wise sayings & traditional wisdom' },
  { value: 'collocations', label: 'Collocations', emoji: '🔗', count: '32 items', description: 'Word combinations & partnerships' },
  { value: 'daily_use', label: 'Daily Sentences', emoji: '💬', count: '28 items', description: 'Everyday conversation starters' },
];

// Practice Setup Component
const PracticeSetup = ({ level, onStart, loading }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [questionCount, setQuestionCount] = useState(10);
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [hoveredCount, setHoveredCount] = useState(null);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #E0E7FF 0%, #F3E8FF 50%, #DBEAFE 100%)' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(90deg, #4F46E5 0%, #9333EA 50%, #4338CA 100%)', color: 'white', padding: '24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Link href="/everyday-english" style={{ padding: '8px 16px', background: 'white', color: '#4338CA', borderRadius: '9999px', textDecoration: 'none', fontWeight: '500' }}>
              ← Back to Everyday English
            </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '28px' }}>🎯</span>
            <h1 style={{ fontSize: '30px', fontWeight: 'bold', margin: 0 }}>Practice Session</h1>
          </div>
          <p style={{ color: '#C7D2FE', marginTop: '4px', margin: '4px 0 0 0' }}>
            {level?.charAt(0).toUpperCase() + level?.slice(1)} Level • Interactive Practice
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px', marginTop: '-16px' }}>
        {/* Stats Cards */}
        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '24px', marginBottom: '24px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <div style={{ background: '#EFF6FF', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>127</div>
              <div style={{ fontSize: '14px', color: '#4B5563' }}>Total Questions</div>
            </div>
            <div style={{ background: '#FFFBEB', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>85</div>
              <div style={{ fontSize: '14px', color: '#4B5563' }}>Viewed</div>
            </div>
            <div style={{ background: '#FFF7ED', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>42</div>
              <div style={{ fontSize: '14px', color: '#4B5563' }}>Practiced</div>
            </div>
            <div style={{ background: '#ECFDF5', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>78%</div>
              <div style={{ fontSize: '14px', color: '#4B5563' }}>Completed</div>
            </div>
          </div>
        </div>

        {/* Start Practice Button */}
        <div style={{ marginBottom: '24px', textAlign: 'center' }}>
          <button
            onClick={() => onStart(selectedCategory, questionCount)}
            disabled={loading}
            style={{
              background: 'linear-gradient(90deg, #10B981 0%, #059669 100%)',
              color: 'white',
              padding: '16px 32px',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '18px',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              minWidth: '300px',
              boxShadow: '0 4px 15px rgba(16, 185, 129, 0.4)'
            }}
          >
            {loading ? (
              <>
                <div className="spinner" style={{ width: '24px', height: '24px', border: '2px solid white', borderTop: '2px solid transparent', borderRadius: '50%' }}></div>
                Loading Questions...
              </>
            ) : (
              <>🎯 Start Practice Session</>
            )}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Category Selection */}
          <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ padding: '8px', background: '#DBEAFE', borderRadius: '8px' }}>
                <span style={{ fontSize: '20px' }}>📚</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', margin: 0 }}>Choose Category</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {CATEGORY_OPTIONS.map((option) => {
                const isSelected = selectedCategory === option.value;
                const isHovered = hoveredCategory === option.value;
                return (
                  <div
                    key={option.value}
                    onClick={() => setSelectedCategory(option.value)}
                    onMouseEnter={() => setHoveredCategory(option.value)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    style={{
                      padding: '16px',
                      borderRadius: '12px',
                      border: `2px solid ${isSelected ? '#D8B4FE' : isHovered ? '#D1D5DB' : '#E5E7EB'}`,
                      background: isSelected ? '#FAF5FF' : isHovered ? '#F9FAFB' : 'white',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: '18px' }}>{option.emoji}</span>
                        </div>
                        <div>
                          <h4 style={{ fontWeight: '600', color: '#111827', margin: '0 0 4px 0' }}>{option.label}</h4>
                          <p style={{ fontSize: '14px', color: '#4B5563', margin: 0 }}>{option.description}</p>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '14px', fontWeight: '500', color: '#374151' }}>{option.count}</div>
                        {isSelected && <div style={{ color: '#16A34A', marginTop: '4px' }}>✓</div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Count */}
          <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ padding: '8px', background: '#F3E8FF', borderRadius: '8px' }}>
                <span style={{ fontSize: '20px' }}>⏰</span>
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', margin: 0 }}>Question Count</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {[5, 10, 15, 20].map((count) => {
                const isSelected = questionCount === count;
                const isHovered = hoveredCount === count;
                return (
                  <button
                    key={count}
                    onClick={() => setQuestionCount(count)}
                    onMouseEnter={() => setHoveredCount(count)}
                    onMouseLeave={() => setHoveredCount(null)}
                    style={{
                      padding: '16px 24px',
                      borderRadius: '12px',
                      fontWeight: '600',
                      border: isSelected ? 'none' : `2px solid ${isHovered ? '#D1D5DB' : '#E5E7EB'}`,
                      background: isSelected ? 'linear-gradient(90deg, #9333EA 0%, #2563EB 100%)' : 'white',
                      color: isSelected ? 'white' : '#374151',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 4px 15px rgba(147, 51, 234, 0.3)' : 'none'
                    }}
                  >
                    {count} Questions
                  </button>
                );
              })}
            </div>

            {/* Practice Tips */}
            <div style={{ marginTop: '24px', padding: '16px', background: '#EFF6FF', borderRadius: '12px' }}>
              <h4 style={{ fontWeight: '600', color: '#1E3A8A', marginBottom: '8px', margin: '0 0 8px 0' }}>💡 Practice Tips</h4>
              <ul style={{ fontSize: '14px', color: '#1E40AF', margin: 0, paddingLeft: '0', listStyle: 'none' }}>
                <li style={{ marginBottom: '4px' }}>• Read each question carefully</li>
                <li style={{ marginBottom: '4px' }}>• Take your time to think</li>
                <li style={{ marginBottom: '4px' }}>• Learn from explanations</li>
                <li>• Practice regularly for best results</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Question Card Component
const QuestionCard = ({ question, questionNumber, totalQuestions, selectedAnswer, showResult, onSelectAnswer }) => {
  const [hoveredOption, setHoveredOption] = useState(null);
  const isCorrect = showResult && selectedAnswer?.toLowerCase() === question.correct_answer?.toLowerCase();

  const getOptionStyle = (optionLetter) => {
    const isHovered = hoveredOption === optionLetter;
    const isSelected = selectedAnswer === optionLetter;
    
    if (!showResult) {
      if (isSelected) {
        return { border: '2px solid #8B5CF6', background: '#FAF5FF', color: '#7C3AED' };
      }
      return { border: `2px solid ${isHovered ? '#D1D5DB' : '#E5E7EB'}`, background: isHovered ? '#F9FAFB' : 'white', color: '#374151' };
    }
    
    const isCorrectOption = optionLetter.toLowerCase() === question.correct_answer?.toLowerCase();
    const isSelectedOption = selectedAnswer === optionLetter;
    
    if (isCorrectOption) {
      return { border: '2px solid #22C55E', background: '#F0FDF4', color: '#15803D' };
    }
    if (isSelectedOption && !isCorrectOption) {
      return { border: '2px solid #EF4444', background: '#FEF2F2', color: '#B91C1C' };
    }
    return { border: '2px solid #E5E7EB', background: 'white', color: '#9CA3AF', opacity: 0.5 };
  };

  return (
    <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '32px', border: '1px solid #F3F4F6' }}>
      {/* Question Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <span style={{ color: '#6B7280', fontWeight: '500' }}>Question {questionNumber} of {totalQuestions}</span>
        <div style={{ padding: '4px 12px', background: '#DBEAFE', color: '#1D4ED8', borderRadius: '9999px', fontSize: '14px', fontWeight: '500' }}>
          {question.question_type_display || question.question_type || 'Multiple Choice'}
        </div>
      </div>

      {/* Question Text */}
      <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#111827', marginBottom: '32px', lineHeight: '1.6', margin: '0 0 32px 0' }}>
        {question.question_text}
      </h3>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {question.options?.map((option, idx) => {
          const optionLetter = String.fromCharCode(65 + idx);
          const isCorrectOption = optionLetter.toLowerCase() === question.correct_answer?.toLowerCase();
          const optionStyle = getOptionStyle(optionLetter);
          
          return (
            <button
              key={idx}
              onClick={() => !showResult && onSelectAnswer(optionLetter)}
              onMouseEnter={() => !showResult && setHoveredOption(optionLetter)}
              onMouseLeave={() => setHoveredOption(null)}
              disabled={showResult}
              style={{ width: '100%', textAlign: 'left', padding: '20px', borderRadius: '12px', cursor: showResult ? 'default' : 'pointer', ...optionStyle }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ display: 'flex', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', marginRight: '12px', fontSize: '18px' }}>{optionLetter}.</span>
                  <span style={{ fontSize: '16px' }}>{option.replace(/^[A-D]\)\s*/, '')}</span>
                </span>
                {showResult && isCorrectOption && <span style={{ color: '#16A34A', fontSize: '20px' }}>✓</span>}
                {showResult && selectedAnswer === optionLetter && !isCorrectOption && <span style={{ color: '#DC2626', fontSize: '20px' }}>✗</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Result & Explanation */}
      {showResult && (
        <div style={{ marginTop: '32px', padding: '24px', borderRadius: '12px', border: `1px solid ${isCorrect ? '#BBF7D0' : '#FECACA'}`, background: isCorrect ? '#F0FDF4' : '#FEF2F2' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            {isCorrect ? (
              <>
                <span style={{ color: '#16A34A', fontSize: '20px' }}>✓</span>
                <span style={{ fontWeight: '600', color: '#15803D', fontSize: '18px' }}>Correct!</span>
              </>
            ) : (
              <>
                <span style={{ color: '#DC2626', fontSize: '20px' }}>✗</span>
                <span style={{ fontWeight: '600', color: '#B91C1C', fontSize: '18px' }}>Incorrect - Answer: {question.correct_answer}</span>
              </>
            )}
          </div>
          {question.explanation && <p style={{ color: '#374151', lineHeight: '1.6', margin: 0 }}>{question.explanation}</p>}
        </div>
      )}
    </div>
  );
};

// Results Summary Component
const ResultsSummary = ({ results, totalQuestions, timeTaken, onRetry, onHome }) => {
  const correctCount = results.filter(r => r.is_correct).length;
  const accuracy = Math.round((correctCount / totalQuestions) * 100);

  const getGrade = () => {
    if (accuracy >= 90) return { label: 'Excellent!', color: '#16A34A', bgGradient: 'linear-gradient(135deg, #DCFCE7 0%, #D1FAE5 100%)', emoji: '🏆' };
    if (accuracy >= 70) return { label: 'Good Job!', color: '#2563EB', bgGradient: 'linear-gradient(135deg, #DBEAFE 0%, #CFFAFE 100%)', emoji: '👍' };
    if (accuracy >= 50) return { label: 'Keep Practicing', color: '#CA8A04', bgGradient: 'linear-gradient(135deg, #FEF9C3 0%, #FFEDD5 100%)', emoji: '💪' };
    return { label: 'Needs Improvement', color: '#DC2626', bgGradient: 'linear-gradient(135deg, #FEE2E2 0%, #FCE7F3 100%)', emoji: '📚' };
  };

  const grade = getGrade();
  const formatTime = (secs) => `${Math.floor(secs / 60)}m ${secs % 60}s`;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ background: grade.bgGradient, borderRadius: '16px', padding: '32px', textAlign: 'center', border: '1px solid #E5E7EB', marginBottom: '32px' }}>
        <div style={{ fontSize: '80px', marginBottom: '24px' }}>{grade.emoji}</div>
        <h2 style={{ fontSize: '30px', fontWeight: 'bold', marginBottom: '12px', color: grade.color, margin: '0 0 12px 0' }}>{grade.label}</h2>
        <p style={{ color: '#4B5563', fontSize: '18px', margin: 0 }}>Practice session completed</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginBottom: '32px' }}>
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', textAlign: 'center', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#9333EA', marginBottom: '8px' }}>{accuracy}%</div>
          <div style={{ color: '#4B5563', fontWeight: '500' }}>Accuracy</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', textAlign: 'center', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#16A34A', marginBottom: '8px' }}>{correctCount}</div>
          <div style={{ color: '#4B5563', fontWeight: '500' }}>Correct</div>
        </div>
        <div style={{ background: 'white', borderRadius: '12px', padding: '24px', textAlign: 'center', border: '1px solid #E5E7EB' }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#2563EB', marginBottom: '8px' }}>{formatTime(timeTaken)}</div>
          <div style={{ color: '#4B5563', fontWeight: '500' }}>Time</div>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #E5E7EB', marginBottom: '32px' }}>
        <h3 style={{ fontWeight: '600', color: '#111827', marginBottom: '24px', fontSize: '18px', margin: '0 0 24px 0' }}>Question Results</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '12px' }}>
          {results.map((result, idx) => (
            <div key={idx} style={{ aspectRatio: '1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', background: result.is_correct ? '#DCFCE7' : '#FEE2E2', color: result.is_correct ? '#15803D' : '#B91C1C', border: `1px solid ${result.is_correct ? '#86EFAC' : '#FCA5A5'}` }}>
              {idx + 1}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px' }}>
        <button onClick={onRetry} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '16px 24px', background: 'linear-gradient(90deg, #9333EA 0%, #2563EB 100%)', color: 'white', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
          🔄 Try Again
        </button>
        <button onClick={onHome} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', padding: '16px 24px', background: '#F3F4F6', color: '#374151', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: 'pointer', fontSize: '16px' }}>
          🏠 Back Home
        </button>
      </div>
    </div>
  );
};

// Progress Bar Component
const ProgressBar = ({ current, total }) => {
  const progress = (current / total) * 100;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#4B5563', marginBottom: '8px' }}>
        <span>Progress</span>
        <span>{current} / {total}</span>
      </div>
      <div style={{ width: '100%', height: '12px', background: '#E5E7EB', borderRadius: '9999px', overflow: 'hidden' }}>
        <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #8B5CF6 0%, #3B82F6 100%)', borderRadius: '9999px', transition: 'width 0.5s ease-out' }} />
      </div>
    </div>
  );
};

// Timer Component
const Timer = ({ seconds }) => {
  const formatTime = (secs) => `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#374151' }}>
      <span style={{ fontSize: '18px' }}>⏱️</span>
      <span style={{ fontFamily: 'monospace', fontSize: '18px', fontWeight: '500' }}>{formatTime(seconds)}</span>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ level, onBack }) => {
  const router = useRouter();
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #E0E7FF 0%, #F3E8FF 50%, #DBEAFE 100%)' }}>
      <div style={{ background: 'linear-gradient(90deg, #4F46E5 0%, #9333EA 50%, #4338CA 100%)', color: 'white', padding: '24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <Link href="/everyday-english" style={{ padding: '8px 16px', background: 'white', color: '#4338CA', borderRadius: '9999px', textDecoration: 'none', fontWeight: '500' }}>
              ← Back to Everyday English
            </Link>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '28px' }}>🎯</span>
            <h1 style={{ fontSize: '30px', fontWeight: 'bold', margin: 0 }}>Practice Session</h1>
          </div>
          <p style={{ color: '#C7D2FE', marginTop: '4px', margin: '4px 0 0 0' }}>
            {level?.charAt(0).toUpperCase() + level?.slice(1)} Level • Interactive Practice
          </p>
        </div>
      </div>
      
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '64px 16px', marginTop: '-16px' }}>
        <div style={{ background: 'white', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', padding: '48px', textAlign: 'center' }}>
          <div style={{ width: '96px', height: '96px', margin: '0 auto 24px', borderRadius: '50%', background: '#F3E8FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: '40px' }}>🧩</span>
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', marginBottom: '12px', margin: '0 0 12px 0' }}>No Questions Available</h2>
          <p style={{ color: '#4B5563', marginBottom: '32px', maxWidth: '400px', margin: '0 auto 32px' }}>
            Practice questions haven&apos;t been created yet. Browse the content first to learn, then come back to practice!
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <button onClick={() => router.push(`/everyday-english/${level}`)} style={{ padding: '12px 24px', background: 'linear-gradient(90deg, #10B981 0%, #059669 100%)', color: 'white', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
              Browse Content
            </button>
            <button onClick={onBack} style={{ padding: '12px 24px', background: '#F3F4F6', color: '#374151', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Component
export default function PracticePage() {
  const params = useParams();
  const router = useRouter();
  const { level } = params;

  const [phase, setPhase] = useState('setup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [sessionId, setSessionId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [results, setResults] = useState([]);
  
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);

  // Timer effect
  useEffect(() => {
    if (phase === 'practice') {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  const startSession = async (category, questionCount) => {
    try {
      setLoading(true);
      setError(null);

      const response = await everydayEnglishAPI.practice.start(level, category === 'all' ? null : category, questionCount, true);

      if (response.success) {
        const questionsData = response.data.questions || [];
        if (questionsData.length === 0) {
          setPhase('empty');
          return;
        }
        setSessionId(response.data.session_id);
        setQuestions(questionsData);
        setCurrentIndex(0);
        setAnswers({});
        setShowResult(false);
        setResults([]);
        setSeconds(0);
        setPhase('practice');
      } else {
        setError(response.error || 'Failed to start practice session');
      }
    } catch (err) {
      console.error('Error starting session:', err);
      setError('Failed to start practice session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (answer) => {
    if (showResult) return;
    setAnswers(prev => ({ ...prev, [questions[currentIndex].id]: answer }));
  };

  const checkAnswer = () => {
    setShowResult(true);
    const question = questions[currentIndex];
    const userAnswer = answers[question.id];
    const isCorrect = userAnswer?.toLowerCase() === question.correct_answer?.toLowerCase();
    setResults(prev => [...prev, { question_id: question.id, user_answer: userAnswer, is_correct: isCorrect, correct_answer: question.correct_answer, explanation: question.explanation }]);
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowResult(false);
    } else {
      submitSession();
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0 && !showResult) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const submitSession = async () => {
    try {
      if (timerRef.current) clearInterval(timerRef.current);
      const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({ question_id: questionId, answer }));
      await everydayEnglishAPI.practice.submit(formattedAnswers, seconds);
      setPhase('results');
    } catch (err) {
      console.error('Error submitting session:', err);
      setPhase('results');
    }
  };

  const handleRetry = () => {
    setPhase('setup');
    setQuestions([]);
    setAnswers({});
    setResults([]);
    setSeconds(0);
    setCurrentIndex(0);
    setShowResult(false);
  };

  const handleHome = () => router.push(`/everyday-english/${level}`);

  const currentQuestion = questions[currentIndex];
  const hasAnswer = currentQuestion && answers[currentQuestion.id];

  if (phase === 'empty') return <EmptyState level={level} onBack={handleRetry} />;
  
  if (phase === 'setup') {
    return (
      <>
        <PracticeSetup level={level} onStart={startSession} loading={loading} />
        {error && (
          <div style={{ position: 'fixed', bottom: '16px', right: '16px', background: '#EF4444', color: 'white', padding: '16px', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', maxWidth: '400px' }}>
            <p style={{ margin: 0 }}>{error}</p>
          </div>
        )}
      </>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #F1F5F9 0%, #F9FAFB 50%, #F1F5F9 100%)' }}>
      {/* Header */}
      <div style={{ background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderBottom: '1px solid #E5E7EB', padding: '16px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button onClick={() => phase === 'practice' ? handleRetry() : router.back()} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#F3F4F6', borderRadius: '9999px', color: '#374151', border: 'none', cursor: 'pointer', fontWeight: '500' }}>
              ← {phase === 'practice' ? 'Exit' : 'Back'}
            </button>
            
            {phase === 'practice' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#F3F4F6', borderRadius: '9999px' }}>
                  <Timer seconds={seconds} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#F3F4F6', borderRadius: '9999px' }}>
                  <span style={{ color: '#374151', fontWeight: '500' }}>{currentIndex + 1} / {questions.length}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      {phase === 'practice' && (
        <div style={{ background: 'white', borderBottom: '1px solid #E5E7EB', padding: '16px' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <ProgressBar current={results.length} total={questions.length} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', padding: '16px', marginBottom: '24px' }}>
            <p style={{ color: '#B91C1C', margin: 0 }}>{error}</p>
          </div>
        )}

        {phase === 'practice' && currentQuestion && (
          <div>
            <QuestionCard question={currentQuestion} questionNumber={currentIndex + 1} totalQuestions={questions.length} selectedAnswer={answers[currentQuestion.id]} showResult={showResult} onSelectAnswer={handleSelectAnswer} />

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px' }}>
              <button onClick={prevQuestion} disabled={currentIndex === 0 || showResult} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', color: '#4B5563', background: 'white', borderRadius: '12px', border: '1px solid #E5E7EB', cursor: (currentIndex === 0 || showResult) ? 'not-allowed' : 'pointer', opacity: (currentIndex === 0 || showResult) ? 0.5 : 1 }}>
                ← Previous
              </button>

              <div style={{ display: 'flex', gap: '16px' }}>
                {!showResult ? (
                  <button onClick={checkAnswer} disabled={!hasAnswer} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 32px', background: hasAnswer ? 'linear-gradient(90deg, #9333EA 0%, #2563EB 100%)' : '#E5E7EB', color: hasAnswer ? 'white' : '#9CA3AF', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: hasAnswer ? 'pointer' : 'not-allowed', boxShadow: hasAnswer ? '0 4px 15px rgba(147, 51, 234, 0.3)' : 'none' }}>
                    Check Answer
                  </button>
                ) : (
                  <button onClick={nextQuestion} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 32px', background: 'linear-gradient(90deg, #9333EA 0%, #2563EB 100%)', color: 'white', borderRadius: '12px', fontWeight: '600', border: 'none', cursor: 'pointer', boxShadow: '0 4px 15px rgba(147, 51, 234, 0.3)' }}>
                    {currentIndex < questions.length - 1 ? 'Next →' : 'Finish ✓'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {phase === 'results' && <ResultsSummary results={results} totalQuestions={questions.length} timeTaken={seconds} onRetry={handleRetry} onHome={handleHome} />}
      </div>
    </div>
  );
}