// Video Test Diagnostic Utility
// Use this to test and debug video listening test functionality

import { videoListeningAPI } from '../services/api.js';

/**
 * Test video listening API endpoints
 */
export const runVideoTestDiagnostic = async () => {
  console.log('🔧 === VIDEO TEST DIAGNOSTIC ===');
  
  const results = {
    apiEndpoints: {},
    sampleSubmission: null,
    recommendations: []
  };
  
  try {
    // Test 1: Check if we can get video categories
    console.log('📋 Testing: Get video categories...');
    try {
      const categories = await videoListeningAPI.getCategories();
      results.apiEndpoints.getCategories = { success: true, data: categories };
      console.log('✅ Categories endpoint working:', categories);
    } catch (error) {
      results.apiEndpoints.getCategories = { success: false, error: error.message };
      console.error('❌ Categories endpoint failed:', error);
    }
    
    // Test 2: Check if we can get videos
    console.log('📺 Testing: Get videos...');
    try {
      const videos = await videoListeningAPI.getVideos();
      results.apiEndpoints.getVideos = { success: true, data: videos };
      console.log('✅ Videos endpoint working:', videos);
    } catch (error) {
      results.apiEndpoints.getVideos = { success: false, error: error.message };
      console.error('❌ Videos endpoint failed:', error);
    }
    
    // Test 3: Check if we can get test history
    console.log('📚 Testing: Get test history...');
    try {
      const history = await videoListeningAPI.getHistory();
      results.apiEndpoints.getHistory = { success: true, data: history };
      console.log('✅ History endpoint working:', history);
    } catch (error) {
      results.apiEndpoints.getHistory = { success: false, error: error.message };
      console.error('❌ History endpoint failed:', error);
    }
    
    // Test 4: Simulate a test submission (without actually submitting)
    console.log('🧪 Testing: Simulate answer formatting...');
    const mockAnswers = { 1: 0, 2: 1, 3: 2 };
    const mockQuestions = [
      { id: 1, question: 'Test Q1?', options: ['Option A', 'Option B', 'Option C'] },
      { id: 2, question: 'Test Q2?', options: ['Choice 1', 'Choice 2', 'Choice 3'] },
      { id: 3, question: 'Test Q3?', options: ['Answer X', 'Answer Y', 'Answer Z'] }
    ];
    
    try {
      // Test the formatting logic without actually submitting
      const formattedAnswers = {};
      mockQuestions.forEach(question => {
        const questionId = question.id.toString();
        const userAnswerIndex = mockAnswers[question.id];
        
        if (userAnswerIndex !== undefined && question.options && question.options[userAnswerIndex]) {
          formattedAnswers[questionId] = question.options[userAnswerIndex];
        } else {
          formattedAnswers[questionId] = '';
        }
      });
      
      results.sampleSubmission = {
        success: true,
        mockAnswers,
        formattedAnswers,
        expectedFormat: 'Answers should be converted from indices to text'
      };
      
      console.log('✅ Answer formatting test passed:');
      console.log('  Raw answers:', mockAnswers);
      console.log('  Formatted answers:', formattedAnswers);
      
    } catch (error) {
      results.sampleSubmission = { success: false, error: error.message };
      console.error('❌ Answer formatting test failed:', error);
    }
    
  } catch (error) {
    console.error('❌ Diagnostic failed:', error);
  }
  
  // Generate recommendations
  const workingEndpoints = Object.values(results.apiEndpoints).filter(r => r.success).length;
  const totalEndpoints = Object.keys(results.apiEndpoints).length;
  
  if (workingEndpoints === 0) {
    results.recommendations.push('🚨 CRITICAL: No API endpoints are working. Check your API configuration and authentication.');
  } else if (workingEndpoints < totalEndpoints) {
    results.recommendations.push('⚠️ WARNING: Some API endpoints are not working. Check server logs for errors.');
  } else {
    results.recommendations.push('✅ All tested API endpoints are working correctly.');
  }
  
  if (results.sampleSubmission?.success) {
    results.recommendations.push('✅ Answer formatting logic is working correctly.');
  } else {
    results.recommendations.push('❌ Answer formatting has issues. Check the submission logic.');
  }
  
  // Check for common issues
  const authToken = localStorage.getItem('access_token') || localStorage.getItem('token');
  if (!authToken) {
    results.recommendations.push('🔑 WARNING: No authentication token found. User may need to log in.');
  }
  
  console.log('📊 === DIAGNOSTIC RESULTS ===');
  console.log('API Endpoints:', results.apiEndpoints);
  console.log('Sample Submission:', results.sampleSubmission);
  console.log('Recommendations:', results.recommendations);
  console.log('🔧 === END DIAGNOSTIC ===');
  
  return results;
};

