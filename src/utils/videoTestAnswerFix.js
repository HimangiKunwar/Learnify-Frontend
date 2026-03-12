// Video Test Answer Submission Fix
// This utility ensures video test answers are properly formatted and submitted

import { videoListeningAPI } from '../services/api.js';

/**
 * Enhanced video test answer submission with comprehensive debugging
 */
export const submitVideoTestAnswers = async (attemptId, answers, questions) => {
  console.log('🚀 === VIDEO TEST SUBMISSION FIX ===');
  console.log('Attempt ID:', attemptId);
  console.log('Raw answers from UI:', answers);
  console.log('Questions data:', questions);
  
  try {
    // Validate inputs
    if (!attemptId) {
      throw new Error('Missing attempt ID');
    }
    
    if (!answers || typeof answers !== 'object') {
      throw new Error('Invalid answers object');
    }
    
    if (!questions || !Array.isArray(questions)) {
      console.warn('⚠️ No questions array provided, using raw answers');
      return await videoListeningAPI.submitTest(attemptId, answers);
    }
    
    // Enhanced answer formatting with multiple fallbacks
    const formattedAnswers = {};
    let answeredCount = 0;
    
    questions.forEach((question, index) => {
      const questionId = question.id || question.question_number || (index + 1);
      const questionIdStr = questionId.toString();
      const userAnswerIndex = answers[questionId];
      
      console.log(`📝 Processing Question ${questionId}:`, {
        questionText: question.question?.substring(0, 50) + '...',
        userAnswerIndex,
        answerType: typeof userAnswerIndex,
        hasOptions: !!question.options,
        optionsCount: question.options?.length,
        hasChoices: !!question.choices,
        choicesCount: question.choices?.length
      });
      
      if (userAnswerIndex !== undefined && userAnswerIndex !== null && userAnswerIndex !== '') {
        let answerText = '';
        
        // Try multiple option field names
        const optionsArray = question.options || question.choices || question.answers;
        
        if (optionsArray && Array.isArray(optionsArray)) {
          if (typeof userAnswerIndex === 'number' && optionsArray[userAnswerIndex]) {
            answerText = optionsArray[userAnswerIndex];
            console.log(`✅ Q${questionId}: Index ${userAnswerIndex} -> "${answerText}"`);
          } else if (typeof userAnswerIndex === 'string') {
            // Check if it's already the answer text
            if (optionsArray.includes(userAnswerIndex)) {
              answerText = userAnswerIndex;
              console.log(`✅ Q${questionId}: Direct text match -> "${answerText}"`);
            } else {
              // Try to parse as index
              const parsedIndex = parseInt(userAnswerIndex);
              if (!isNaN(parsedIndex) && optionsArray[parsedIndex]) {
                answerText = optionsArray[parsedIndex];
                console.log(`✅ Q${questionId}: Parsed index ${parsedIndex} -> "${answerText}"`);
              } else {
                answerText = userAnswerIndex;
                console.log(`⚠️ Q${questionId}: Using raw string -> "${answerText}"`);
              }
            }
          } else {
            answerText = userAnswerIndex.toString();
            console.log(`⚠️ Q${questionId}: Converting to string -> "${answerText}"`);
          }
        } else {
          // No options array, use raw answer
          answerText = userAnswerIndex.toString();
          console.log(`⚠️ Q${questionId}: No options, using raw -> "${answerText}"`);
        }
        
        formattedAnswers[questionIdStr] = answerText;
        if (answerText && answerText !== '') {
          answeredCount++;
        }
      } else {
        formattedAnswers[questionIdStr] = '';
        console.log(`❌ Q${questionId}: Not answered`);
      }
    });
    
    console.log('📊 Submission Summary:');
    console.log(`- Total questions: ${questions.length}`);
    console.log(`- Answered questions: ${answeredCount}`);
    console.log(`- Unanswered questions: ${questions.length - answeredCount}`);
    console.log('- Final formatted answers:', formattedAnswers);
    
    if (answeredCount === 0) {
      console.warn('⚠️ WARNING: No questions were answered!');
      console.warn('This will result in 0% score');
    }
    
    // Submit using the enhanced API method
    const result = await videoListeningAPI.submitTest(attemptId, formattedAnswers, questions);
    
    console.log('✅ Submission successful:', result);
    console.log('🚀 === END VIDEO TEST SUBMISSION ===');
    
    return {
      ...result,
      submissionSummary: {
        totalQuestions: questions.length,
        answeredQuestions: answeredCount,
        unansweredQuestions: questions.length - answeredCount,
        formattedAnswers,
        rawAnswers: answers
      }
    };
    
  } catch (error) {
    console.error('❌ Video test submission failed:', error);
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    console.log('🚀 === END VIDEO TEST SUBMISSION (ERROR) ===');
    throw error;
  }
};

