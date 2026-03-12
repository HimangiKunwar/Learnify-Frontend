// CRITICAL FIX for Video Listening Test Answer Display Issue
// This component shows the correct way to handle answer submission and display

import React, { useState, useEffect } from 'react';

// ❌ WRONG - This is likely what's causing the "Not answered" issue
const handleSubmitWrong = (answers, questions) => {
  const formattedAnswers = {};
  
  // BUG: This creates empty answers regardless of user selection
  questions.forEach(q => {
    formattedAnswers[q.id] = ""; // Always empty!
  });
  
  return formattedAnswers;
};

// ✅ CORRECT - This preserves actual user answers
const handleSubmitCorrect = (answers, questions) => {
  const formattedAnswers = {};
  
  questions.forEach(question => {
    const questionId = question.id.toString();
    const userAnswer = answers[question.id];
    
    // Only set empty if truly unanswered
    if (userAnswer !== undefined && userAnswer !== null) {
      // For multiple choice, convert index to actual answer text
      if (question.options && question.options[userAnswer]) {
        formattedAnswers[questionId] = question.options[userAnswer];
      } else {
        // For other question types, use the raw answer
        formattedAnswers[questionId] = userAnswer.toString();
      }
    } else {
      formattedAnswers[questionId] = ""; // Only empty if truly unanswered
    }
  });
  
  console.log('✅ Formatted answers for submission:', formattedAnswers);
  return formattedAnswers;
};

// Example of correct video test submission
const VideoTestComponent = () => {
  const [answers, setAnswers] = useState({});
  const [questions, setQuestions] = useState([]);
  const [testResults, setTestResults] = useState(null);

  // Handle answer selection
  const handleAnswerSelect = (questionId, answerIndex) => {
    console.log(`Selecting answer for question ${questionId}: ${answerIndex}`);
    setAnswers(prev => {
      const newAnswers = { ...prev, [questionId]: answerIndex };
      console.log('Updated answers state:', newAnswers);
      return newAnswers;
    });
  };

  // Submit test with correct answer formatting
  const submitTest = async (testAttemptId) => {
    try {
      // Debug: Log what we're about to send
      console.log('=== SUBMISSION DEBUG ===');
      console.log('Raw answers state:', answers);
      console.log('Questions:', questions);
      
      // Format answers correctly
      const formattedAnswers = handleSubmitCorrect(answers, questions);
      console.log('Formatted answers to send:', formattedAnswers);
      
      const response = await fetch('/api/questions/video-listening/submit/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          test_attempt_id: testAttemptId,
          answers: formattedAnswers // This should contain actual answer values
        })
      });
      
      const result = await response.json();
      console.log('Submission result:', result);
      
      // Store results for display
      setTestResults({
        ...result,
        userAnswers: formattedAnswers, // Store formatted answers for review
        rawAnswers: answers // Store raw answers for debugging
      });
      
      return result;
      
    } catch (error) {
      console.error('Submission error:', error);
      throw error;
    }
  };

  // Display results with user answers
  const ResultsDisplay = ({ results, questions, userAnswers }) => {
    return (
      <div>
        <h2>Test Results</h2>
        {questions.map((question, index) => {
          const userAnswer = userAnswers[question.id.toString()];
          const correctAnswer = question.options[question.correct_answer];
          
          return (
            <div key={question.id} style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
              <h3>Q{index + 1}: {question.question}</h3>
              
              <div style={{ marginTop: '10px' }}>
                <strong>Your answer:</strong> 
                <span style={{ 
                  color: userAnswer === correctAnswer ? 'green' : 'red',
                  marginLeft: '10px'
                }}>
                  {userAnswer || 'Not answered'}
                </span>
              </div>
              
              <div style={{ marginTop: '5px' }}>
                <strong>Correct answer:</strong> 
                <span style={{ color: 'green', marginLeft: '10px' }}>
                  {correctAnswer}
                </span>
              </div>
              
              {/* Show all options for reference */}
              <div style={{ marginTop: '10px' }}>
                <strong>Options:</strong>
                <ul>
                  {question.options.map((option, optIndex) => (
                    <li key={optIndex} style={{
                      color: option === correctAnswer ? 'green' : 
                             option === userAnswer ? 'red' : 'black',
                      fontWeight: option === correctAnswer || option === userAnswer ? 'bold' : 'normal'
                    }}>
                      {option}
                      {option === correctAnswer && ' ✓'}
                      {option === userAnswer && option !== correctAnswer && ' ✗'}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div>
      {/* Your test component JSX here */}
      {testResults && (
        <ResultsDisplay 
          results={testResults}
          questions={questions}
          userAnswers={testResults.userAnswers}
        />
      )}
    </div>
  );
};

// Debug function to check answer format before submission
export const debugAnswerSubmission = (answers, questions) => {
  console.log('=== ANSWER SUBMISSION DEBUG ===');
  console.log('Raw answers state:', answers);
  
  questions.forEach(question => {
    const userAnswer = answers[question.id];
    const answerText = question.options ? question.options[userAnswer] : userAnswer;
    
    console.log(`Question ${question.id}:`, {
      question: question.question,
      userAnswerIndex: userAnswer,
      userAnswerText: answerText,
      correctAnswer: question.correct_answer,
      correctAnswerText: question.options ? question.options[question.correct_answer] : question.correct_answer,
      isAnswered: userAnswer !== undefined && userAnswer !== null
    });
  });
  
  console.log('=== END DEBUG ===');
};

export { handleSubmitCorrect, VideoTestComponent };