/**
 * Quick test for answer submission format
 */
export const testAnswerFormat = (answers, questions) => {
  console.log('🧪 === ANSWER FORMAT TEST ===');
  console.log('Input answers:', answers);
  console.log('Input questions:', questions);
  
  if (!questions || !Array.isArray(questions)) {
    console.error('❌ Questions must be an array');
    return false;
  }
  
  if (!answers || typeof answers !== 'object') {
    console.error('❌ Answers must be an object');
    return false;
  }
  
  let hasValidAnswers = false;
  const formattedAnswers = {};
  
  questions.forEach(question => {
    const questionId = question.id || question.question_number;
    const userAnswer = answers[questionId];
    
    console.log(`Question ${questionId}:`, {
      userAnswer,
      hasOptions: !!question.options,
      optionsCount: question.options?.length
    });
    
    if (userAnswer !== undefined && userAnswer !== null && userAnswer !== '') {
      if (question.options && question.options[userAnswer]) {
        formattedAnswers[questionId] = question.options[userAnswer];
        hasValidAnswers = true;
        console.log(`✅ Q${questionId}: ${userAnswer} -> "${question.options[userAnswer]}"`);
      } else {
        formattedAnswers[questionId] = userAnswer.toString();
        console.log(`⚠️ Q${questionId}: Using raw answer -> "${userAnswer}"`);
      }
    } else {
      formattedAnswers[questionId] = '';
      console.log(`❌ Q${questionId}: Not answered`);
    }
  });
  
  console.log('Formatted answers:', formattedAnswers);
  console.log('Has valid answers:', hasValidAnswers);
  console.log('🧪 === END FORMAT TEST ===');
  
  return hasValidAnswers;
};

/**
 * Check API configuration
 */
export const checkApiConfig = () => {
  console.log('⚙️ === API CONFIG CHECK ===');
  
  const config = {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'https://learnifyadmin.degreewisdom.com',
    hasAuthToken: !!(localStorage.getItem('access_token') || localStorage.getItem('token')),
    authToken: localStorage.getItem('access_token') || localStorage.getItem('token'),
    endpoints: {
      videoListening: '/api/questions/video-listening/',
      submit: '/api/questions/video-listening/submit/',
      history: '/api/questions/video-listening/history/'
    }
  };
  
  console.log('API Configuration:', config);
  
  if (!config.hasAuthToken) {
    console.warn('⚠️ No authentication token found');
  }
  
  if (config.authToken) {
    try {
      const payload = JSON.parse(atob(config.authToken.split('.')[1]));      const exp = payload.exp * 1000;
      const isExpired = Date.now() >= exp;
      console.log('Token info:', { exp: new Date(exp), isExpired });
      if (isExpired) {
        console.warn('⚠️ Authentication token is expired');
      }
    } catch (e) {
      console.warn('⚠️ Could not parse authentication token');
    }
  }
  console.log('⚙️ === END CONFIG CHECK ===');
  return config;
};
export default {
  runVideoTestDiagnostic,
  testAnswerFormat,
  checkApiConfig
};