/**
 * Debug function to validate answer format before submission
 */
export const validateAnswersBeforeSubmission = (answers, questions) => {
  console.log('🔍 === ANSWER VALIDATION ===');
  
  const validation = {
    isValid: true,
    issues: [],
    summary: {
      totalQuestions: questions?.length || 0,
      answeredQuestions: 0,
      validAnswers: 0,
      invalidAnswers: 0
    }
  };
  
  if (!answers || typeof answers !== 'object') {
    validation.isValid = false;
    validation.issues.push('Answers object is missing or invalid');
    return validation;
  }
  
  if (!questions || !Array.isArray(questions)) {
    validation.isValid = false;
    validation.issues.push('Questions array is missing or invalid');
    return validation;
  }
  
  questions.forEach((question, index) => {
    const questionId = question.id || question.question_number || (index + 1);
    const userAnswer = answers[questionId];
    
    if (userAnswer !== undefined && userAnswer !== null && userAnswer !== '') {
      validation.summary.answeredQuestions++;
      
      // Check if answer is valid
      const optionsArray = question.options || question.choices || question.answers;
      if (optionsArray && Array.isArray(optionsArray)) {
        if (typeof userAnswer === 'number' && userAnswer >= 0 && userAnswer < optionsArray.length) {
          validation.summary.validAnswers++;
        } else if (typeof userAnswer === 'string' && optionsArray.includes(userAnswer)) {
          validation.summary.validAnswers++;
        } else {
          validation.summary.invalidAnswers++;
          validation.issues.push(`Q${questionId}: Invalid answer "${userAnswer}"`);
        }
      } else {
        // No options to validate against, assume valid
        validation.summary.validAnswers++;
      }
    }
  });
  
  if (validation.summary.answeredQuestions === 0) {
    validation.isValid = false;
    validation.issues.push('No questions were answered');
  }
  
  console.log('Validation result:', validation);
  console.log('🔍 === END VALIDATION ===');
  
  return validation;
};

/**
 * Get detailed answer mapping for debugging
 */
export const getAnswerMapping = (answers, questions) => {
  const mapping = [];
  
  if (!questions || !Array.isArray(questions)) {
    return mapping;
  }
  
  questions.forEach((question, index) => {
    const questionId = question.id || question.question_number || (index + 1);
    const userAnswerIndex = answers[questionId];
    const optionsArray = question.options || question.choices || question.answers;
    
    const mappingItem = {
      questionId,
      questionText: question.question,
      userAnswerIndex,
      userAnswerText: null,
      isAnswered: userAnswerIndex !== undefined && userAnswerIndex !== null && userAnswerIndex !== '',
      isValid: false,
      options: optionsArray || []
    };
    
    if (mappingItem.isAnswered && optionsArray && Array.isArray(optionsArray)) {
      if (typeof userAnswerIndex === 'number' && optionsArray[userAnswerIndex]) {
        mappingItem.userAnswerText = optionsArray[userAnswerIndex];
        mappingItem.isValid = true;
      } else if (typeof userAnswerIndex === 'string' && optionsArray.includes(userAnswerIndex)) {
        mappingItem.userAnswerText = userAnswerIndex;
        mappingItem.isValid = true;
      }
    }
    
    mapping.push(mappingItem);
  });
  
  return mapping;
};

export default {
  submitVideoTestAnswers,
  validateAnswersBeforeSubmission,
  getAnswerMapping
};