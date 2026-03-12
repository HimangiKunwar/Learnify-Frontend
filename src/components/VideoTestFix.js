// CRITICAL FIX for Video Listening Test Answer Submission
// Apply this logic to your video test component

// ❌ WRONG - This sends empty strings
const submitAnswersWrong = (answers, questions) => {
  const formattedAnswers = {};
  questions.forEach(q => {
    formattedAnswers[q.id] = ""; // This is the bug!
  });
  return formattedAnswers;
};

// ✅ CORRECT - This sends actual answer values
const submitAnswersCorrect = (answers, questions) => {
  const formattedAnswers = {};
  
  questions.forEach(question => {
    const questionId = question.id.toString(); // Ensure string ID
    const userAnswerIndex = answers[question.id]; // Get selected option index
    
    if (userAnswerIndex !== undefined && userAnswerIndex !== null) {
      // Convert option index to actual answer text
      if (question.options && question.options[userAnswerIndex]) {
        formattedAnswers[questionId] = question.options[userAnswerIndex];
      } else {
        formattedAnswers[questionId] = userAnswerIndex.toString();
      }
    } else {
      formattedAnswers[questionId] = ""; // Only empty if truly unanswered
    }
  });
  
  return formattedAnswers;
};

// Example of how to fix your submit function
const handleSubmitVideoTest = async (testAttemptId, answers, questions) => {
  try {
    // Debug: Check what we're about to send
    console.log('Original answers state:', answers);
    console.log('Questions:', questions);
    
    // Format answers correctly
    const formattedAnswers = submitAnswersCorrect(answers, questions);
    console.log('Formatted answers to send:', formattedAnswers);
    
    const response = await fetch('/api/questions/video-listening/submit/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('access_token')}`
      },
      body: JSON.stringify({
        test_attempt_id: testAttemptId,
        answers: formattedAnswers // This should contain actual answer values, not empty strings
      })
    });
    
    const result = await response.json();
    console.log('Submission result:', result);
    return result;
    
  } catch (error) {
    console.error('Submission error:', error);
    throw error;
  }
};

export { submitAnswersCorrect, handleSubmitVideoTest };