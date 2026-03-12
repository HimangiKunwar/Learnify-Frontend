// CRITICAL FIX: Video Test Answer Submission
// This fixes the "Not answered" issue by ensuring proper answer formatting

import { getFullUrl, getAuthToken } from '../services/api';

/**
 * FIXED: Submit video test with proper answer formatting
 * This ensures user answers are correctly sent to backend
 */
export const submitVideoTestFixed = async (testAttemptId, answers, questions) => {
  try {
    console.log('🔍 DEBUGGING SUBMISSION:');
    console.log('Test Attempt ID:', testAttemptId);
    console.log('Raw answers from UI:', answers);
    console.log('Questions:', questions.length);

    // CRITICAL: Format answers correctly
    const formattedAnswers = {};
    
    questions.forEach((question, index) => {
      const questionId = question.id || (index + 1); // Use question.id or fallback to index+1
      const userAnswerIndex = answers[questionId];
      
      console.log(`Q${questionId}:`, {
        userAnswerIndex,
        hasOptions: !!question.options,
        optionsLength: question.options?.length
      });
      
      // Convert answer index to actual text
      if (userAnswerIndex !== undefined && userAnswerIndex !== null) {
        if (question.options && question.options[userAnswerIndex]) {
          // Convert option index to option text
          formattedAnswers[questionId.toString()] = question.options[userAnswerIndex];
          console.log(`✅ Q${questionId}: Index ${userAnswerIndex} -> "${question.options[userAnswerIndex]}"`);
        } else {
          // For non-multiple choice, use direct value
          formattedAnswers[questionId.toString()] = userAnswerIndex.toString();
          console.log(`✅ Q${questionId}: Direct value -> "${userAnswerIndex}"`);
        }
      } else {
        // Truly unanswered
        formattedAnswers[questionId.toString()] = "";
        console.log(`⚠️ Q${questionId}: Not answered`);
      }
    });

    console.log('📤 FINAL FORMATTED ANSWERS:', formattedAnswers);

    // Submit to backend
    const response = await fetch(getFullUrl('/questions/video-listening/submit/'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({
        test_attempt_id: testAttemptId,
        answers: formattedAnswers // This now contains actual answer text, not empty strings
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Submission failed:', errorText);
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    console.log('✅ Submission successful:', result);

    return result;

  } catch (error) {
    console.error('❌ Video test submission error:', error);
    throw error;
  }
};

/**
 * FIXED: Answer selection handler
 * Use this in your component's answer click handler
 */
export const handleAnswerSelectFixed = (questionId, answerIndex, setAnswers, question) => {
  console.log(`🎯 Answer selected - Q${questionId}: Option ${answerIndex}`);
  console.log(`📝 Answer text: "${question.options?.[answerIndex]}"`);
  
  setAnswers(prev => {
    const newAnswers = { ...prev, [questionId]: answerIndex };
    console.log('📝 Updated answers state:', newAnswers);
    
    // Store backup in localStorage
    localStorage.setItem('video_test_answers_backup', JSON.stringify(newAnswers));
    
    return newAnswers;
  });
};

/**
 * Quick diagnostic function
 * Add this to your component to debug the issue
 */
export const debugVideoTestAnswers = (answers, questions) => {
  console.log('🔍 === VIDEO TEST DEBUG ===');
  console.log('Current answers state:', answers);
  
  questions.forEach((question, index) => {
    const questionId = question.id || (index + 1);
    const userAnswer = answers[questionId];
    const answerText = question.options?.[userAnswer];
    
    console.log(`Q${questionId}:`, {
      question: question.question_text || question.question,
      userAnswerIndex: userAnswer,
      userAnswerText: answerText,
      isAnswered: userAnswer !== undefined && userAnswer !== null,
      hasOptions: !!question.options
    });
  });
  
  console.log('🔍 === END DEBUG ===');
};

export default {
  submitVideoTestFixed,
  handleAnswerSelectFixed,
  debugVideoTestAnswers
};