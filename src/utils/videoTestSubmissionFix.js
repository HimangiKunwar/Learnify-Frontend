// Video Test Submission Fix
// This utility ensures answers are properly formatted and submitted

/**
 * Fix for video test answer submission
 * Ensures user answers are properly stored and can be retrieved for results display
 */

// Get the API base URL
const getApiUrl = (endpoint) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://learnifyadmin.degreewisdom.com';
  return `${baseUrl}/api${endpoint}`;
};

// Get auth token
const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('access_token') || localStorage.getItem('token');
  }
  return null;
};

/**
 * Submit video test with proper answer formatting
 */
export const submitVideoTest = async (testAttemptId, answers, questions) => {
  try {
    console.log('🔍 Starting video test submission...');
    console.log('Test Attempt ID:', testAttemptId);
    console.log('Raw answers:', answers);
    console.log('Questions count:', questions?.length || 'Unknown');

    // CRITICAL FIX: Ensure answers are properly formatted
    const formattedAnswers = {};
    
    if (questions && Array.isArray(questions)) {
      questions.forEach(question => {
        const questionId = question.id || question.question_number;
        const questionIdStr = questionId.toString();
        const userAnswerIndex = answers[questionId];
        
        console.log(`Processing Q${questionId}:`, {
          userAnswerIndex,
          hasOptions: !!question.options,
          optionsLength: question.options?.length,
          questionType: typeof userAnswerIndex
        });
        
        if (userAnswerIndex !== undefined && userAnswerIndex !== null && userAnswerIndex !== '') {
          // Convert option index to actual answer text
          if (question.options && Array.isArray(question.options) && question.options[userAnswerIndex]) {
            formattedAnswers[questionIdStr] = question.options[userAnswerIndex];
            console.log(`✅ Q${questionId}: Index ${userAnswerIndex} -> "${question.options[userAnswerIndex]}"`);
          } else if (question.choices && Array.isArray(question.choices) && question.choices[userAnswerIndex]) {
            // Alternative field name for options
            formattedAnswers[questionIdStr] = question.choices[userAnswerIndex];
            console.log(`✅ Q${questionId}: Index ${userAnswerIndex} -> "${question.choices[userAnswerIndex]}"`);
          } else {
            // Fallback: use the index as string or the raw answer
            formattedAnswers[questionIdStr] = userAnswerIndex.toString();
            console.log(`⚠️ Q${questionId}: Using raw answer -> "${userAnswerIndex}"`);
          }
        } else {
          // Not answered - use empty string
          formattedAnswers[questionIdStr] = "";
          console.log(`❌ Q${questionId}: Not answered`);
        }
      });
    } else {
      // Fallback: format answers without question context
      console.log('⚠️ No questions provided, using raw answers');
      Object.keys(answers).forEach(questionId => {
        const answer = answers[questionId];
        const questionIdStr = questionId.toString();
        
        if (answer !== undefined && answer !== null && answer !== '') {
          formattedAnswers[questionIdStr] = answer.toString();
        } else {
          formattedAnswers[questionIdStr] = "";
        }
      });
    }

    console.log('📤 Final formatted answers for submission:', formattedAnswers);
    console.log('📤 Number of answered questions:', Object.values(formattedAnswers).filter(a => a !== "").length);

    // Submit to backend with proper payload structure
    const payload = {
      attempt_id: testAttemptId,  // Try both field names
      test_attempt_id: testAttemptId,
      answers: formattedAnswers
    };
    
    console.log('📤 Submitting payload:', payload);

    const response = await fetch(getApiUrl('/questions/video-listening/submit/'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify(payload)
    });

    console.log('📡 Response status:', response.status);
    console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Submission failed:', errorText);
      
      // Try to parse error as JSON for better debugging
      try {
        const errorJson = JSON.parse(errorText);
        console.error('❌ Parsed error:', errorJson);
      } catch (e) {
        console.error('❌ Raw error text:', errorText);
      }
      
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    const result = await response.json();
    console.log('✅ Submission successful:', result);

    // Return result with additional data for display
    return {
      ...result,
      submittedAnswers: formattedAnswers,
      rawAnswers: answers,
      questionsData: questions,
      success: true
    };

  } catch (error) {
    console.error('❌ Video test submission error:', error);
    console.error('❌ Error stack:', error.stack);
    throw error;
  }
};

/**
 * Get video test results with user answers
 */
export const getVideoTestResults = async (resultId) => {
  try {
    console.log('🔍 Fetching video test results for ID:', resultId);

    const response = await fetch(getApiUrl(`/questions/video-listening/results/${resultId}/`), {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch results`);
    }

    const results = await response.json();
    console.log('✅ Results fetched:', results);

    return results;

  } catch (error) {
    console.error('❌ Error fetching results:', error);
    throw error;
  }
};

/**
 * Format results for display with proper answer mapping
 */
export const formatResultsForDisplay = (results, questions) => {
  console.log('🎨 Formatting results for display...');
  console.log('Results:', results);
  console.log('Questions:', questions);

  const formattedResults = {
    ...results,
    questionsWithAnswers: questions.map(question => {
      const questionId = question.id.toString();
      
      // Get user answer from results
      const userAnswer = results.user_answers?.[questionId] || results.answers?.[questionId];
      
      // Get correct answer
      const correctAnswerIndex = question.correct_answer || question.answer;
      const correctAnswerText = question.options?.[correctAnswerIndex];

      console.log(`Q${question.id} formatting:`, {
        userAnswer,
        correctAnswerIndex,
        correctAnswerText,
        hasOptions: !!question.options
      });

      return {
        ...question,
        userAnswer: userAnswer || 'Not answered',
        correctAnswer: correctAnswerText || correctAnswerIndex,
        isCorrect: userAnswer === correctAnswerText,
        wasAnswered: userAnswer && userAnswer !== ""
      };
    })
  };

  console.log('✅ Formatted results:', formattedResults);
  return formattedResults;
};

/**
 * Debug function to check answer consistency
 */
export const debugAnswerFlow = (answers, questions, results = null) => {
  console.log('🐛 === ANSWER FLOW DEBUG ===');
  console.log('1. Raw answers from UI:', answers);
  
  questions.forEach(question => {
    const userAnswerIndex = answers[question.id];
    const userAnswerText = question.options?.[userAnswerIndex];
    const correctAnswerIndex = question.correct_answer || question.answer;
    const correctAnswerText = question.options?.[correctAnswerIndex];
    
    console.log(`Q${question.id}:`, {
      question: question.question,
      userIndex: userAnswerIndex,
      userText: userAnswerText,
      correctIndex: correctAnswerIndex,
      correctText: correctAnswerText,
      isAnswered: userAnswerIndex !== undefined && userAnswerIndex !== null
    });
  });

  if (results) {
    console.log('2. Results from backend:', results);
    console.log('3. User answers in results:', results.user_answers || results.answers);
  }
  
  console.log('🐛 === END DEBUG ===');
};

export default {
  submitVideoTest,
  getVideoTestResults,
  formatResultsForDisplay,
  debugAnswerFlow
};