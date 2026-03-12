// Complete Video Test Component with Answer Fix
// This shows the correct implementation for video listening tests

'use client';

import React, { useState, useEffect } from 'react';
import { submitVideoTest, formatResultsForDisplay, debugAnswerFlow } from '../utils/videoTestSubmissionFix';
import { submitVideoTestAnswers, validateAnswersBeforeSubmission, getAnswerMapping } from '../utils/videoTestAnswerFix';

const VideoTestComplete = ({ videoData, questions, onComplete }) => {
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testAttemptId, setTestAttemptId] = useState(null);

  // Initialize test attempt
  useEffect(() => {
    if (testStarted && !testAttemptId) {
      initializeTest();
    }
  }, [testStarted]);

  const initializeTest = async () => {
    try {
      // Start test attempt (you might need to call your API to create a test attempt)
      const attemptId = `video-test-${Date.now()}`;
      setTestAttemptId(attemptId);
      console.log('✅ Test initialized with ID:', attemptId);
    } catch (error) {
      console.error('❌ Failed to initialize test:', error);
    }
  };

  // Handle answer selection - CRITICAL: This must store the answer correctly
  const handleAnswerSelect = (questionId, answerIndex) => {
    console.log(`🎯 Answer selected - Q${questionId}: Option ${answerIndex}`);
    
    setAnswers(prev => {
      const newAnswers = { ...prev, [questionId]: answerIndex };
      console.log('📝 Updated answers state:', newAnswers);
      
      // Debug: Show what answer text this corresponds to
      const question = questions.find(q => q.id === questionId);
      if (question && question.options) {
        console.log(`📝 Answer text: "${question.options[answerIndex]}"`);
      }
      
      return newAnswers;
    });
  };

  // Submit test - CRITICAL: This must format answers correctly
  const handleSubmitTest = async () => {
    if (!testAttemptId) {
      console.error('❌ No test attempt ID');
      return;
    }

    setLoading(true);
    
    try {
      console.log('🚀 Submitting test...');
      
      // Validate answers before submission
      const validation = validateAnswersBeforeSubmission(answers, questions);
      console.log('📋 Answer validation:', validation);
      
      if (!validation.isValid) {
        console.warn('⚠️ Validation issues found:', validation.issues);
        const proceed = window.confirm(
          `Found ${validation.issues.length} validation issues:\n${validation.issues.join('\n')}\n\nDo you want to proceed anyway?`
        );
        if (!proceed) {
          setLoading(false);
          return;
        }
      }
      
      // Get detailed answer mapping for debugging
      const answerMapping = getAnswerMapping(answers, questions);
      console.log('🗺️ Answer mapping:', answerMapping);
      
      // Debug the current state before submission
      debugAnswerFlow(answers, questions);
      
      // Submit with enhanced formatting
      const result = await submitVideoTestAnswers(testAttemptId, answers, questions);
      
      console.log('✅ Test submitted successfully:', result);
      
      // Format results for display
      const formattedResults = formatResultsForDisplay(result, questions);
      
      setResults(formattedResults);
      setTestCompleted(true);
      
      if (onComplete) {
        onComplete(formattedResults);
      }
      
    } catch (error) {
      console.error('❌ Test submission failed:', error);
      
      // Show detailed error message
      const errorMessage = error.message || 'Unknown error occurred';
      alert(`Failed to submit test: ${errorMessage}\n\nPlease check the console for more details and try again.`);
    } finally {
      setLoading(false);
    }
  };

  // Calculate score
  const calculateScore = () => {
    let correct = 0;
    questions.forEach(question => {
      const userAnswer = answers[question.id];
      const correctAnswer = question.correct_answer || question.answer;
      if (userAnswer === correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      total: questions.length,
      percentage: Math.round((correct / questions.length) * 100)
    };
  };

  // Results Display Component
  const ResultsDisplay = () => {
    const score = calculateScore();
    
    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          padding: '30px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          marginBottom: '20px'
        }}>
          <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>
            📺 Video Test Completed!
          </h1>
          
          {/* Score Summary */}
          <div style={{ 
            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
            borderRadius: '12px',
            padding: '20px',
            color: 'white',
            textAlign: 'center',
            marginBottom: '30px'
          }}>
            <div style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '10px' }}>
              {score.percentage}%
            </div>
            <div style={{ fontSize: '18px', opacity: 0.9 }}>
              {score.correct} out of {score.total} questions correct
            </div>
          </div>

          {/* Question Review */}
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
            Review Answers
          </h2>
          
          {questions.map((question, index) => {
            const userAnswerIndex = answers[question.id];
            const userAnswerText = question.options?.[userAnswerIndex];
            const correctAnswerIndex = question.correct_answer || question.answer;
            const correctAnswerText = question.options?.[correctAnswerIndex];
            const isCorrect = userAnswerIndex === correctAnswerIndex;
            const wasAnswered = userAnswerIndex !== undefined && userAnswerIndex !== null;

            return (
              <div key={question.id} style={{
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '15px',
                background: isCorrect ? '#f0fdf4' : wasAnswered ? '#fef2f2' : '#fefce8'
              }}>
                <div style={{ display: 'flex', alignItems: 'start', gap: '10px', marginBottom: '15px' }}>
                  <div style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: isCorrect ? '#10b981' : wasAnswered ? '#ef4444' : '#f59e0b',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {isCorrect ? '✓' : wasAnswered ? '✗' : '?'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '10px' }}>
                      Q{index + 1}: {question.question}
                    </h3>
                  </div>
                </div>

                <div style={{ marginLeft: '34px' }}>
                  <div style={{ marginBottom: '10px' }}>
                    <strong>Your answer:</strong>{' '}
                    <span style={{ 
                      color: isCorrect ? '#10b981' : wasAnswered ? '#ef4444' : '#f59e0b',
                      fontWeight: '600'
                    }}>
                      {wasAnswered ? userAnswerText : 'Not answered'}
                    </span>
                  </div>
                  
                  <div style={{ marginBottom: '15px' }}>
                    <strong>Correct answer:</strong>{' '}
                    <span style={{ color: '#10b981', fontWeight: '600' }}>
                      {correctAnswerText}
                    </span>
                  </div>

                  {/* Show all options */}
                  <div>
                    <strong>All options:</strong>
                    <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                      {question.options?.map((option, optIndex) => (
                        <li key={optIndex} style={{
                          marginBottom: '4px',
                          color: optIndex === correctAnswerIndex ? '#10b981' : 
                                 optIndex === userAnswerIndex ? '#ef4444' : '#6b7280',
                          fontWeight: optIndex === correctAnswerIndex || optIndex === userAnswerIndex ? '600' : 'normal'
                        }}>
                          {option}
                          {optIndex === correctAnswerIndex && ' ✓'}
                          {optIndex === userAnswerIndex && optIndex !== correctAnswerIndex && ' ✗'}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Test Interface
  const TestInterface = () => {
    const question = questions[currentQuestion];
    const isLastQuestion = currentQuestion === questions.length - 1;
    const userAnswer = answers[question.id];

    return (
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ 
          background: 'white', 
          borderRadius: '12px', 
          padding: '30px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
        }}>
          {/* Progress */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>
              Question {currentQuestion + 1} of {questions.length}
            </div>
            <div style={{ background: '#e5e7eb', borderRadius: '8px', height: '8px', overflow: 'hidden' }}>
              <div style={{
                background: '#06b6d4',
                height: '100%',
                width: `${((currentQuestion + 1) / questions.length) * 100}%`,
                transition: 'width 0.3s'
              }} />
            </div>
          </div>

          {/* Question */}
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
            {question.question}
          </h2>

          {/* Debug Info */}
          <div style={{ 
            background: '#f3f4f6', 
            padding: '10px', 
            borderRadius: '6px', 
            marginBottom: '20px',
            fontSize: '12px',
            color: '#6b7280'
          }}>
            <strong>Debug:</strong> Q{question.id} | Selected: {userAnswer !== undefined ? userAnswer : 'None'} | 
            Answer Text: {userAnswer !== undefined && question.options ? question.options[userAnswer] : 'None'}
          </div>

          {/* Options */}
          <div style={{ marginBottom: '30px' }}>
            {question.options?.map((option, index) => {
              const isSelected = userAnswer === index;
              
              return (
                <div
                  key={index}
                  onClick={() => handleAnswerSelect(question.id, index)}
                  style={{
                    padding: '15px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: isSelected ? '2px solid #06b6d4' : '2px solid #e5e7eb',
                    background: isSelected ? '#cffafe' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: '2px solid ' + (isSelected ? '#06b6d4' : '#d1d5db'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {isSelected && (
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#06b6d4' }} />
                      )}
                    </div>
                    <span style={{ fontSize: '16px' }}>{option}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Navigation */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
              disabled={currentQuestion === 0}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '8px',
                border: '2px solid #06b6d4',
                background: 'white',
                color: '#06b6d4',
                fontWeight: '600',
                cursor: currentQuestion === 0 ? 'not-allowed' : 'pointer',
                opacity: currentQuestion === 0 ? 0.5 : 1
              }}
            >
              Previous
            </button>
            
            {isLastQuestion ? (
              <button
                onClick={handleSubmitTest}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: loading ? '#9ca3af' : '#06b6d4',
                  color: 'white',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer'
                }}
              >
                {loading ? 'Submitting...' : 'Submit Test'}
              </button>
            ) : (
              <button
                onClick={() => setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1))}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#06b6d4',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Main render
  if (testCompleted) {
    return <ResultsDisplay />;
  }

  if (!testStarted) {
    return (
      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '20px' }}>
          📺 Video Listening Test
        </h1>
        <p style={{ fontSize: '18px', color: '#6b7280', marginBottom: '30px' }}>
          {questions.length} questions • Multiple choice
        </p>
        <button
          onClick={() => setTestStarted(true)}
          style={{
            padding: '16px 32px',
            fontSize: '18px',
            fontWeight: '600',
            background: '#06b6d4',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          Start Test
        </button>
      </div>
    );
  }

  return <TestInterface />;
};

export default VideoTestComplete;