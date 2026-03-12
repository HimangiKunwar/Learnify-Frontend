// Video Test Helper Functions
// Utility functions to handle video listening test submissions

/**
 * Format answers for backend submission
 * Converts frontend answer format to backend expected format
 */
export const formatAnswersForSubmission = (answers, questions) => {
  const formattedAnswers = {};
  
  questions.forEach(question => {
    const questionId = question.id.toString();
    const userAnswer = answers[question.id];
    
    if (userAnswer !== undefined && userAnswer !== null) {
      // Convert option index to option text
      if (question.options && question.options[userAnswer]) {
        formattedAnswers[questionId] = question.options[userAnswer];
      } else {
        // For non-multiple choice questions, use the raw answer
        formattedAnswers[questionId] = userAnswer.toString();
      }
    } else {
      // Send empty string for unanswered questions
      formattedAnswers[questionId] = "";
    }
  });
  
  console.log('Formatted answers for submission:', formattedAnswers);
  return formattedAnswers;
};

/**
 * Submit video test answers to backend
 */
export const submitVideoTest = async (testAttemptId, answers, questions) => {
  try {
    const formattedAnswers = formatAnswersForSubmission(answers, questions);
    
    const response = await fetch('/api/questions/video-listening/submit/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: JSON.stringify({
        test_attempt_id: testAttemptId,
        answers: formattedAnswers
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const result = await response.json();
    console.log('Test submission result:', result);
    return result;
    
  } catch (error) {
    console.error('Error submitting video test:', error);
    throw error;
  }
};

/**
 * Debug function to check answer format
 */
export const debugAnswers = (answers, questions) => {
  console.log('=== ANSWER DEBUG ===');
  console.log('Raw answers state:', answers);
  
  questions.forEach(question => {
    const userAnswer = answers[question.id];
    console.log(`Question ${question.id}:`, {
      question: question.question_text || question.question,
      userAnswerIndex: userAnswer,
      userAnswerText: question.options ? question.options[userAnswer] : userAnswer,
      correctAnswer: question.correct_answer,
      isAnswered: userAnswer !== undefined && userAnswer !== null
    });
  });
  
  console.log('=== END DEBUG ===');
};