// frontend/src/services/api.js
// Centralized API Configuration for Learnify Pro
// Improved version with token pre-check, retries, and robust fetch handling 🚀

// ============================================
// 🔧 BASE CONFIGURATION
// ============================================

const API_CONFIG = {
  // Environment-based API URL
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  API_PREFIX: '/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  DEBUG: process.env.NEXT_PUBLIC_DEBUG === 'true' || true, // toggle verbose logging
};

// ============================================
// 📍 ALL API ENDPOINTS
// ============================================

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login/',
    REGISTER: '/auth/register/',
    LOGOUT: '/auth/logout/',
    REFRESH_TOKEN: '/auth/token/refresh/',
    VERIFY_EMAIL: '/auth/verify-email/',
    FORGOT_PASSWORD: '/auth/forgot-password/',
    RESET_PASSWORD: '/auth/reset-password/',
    CHANGE_PASSWORD: '/auth/change-password/',
    USER_PROFILE: '/auth/profile/',
  },
  WRITING: {
    GET_PROMPT: '/questions/writing-prompt/',
    SUBMIT_TEST: '/questions/submit-writing/',
    GET_HISTORY: '/questions/writing-history/',
    GET_SUBMISSION: '/questions/writing-submission/:id/',
    DELETE_SUBMISSION: '/questions/writing-submission/:id/delete/',
  },
  READING: {
    GET_TEST: '/questions/reading-test/',
    SUBMIT_TEST: '/questions/submit-reading/',
    GET_HISTORY: '/questions/reading-history/',
    GET_RESULTS: '/questions/reading-results/:id/',
  },
  LISTENING: {
    GET_TEST: '/questions/listening/test/',
    SUBMIT_TEST: '/questions/listening/submit/',
    GET_HISTORY: '/questions/listening/history/',
    GET_RESULTS: '/questions/listening/results/:id/',
  },
  VIDEO_LISTENING: {
    GET_CATEGORIES: '/questions/video-listening/categories/',
    GET_VIDEOS: '/questions/video-listening/videos/',
    GET_VIDEO: '/questions/video-listening/video/:id/',
    GET_STATS: '/questions/video-listening/stats/',
    START_TEST: '/questions/video-listening/start/',
    SUBMIT_TEST: '/questions/video-listening/submit/',
    GET_HISTORY: '/questions/video-listening/history/',
  },
  MCQ: {
    GET_CATEGORIES: '/questions/categories/',
    GET_TEST: '/questions/test/',
    SUBMIT_TEST: '/questions/submit/',
    GET_RESULTS: '/questions/results/:id/',
    GET_HISTORY: '/questions/history/',
    GET_STATISTICS: '/questions/statistics/',
  },
  SPEAKING: {
    GET_PROMPT: '/questions/speaking/generate-prompt/',
    SUBMIT_RECORDING: '/questions/speaking/upload/',
    GET_HISTORY: '/questions/speaking/history/',
    GET_FEEDBACK: '/questions/speaking/results/:id/',
  },
  REVIEW: {
    GET_QUESTIONS: '/questions/review/',
    MARK_REVIEWED: '/questions/mark-reviewed/:id/',
    GET_WEAK_AREAS: '/questions/weak-areas/',
    GET_REVIEW_STATS: '/questions/review-stats/',
  },
  DASHBOARD: {
    GET_OVERVIEW: '/dashboard/overview/',
    GET_PROGRESS: '/dashboard/progress/',
    GET_ACHIEVEMENTS: '/dashboard/achievements/',
    GET_ACTIVITY: '/dashboard/activity/',
    GET_LEADERBOARD: '/dashboard/leaderboard/',
  },
  USER: {
    GET_PROFILE: '/users/profile/',
    UPDATE_PROFILE: '/users/profile/update/',
    UPLOAD_AVATAR: '/users/avatar/upload/',
    GET_PREFERENCES: '/users/preferences/',
    UPDATE_PREFERENCES: '/users/preferences/update/',
  },
  TEST_HISTORY: {
    GET_ALL: '/questions/history/',
    GET_STATISTICS: '/questions/history/statistics/',
    SAVE_RESULT: '/questions/history/',
    DELETE_RECORD: '/questions/history/:id/',
    CLEAR_ALL: '/questions/history/clear_all/',
  },
  // ============================================
  // 📊 PRE-ASSESSMENT ENDPOINTS (NEW)
  // ============================================
  PRE_ASSESSMENT: {
    GET_STATUS: '/questions/pre-assessment/status/',
    GET_TEST: '/questions/pre-assessment/test/',
    SUBMIT: '/questions/pre-assessment/submit/',
    RETAKE: '/questions/pre-assessment/retake/',
    // Individual skill results
    SAVE_SKILL_RESULT: '/questions/pre-assessment/skill/save/',
    GET_RESULTS: '/questions/pre-assessment/results/',
    GET_PROGRESS: '/questions/pre-assessment/progress/',
    RESET: '/questions/pre-assessment/reset/',
  },
  VOCABULARY: {
    GET_LIST: '/questions/vocabulary/list/',
    GET_CATEGORIES: '/questions/vocabulary/categories/',
    GENERATE: '/questions/vocabulary/generate/',
    GET_WORD: '/questions/vocabulary/:id/',
    TOGGLE_LEARNED: '/questions/vocabulary/:id/toggle-learned/',
    TOGGLE_FAVORITE: '/questions/vocabulary/:id/toggle-favorite/',
    DELETE_WORD: '/questions/vocabulary/:id/delete/',
    BULK_DELETE: '/questions/vocabulary/bulk-delete/',
  },
  // ============================================
  // 🗣️ EVERYDAY ENGLISH ENDPOINTS
  // ============================================
  EVERYDAY_ENGLISH: {
    // Choices & Configuration
    GET_CHOICES: '/everyday-english/choices/',
    
    // Dashboard & Progress
    GET_DASHBOARD: '/everyday-english/dashboard/',
    GET_BOOKMARKS: '/everyday-english/bookmarks/',
    
    // Idioms
    IDIOMS: {
      LIST: '/everyday-english/idioms/',
      DETAIL: '/everyday-english/idioms/:id/',
      BY_LEVEL: '/everyday-english/idioms/by_level/:level/',
      MARK_VIEWED: '/everyday-english/idioms/:id/mark_viewed/',
      MARK_MASTERED: '/everyday-english/idioms/:id/mark_mastered/',
      TOGGLE_BOOKMARK: '/everyday-english/idioms/:id/toggle_bookmark/',
      GENERATE_AUDIO: '/everyday-english/idioms/:id/generate_audio/',
    },
    
    // Proverbs
    PROVERBS: {
      LIST: '/everyday-english/proverbs/',
      DETAIL: '/everyday-english/proverbs/:id/',
      BY_LEVEL: '/everyday-english/proverbs/by_level/:level/',
      MARK_VIEWED: '/everyday-english/proverbs/:id/mark_viewed/',
      MARK_MASTERED: '/everyday-english/proverbs/:id/mark_mastered/',
      TOGGLE_BOOKMARK: '/everyday-english/proverbs/:id/toggle_bookmark/',
      GENERATE_AUDIO: '/everyday-english/proverbs/:id/generate_audio/',
    },
    
    // Collocations
    COLLOCATIONS: {
      LIST: '/everyday-english/collocations/',
      DETAIL: '/everyday-english/collocations/:id/',
      BY_LEVEL: '/everyday-english/collocations/by_level/:level/',
      BY_BASE_WORD: '/everyday-english/collocations/by_base_word/:word/',
      BASE_WORDS: '/everyday-english/collocations/base_words/',
      MARK_VIEWED: '/everyday-english/collocations/:id/mark_viewed/',
      MARK_MASTERED: '/everyday-english/collocations/:id/mark_mastered/',
      TOGGLE_BOOKMARK: '/everyday-english/collocations/:id/toggle_bookmark/',
      GENERATE_AUDIO: '/everyday-english/collocations/:id/generate_audio/',
    },
    
    // Daily-Use Sentences
    DAILY_SENTENCES: {
      LIST: '/everyday-english/daily-sentences/',
      DETAIL: '/everyday-english/daily-sentences/:id/',
      BY_LEVEL: '/everyday-english/daily-sentences/by_level/:level/',
      BY_SITUATION: '/everyday-english/daily-sentences/by_situation/:situation/',
      SITUATIONS: '/everyday-english/daily-sentences/situations/',
      MARK_VIEWED: '/everyday-english/daily-sentences/:id/mark_viewed/',
      MARK_MASTERED: '/everyday-english/daily-sentences/:id/mark_mastered/',
      TOGGLE_BOOKMARK: '/everyday-english/daily-sentences/:id/toggle_bookmark/',
      GENERATE_AUDIO: '/everyday-english/daily-sentences/:id/generate_audio/',
    },
    
    // Practice
    PRACTICE: {
      START: '/everyday-english/practice/start/',
      SUBMIT: '/everyday-english/practice/submit/',
      CHECK_ANSWER: '/everyday-english/questions/:id/check_answer/',
    },
  },
};

// ============================================
// 🛠️ HELPER FUNCTIONS
// ============================================

export const getFullUrl = (endpoint) => {
  const base = API_CONFIG.BASE_URL.replace(/\/+$/, '');
  const prefix = API_CONFIG.API_PREFIX.replace(/^\/+/, '');
  const ep = endpoint.replace(/^\/+/, '');
  return `${base}/${prefix}/${ep}`;
};

export const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('access_token') || localStorage.getItem('token');
  }
  return null;
};

export const getRefreshToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('refresh_token');
  }
  return null;
};

export const setAuthToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('access_token', token);
  }
};

export const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp * 1000;
    return Date.now() >= exp;
  } catch {
    return true;
  }
};

export const refreshAccessToken = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    console.error('❌ No refresh token available');
    return null;
  }
  try {
    // Use the same proxy URL pattern as other requests
    const url = `${API_CONFIG.BASE_URL}${API_CONFIG.API_PREFIX}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken })
    });
    if (response.ok) {
      const data = await response.json();
      setAuthToken(data.access);
      console.log('✅ Token refreshed');
      return data.access;
    } else {
      console.error('❌ Token refresh failed');
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      return null;
    }
  } catch (err) {
    console.error('❌ Token refresh error:', err);
    return null;
  }
};

const getHeaders = (includeAuth = true, isFormData = false) => {
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (includeAuth) {
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const replaceUrlParams = (endpoint, params = {}) => {
  let url = endpoint;
  Object.keys(params).forEach(key => {
    url = url.replace(`:${key}`, params[key]);
  });
  return url;
};

const buildUrlWithParams = (endpoint, queryParams = {}) => {
  const url = new URL(getFullUrl(endpoint));
  Object.keys(queryParams).forEach(key => {
    if (queryParams[key] !== undefined && queryParams[key] !== null && queryParams[key] !== '') {
      url.searchParams.append(key, queryParams[key]);
    }
  });
  return url.toString();
};

const handleApiError = (error, endpoint) => {
  console.error(`❌ API Error [${endpoint}]:`, error);
  if (!error.response) {
    return { success: false, error: 'Network error', code: 'NETWORK_ERROR' };
  }
  const status = error.response?.status;
  const data = error.response?.data;
  switch (status) {
    case 400: return { success: false, error: data?.error || data?.detail || 'Invalid request', details: data, code: 'BAD_REQUEST' };
    case 401: return { success: false, error: data?.error || data?.detail || 'Invalid credentials', code: 'UNAUTHORIZED' };
    case 403: return { success: false, error: 'Access denied', code: 'FORBIDDEN' };
    case 404: return { success: false, error: 'Resource not found', code: 'NOT_FOUND' };
    case 500: return { success: false, error: 'Server error', code: 'SERVER_ERROR' };
    default: return { success: false, error: data?.error || data?.detail || 'Unknown error', details: data, code: 'UNKNOWN_ERROR' };
  }
};

// ============================================
// 🌐 FETCH WITH RETRY & TIMEOUT
// ============================================

const fetchWithRetry = async (url, options, attempts = API_CONFIG.RETRY_ATTEMPTS, delay = API_CONFIG.RETRY_DELAY) => {
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), options.signal?.timeout || API_CONFIG.TIMEOUT);
      const response = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);
      return response;
    } catch (err) {
      if (i < attempts - 1) {
        await new Promise(r => setTimeout(r, delay));
      } else {
        throw err;
      }
    }
  }
};

// ============================================
// ⚡ GENERIC API REQUEST
// ============================================

const apiRequest = async (method, endpoint, options = {}) => {
  const { data = null, params = {}, queryParams = {}, includeAuth = true, isFormData = false } = options;

  try {
    const processedEndpoint = replaceUrlParams(endpoint, params);
    
    // Build URL using local proxy instead of getFullUrl
    let url;
    if (Object.keys(queryParams).length) {
      const baseUrl = `${API_CONFIG.BASE_URL}${API_CONFIG.API_PREFIX}${processedEndpoint}`;
      const urlObj = new URL(baseUrl);
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] !== undefined && queryParams[key] !== null && queryParams[key] !== '') {
          urlObj.searchParams.append(key, queryParams[key]);
        }
      });
      url = urlObj.toString();
    } else {
      url = `${API_CONFIG.BASE_URL}${API_CONFIG.API_PREFIX}${processedEndpoint}`;
    }

    console.log('🔍 Final URL being called:', url); // Debug log

    // Refresh token preemptively if expired (only if auth is required)
    if (includeAuth && isTokenExpired(getAuthToken())) {
      console.log('🔄 Token expired, refreshing...');
      await refreshAccessToken();
    }

    const fetchOptions = {
      method,
      headers: getHeaders(includeAuth, isFormData),
    };

    if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
      fetchOptions.body = isFormData ? data : JSON.stringify(data);
    }

    API_CONFIG.DEBUG && console.log(`📡 API Request: ${method} ${processedEndpoint}`);
    let response = await fetchWithRetry(url, fetchOptions);

    // If 401 and auth was included, try refresh once
    if (response.status === 401 && includeAuth) {
      console.log('🔄 Token expired, refreshing...');
      const newToken = await refreshAccessToken();
      if (newToken) {
        fetchOptions.headers['Authorization'] = `Bearer ${newToken}`;
        response = await fetchWithRetry(url, fetchOptions);
      } else {
        throw { response: { status: 401, data: { error: 'Session expired' } } };
      }
    }

    const responseData = await response.json();
    if (!response.ok) throw { response: { status: response.status, data: responseData } };

    API_CONFIG.DEBUG && console.log(`✅ API Success: ${method} ${processedEndpoint}`);
    return { success: true, data: responseData, status: response.status };

  } catch (error) {
    return handleApiError(error, endpoint);
  }
};

// ============================================
// ✅ EXPORT HTTP METHODS
// ============================================

export const apiGet = (endpoint, options) => apiRequest('GET', endpoint, options);
export const apiPost = (endpoint, data, options) => apiRequest('POST', endpoint, { ...options, data });
export const apiPut = (endpoint, data, options) => apiRequest('PUT', endpoint, { ...options, data });
export const apiPatch = (endpoint, data, options) => apiRequest('PATCH', endpoint, { ...options, data });
export const apiDelete = (endpoint, options) => apiRequest('DELETE', endpoint, options);

// ============================================
// 🔐 AUTH API
// ============================================

export const authAPI = {
  login: (email, password) => {
    console.log('🔑 authAPI.login called with:', email);
    return apiPost(API_ENDPOINTS.AUTH.LOGIN, { email, password }, { includeAuth: false });
  },
  
  register: (userData) => {
    return apiPost(API_ENDPOINTS.AUTH.REGISTER, userData, { includeAuth: false });
  },
  
  logout: () => {
    return apiPost(API_ENDPOINTS.AUTH.LOGOUT, {});
  },
  
  refreshToken: () => {
    return refreshAccessToken();
  },
  
  verifyEmail: (token) => {
    return apiPost(API_ENDPOINTS.AUTH.VERIFY_EMAIL, { token }, { includeAuth: false });
  },
  
  forgotPassword: (email) => {
    return apiPost(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email }, { includeAuth: false });
  },
  
  resetPassword: (token, password, confirmPassword) => {
    return apiPost(API_ENDPOINTS.AUTH.RESET_PASSWORD, { 
      token, 
      password, 
      confirm_password: confirmPassword 
    }, { includeAuth: false });
  },
  
  changePassword: (oldPassword, newPassword) => {
    return apiPost(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, { 
      old_password: oldPassword, 
      new_password: newPassword 
    });
  },
  
  getProfile: () => {
    return apiGet(API_ENDPOINTS.AUTH.USER_PROFILE);
  },
  
  // Helper to clear all auth data
  clearAuth: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
    }
  },
  
  // Check if user is authenticated
  isAuthenticated: () => {
    const token = getAuthToken();
    return token && !isTokenExpired(token);
  }
};

// ============================================
// ✍️ WRITING API
// ============================================

export const writingAPI = {
  getPrompt: (taskType = 'task2', difficulty = null) => {
    const queryParams = { task_type: taskType };
    if (difficulty) queryParams.difficulty = difficulty;
    return apiGet(API_ENDPOINTS.WRITING.GET_PROMPT, { queryParams });
  },
  
  submitTest: (submissionData) => {
    return apiPost(API_ENDPOINTS.WRITING.SUBMIT_TEST, submissionData);
  },
  
  getHistory: (page = 1, limit = 10) => {
    return apiGet(API_ENDPOINTS.WRITING.GET_HISTORY, { queryParams: { page, limit } });
  },
  
  getSubmission: (id) => {
    return apiGet(API_ENDPOINTS.WRITING.GET_SUBMISSION, { params: { id } });
  },
  
  deleteSubmission: (id) => {
    return apiDelete(API_ENDPOINTS.WRITING.DELETE_SUBMISSION, { params: { id } });
  }
};

// ============================================
// 📖 READING API
// ============================================

export const readingAPI = {
  getTest: (difficulty = null, passageType = null) => {
    const queryParams = {};
    if (difficulty) queryParams.difficulty = difficulty;
    if (passageType) queryParams.passage_type = passageType;
    return apiGet(API_ENDPOINTS.READING.GET_TEST, { queryParams });
  },
  
  submitTest: (submissionData) => {
    return apiPost(API_ENDPOINTS.READING.SUBMIT_TEST, submissionData);
  },
  
  getHistory: (page = 1, limit = 10) => {
    return apiGet(API_ENDPOINTS.READING.GET_HISTORY, { queryParams: { page, limit } });
  },
  
  getResults: (id) => {
    return apiGet(API_ENDPOINTS.READING.GET_RESULTS, { params: { id } });
  }
};

// ============================================
// 🎧 LISTENING API
// ============================================

export const listeningAPI = {
  getTest: (difficulty = null, testType = null) => {
    const queryParams = {};
    if (difficulty) queryParams.difficulty = difficulty;
    if (testType) queryParams.test_type = testType;
    return apiGet(API_ENDPOINTS.LISTENING.GET_TEST, { queryParams });
  },
  
  submitTest: (submissionData) => {
    return apiPost(API_ENDPOINTS.LISTENING.SUBMIT_TEST, submissionData);
  },
  
  getHistory: (page = 1, limit = 10) => {
    return apiGet(API_ENDPOINTS.LISTENING.GET_HISTORY, { queryParams: { page, limit } });
  },
  
  getResults: (id) => {
    return apiGet(API_ENDPOINTS.LISTENING.GET_RESULTS, { params: { id } });
  }
};

// ============================================
// 📺 VIDEO LISTENING API
// ============================================

export const VIDEO_LISTENING_CONFIG = {
  QUESTIONS_PER_DIFFICULTY: 50,
  TOTAL_QUESTIONS_PER_VIDEO: 150,
  QUESTIONS_PER_TEST: 10,
  DIFFICULTIES: ['easy', 'medium', 'hard'],
  MIXED_DISTRIBUTION: { easy: 4, medium: 3, hard: 3 }
};

export const videoListeningAPI = {
  getConfig: () => VIDEO_LISTENING_CONFIG,
  
  getCategories: () => {
    return apiGet(API_ENDPOINTS.VIDEO_LISTENING.GET_CATEGORIES);
  },
  
  getVideos: (category = null, difficulty = null, page = 1, accent = null, search = null) => {
    const queryParams = { page };
    if (category) queryParams.category = category;
    if (difficulty) queryParams.difficulty = difficulty;
    if (accent) queryParams.accent = accent;
    if (search) queryParams.search = search;
    return apiGet(API_ENDPOINTS.VIDEO_LISTENING.GET_VIDEOS, { queryParams });
  },
  
  getVideo: (id) => {
    return apiGet(API_ENDPOINTS.VIDEO_LISTENING.GET_VIDEO, { params: { id } });
  },
  
  getStats: () => {
    return apiGet(API_ENDPOINTS.VIDEO_LISTENING.GET_STATS);
  },
  
  startTest: (videoId, difficulty = null, numQuestions = VIDEO_LISTENING_CONFIG.QUESTIONS_PER_TEST) => {
    const requestData = {
      video_id: videoId,
      confirm_watched: true,
      num_questions: numQuestions,
      shuffle: true
    };
    
    if (difficulty) {
      requestData.difficulty = difficulty;
    }
    
    console.log('📤 Starting video test with:', {
      ...requestData,
      note: `Selecting ${numQuestions} random questions from ${difficulty ? '50 ' + difficulty : '150 mixed'} question pool`
    });
    
    return apiPost(API_ENDPOINTS.VIDEO_LISTENING.START_TEST, requestData);
  },
  
  submitTest: (attemptId, answers, timeTaken = null) => {
    const requestData = {
      attempt_id: attemptId,
      answers: answers
    };
    if (timeTaken) requestData.time_taken = timeTaken;
    return apiPost(API_ENDPOINTS.VIDEO_LISTENING.SUBMIT_TEST, requestData);
  },
  
  getHistory: (page = 1, limit = 10) => {
    return apiGet(API_ENDPOINTS.VIDEO_LISTENING.GET_HISTORY, { queryParams: { page, limit } });
  }
};

// ============================================
// 📝 MCQ API
// ============================================

export const mcqAPI = {
  getCategories: () => {
    return apiGet(API_ENDPOINTS.MCQ.GET_CATEGORIES);
  },
  
  getTest: (category = null, difficulty = null, count = 10) => {
    const queryParams = { count };
    if (category) queryParams.category = category;
    if (difficulty) queryParams.difficulty = difficulty;
    return apiGet(API_ENDPOINTS.MCQ.GET_TEST, { queryParams });
  },
  
  submitTest: (submissionData) => {
    return apiPost(API_ENDPOINTS.MCQ.SUBMIT_TEST, submissionData);
  },
  
  getResults: (id) => {
    return apiGet(API_ENDPOINTS.MCQ.GET_RESULTS, { params: { id } });
  },
  
  getHistory: (page = 1, limit = 10) => {
    return apiGet(API_ENDPOINTS.MCQ.GET_HISTORY, { queryParams: { page, limit } });
  },
  
  getStatistics: () => {
    return apiGet(API_ENDPOINTS.MCQ.GET_STATISTICS);
  }
};

// ============================================
// 🎤 SPEAKING API
// ============================================

export const speakingAPI = {
  getPrompt: (taskType = null, topic = null) => {
    const queryParams = {};
    if (taskType) queryParams.task_type = taskType;
    if (topic) queryParams.topic = topic;
    return apiGet(API_ENDPOINTS.SPEAKING.GET_PROMPT, { queryParams });
  },
  
  submitRecording: (formData) => {
    return apiPost(API_ENDPOINTS.SPEAKING.SUBMIT_RECORDING, formData, { isFormData: true });
  },
  
  getHistory: (page = 1, limit = 10) => {
    return apiGet(API_ENDPOINTS.SPEAKING.GET_HISTORY, { queryParams: { page, limit } });
  },
  
  getFeedback: (id) => {
    return apiGet(API_ENDPOINTS.SPEAKING.GET_FEEDBACK, { params: { id } });
  }
};

// ============================================
// 📊 DASHBOARD API
// ============================================

export const dashboardAPI = {
  getOverview: () => {
    return apiGet(API_ENDPOINTS.DASHBOARD.GET_OVERVIEW);
  },
  
  getProgress: (period = 'week') => {
    return apiGet(API_ENDPOINTS.DASHBOARD.GET_PROGRESS, { queryParams: { period } });
  },
  
  getAchievements: () => {
    return apiGet(API_ENDPOINTS.DASHBOARD.GET_ACHIEVEMENTS);
  },
  
  getActivity: (page = 1, limit = 20) => {
    return apiGet(API_ENDPOINTS.DASHBOARD.GET_ACTIVITY, { queryParams: { page, limit } });
  },
  
  getLeaderboard: (period = 'week', limit = 10) => {
    return apiGet(API_ENDPOINTS.DASHBOARD.GET_LEADERBOARD, { queryParams: { period, limit } });
  }
};

// ============================================
// 👤 USER API
// ============================================

export const userAPI = {
  getProfile: () => {
    return apiGet(API_ENDPOINTS.USER.GET_PROFILE);
  },
  
  updateProfile: (profileData) => {
    return apiPut(API_ENDPOINTS.USER.UPDATE_PROFILE, profileData);
  },
  
  uploadAvatar: (formData) => {
    return apiPost(API_ENDPOINTS.USER.UPLOAD_AVATAR, formData, { isFormData: true });
  },
  
  getPreferences: () => {
    return apiGet(API_ENDPOINTS.USER.GET_PREFERENCES);
  },
  
  updatePreferences: (preferences) => {
    return apiPut(API_ENDPOINTS.USER.UPDATE_PREFERENCES, preferences);
  }
};

// ============================================
// 📚 TEST HISTORY API
// ============================================

export const testHistoryAPI = {
  getAll: (testType = null, page = 1, limit = 20) => {
    const queryParams = { page, limit };
    if (testType) queryParams.test_type = testType;
    return apiGet(API_ENDPOINTS.TEST_HISTORY.GET_ALL, { queryParams });
  },
  
  getStatistics: () => {
    return apiGet(API_ENDPOINTS.TEST_HISTORY.GET_STATISTICS);
  },
  
  saveResult: (resultData) => {
    return apiPost(API_ENDPOINTS.TEST_HISTORY.SAVE_RESULT, resultData);
  },
  
  deleteRecord: (id) => {
    return apiDelete(API_ENDPOINTS.TEST_HISTORY.DELETE_RECORD, { params: { id } });
  },
  
  clearAll: () => {
    return apiDelete(API_ENDPOINTS.TEST_HISTORY.CLEAR_ALL);
  }
};

// ============================================
// 📊 PRE-ASSESSMENT API (NEW)
// ============================================

export const preAssessmentAPI = {
  /**
   * Get pre-assessment status for current user
   */
  getStatus: () => {
    return apiGet(API_ENDPOINTS.PRE_ASSESSMENT.GET_STATUS);
  },
  
  /**
   * Get pre-assessment test questions
   */
  getTest: () => {
    return apiGet(API_ENDPOINTS.PRE_ASSESSMENT.GET_TEST);
  },
  
  /**
   * Submit pre-assessment answers
   */
  submit: (data) => {
    return apiPost(API_ENDPOINTS.PRE_ASSESSMENT.SUBMIT, data);
  },
  
  /**
   * Allow user to retake pre-assessment
   */
  retake: () => {
    return apiPost(API_ENDPOINTS.PRE_ASSESSMENT.RETAKE);
  },
  
  /**
   * Save individual skill result (reading, writing, speaking, etc.)
   * @param {Object} data - { skill_type, score, total_questions, correct_answers, time_spent, metrics, detailed_results, feedback }
   */
  saveSkillResult: (data) => {
    return apiPost(API_ENDPOINTS.PRE_ASSESSMENT.SAVE_SKILL_RESULT, data);
  },
  
  /**
   * Get all pre-assessment results for results page
   */
  getResults: () => {
    return apiGet(API_ENDPOINTS.PRE_ASSESSMENT.GET_RESULTS);
  },
  
  /**
   * Get pre-assessment progress (which skills completed)
   */
  getProgress: () => {
    return apiGet(API_ENDPOINTS.PRE_ASSESSMENT.GET_PROGRESS);
  },
  
  /**
   * Reset all pre-assessment results
   */
  reset: () => {
    return apiPost(API_ENDPOINTS.PRE_ASSESSMENT.RESET);
  }
};

// ============================================
// 📖 VOCABULARY API
// ============================================

export const vocabularyAPI = {
  getList: (filters = {}) => {
    return apiGet(API_ENDPOINTS.VOCABULARY.GET_LIST, { queryParams: filters });
  },
  
  getCategories: () => {
    return apiGet(API_ENDPOINTS.VOCABULARY.GET_CATEGORIES);
  },
  
  generate: (topic, count = 10, difficulty = 'intermediate') => {
    return apiPost(API_ENDPOINTS.VOCABULARY.GENERATE, { topic, count, difficulty });
  },
  
  getWord: (id) => {
    return apiGet(API_ENDPOINTS.VOCABULARY.GET_WORD, { params: { id } });
  },
  
  toggleLearned: (id) => {
    return apiPost(API_ENDPOINTS.VOCABULARY.TOGGLE_LEARNED, {}, { params: { id } });
  },
  
  toggleFavorite: (id) => {
    return apiPost(API_ENDPOINTS.VOCABULARY.TOGGLE_FAVORITE, {}, { params: { id } });
  },
  
  deleteWord: (id) => {
    return apiDelete(API_ENDPOINTS.VOCABULARY.DELETE_WORD, { params: { id } });
  },
  
  bulkDelete: (ids) => {
    return apiPost(API_ENDPOINTS.VOCABULARY.BULK_DELETE, { ids });
  }
};

// ============================================
// 🔄 REVIEW API
// ============================================

export const reviewAPI = {
  getQuestions: (filters = {}) => {
    return apiGet(API_ENDPOINTS.REVIEW.GET_QUESTIONS, { queryParams: filters });
  },
  
  markReviewed: (id) => {
    return apiPost(API_ENDPOINTS.REVIEW.MARK_REVIEWED, {}, { params: { id } });
  },
  
  getWeakAreas: () => {
    return apiGet(API_ENDPOINTS.REVIEW.GET_WEAK_AREAS);
  },
  
  getStats: () => {
    return apiGet(API_ENDPOINTS.REVIEW.GET_REVIEW_STATS);
  }
};

// ============================================
// 🗣️ EVERYDAY ENGLISH API
// ============================================

export const EVERYDAY_ENGLISH_CONFIG = {
  LEVELS: ['basic', 'intermediate', 'advanced'],
  CATEGORIES: ['idioms', 'proverbs', 'collocations', 'daily_use'],
  QUESTIONS_PER_PRACTICE: 10,
  FORMALITY_LEVELS: ['very_informal', 'informal', 'neutral', 'formal', 'very_formal'],
  SITUATIONS: [
    'home', 'work', 'social', 'phone', 'public', 'shopping', 'travel',
    'restaurant', 'healthcare', 'education', 'polite_requests', 'apologies',
    'agreement', 'emotions', 'opinions', 'small_talk', 'emergencies',
    'technology', 'banking', 'complaints'
  ]
};

export const everydayEnglishAPI = {
  // Configuration
  getConfig: () => EVERYDAY_ENGLISH_CONFIG,
  
  // ==========================================
  // Choices & Configuration
  // ==========================================
  getChoices: () => {
    return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.GET_CHOICES);
  },
  
  // ==========================================
  // Dashboard & Progress
  // ==========================================
  getDashboard: () => {
    return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.GET_DASHBOARD);
  },
  
  getBookmarks: (level = null, category = null) => {
    const queryParams = {};
    if (level) queryParams.level = level;
    if (category) queryParams.category = category;
    return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.GET_BOOKMARKS, { queryParams });
  },
  
  // ==========================================
  // Idioms
  // ==========================================
  idioms: {
    getList: (params = {}) => {
      const queryParams = {};
      if (params.level) queryParams.level = params.level;
      if (params.search) queryParams.search = params.search;
      if (params.page) queryParams.page = params.page;
      if (params.page_size) queryParams.page_size = params.page_size;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.LIST, { queryParams });
    },
    
    getByLevel: (level, page = 1) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.BY_LEVEL, { 
        params: { level },
        queryParams: { page }
      });
    },
    
    getDetail: (id) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.DETAIL, { params: { id } });
    },
    
    markViewed: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.MARK_VIEWED, {}, { params: { id } });
    },
    
    markMastered: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.MARK_MASTERED, {}, { params: { id } });
    },
    
    toggleBookmark: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.TOGGLE_BOOKMARK, {}, { params: { id } });
    },
    
    generateAudio: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.IDIOMS.GENERATE_AUDIO, {}, { params: { id } });
    }
  },
  
  // ==========================================
  // Proverbs
  // ==========================================
  proverbs: {
    getList: (params = {}) => {
      const queryParams = {};
      if (params.level) queryParams.level = params.level;
      if (params.search) queryParams.search = params.search;
      if (params.page) queryParams.page = params.page;
      if (params.page_size) queryParams.page_size = params.page_size;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.LIST, { queryParams });
    },
    
    getByLevel: (level, page = 1) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.BY_LEVEL, { 
        params: { level },
        queryParams: { page }
      });
    },
    
    getDetail: (id) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.DETAIL, { params: { id } });
    },
    
    markViewed: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.MARK_VIEWED, {}, { params: { id } });
    },
    
    markMastered: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.MARK_MASTERED, {}, { params: { id } });
    },
    
    toggleBookmark: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.TOGGLE_BOOKMARK, {}, { params: { id } });
    },
    
    generateAudio: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PROVERBS.GENERATE_AUDIO, {}, { params: { id } });
    }
  },
  
  // ==========================================
  // Collocations
  // ==========================================
  collocations: {
    getList: (params = {}) => {
      const queryParams = {};
      if (params.level) queryParams.level = params.level;
      if (params.base_word) queryParams.base_word = params.base_word;
      if (params.search) queryParams.search = params.search;
      if (params.page) queryParams.page = params.page;
      if (params.page_size) queryParams.page_size = params.page_size;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.LIST, { queryParams });
    },
    
    getByLevel: (level, page = 1) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.BY_LEVEL, { 
        params: { level },
        queryParams: { page }
      });
    },
    
    getByBaseWord: (word) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.BY_BASE_WORD, { 
        params: { word } 
      });
    },
    
    getBaseWords: (level = null) => {
      const queryParams = {};
      if (level) queryParams.level = level;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.BASE_WORDS, { queryParams });
    },
    
    getDetail: (id) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.DETAIL, { params: { id } });
    },
    
    markViewed: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.MARK_VIEWED, {}, { params: { id } });
    },
    
    markMastered: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.MARK_MASTERED, {}, { params: { id } });
    },
    
    toggleBookmark: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.TOGGLE_BOOKMARK, {}, { params: { id } });
    },
    
    generateAudio: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.COLLOCATIONS.GENERATE_AUDIO, {}, { params: { id } });
    }
  },
  
  // ==========================================
  // Daily-Use Sentences
  // ==========================================
  dailySentences: {
    getList: (params = {}) => {
      const queryParams = {};
      if (params.level) queryParams.level = params.level;
      if (params.situation) queryParams.situation = params.situation;
      if (params.formality) queryParams.formality = params.formality;
      if (params.search) queryParams.search = params.search;
      if (params.page) queryParams.page = params.page;
      if (params.page_size) queryParams.page_size = params.page_size;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.LIST, { queryParams });
    },
    
    getByLevel: (level, page = 1) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.BY_LEVEL, { 
        params: { level },
        queryParams: { page }
      });
    },
    
    getBySituation: (situation, level = null) => {
      const queryParams = {};
      if (level) queryParams.level = level;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.BY_SITUATION, { 
        params: { situation },
        queryParams
      });
    },
    
    getSituations: (level = null) => {
      const queryParams = {};
      if (level) queryParams.level = level;
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.SITUATIONS, { queryParams });
    },
    
    getDetail: (id) => {
      return apiGet(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.DETAIL, { params: { id } });
    },
    
    markViewed: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.MARK_VIEWED, {}, { params: { id } });
    },
    
    markMastered: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.MARK_MASTERED, {}, { params: { id } });
    },
    
    toggleBookmark: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.TOGGLE_BOOKMARK, {}, { params: { id } });
    },
    
    generateAudio: (id) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.DAILY_SENTENCES.GENERATE_AUDIO, {}, { params: { id } });
    }
  },
  
  // ==========================================
  // Practice
  // ==========================================
  practice: {
    start: (level, category, questionCount = 10, includeAiQuestions = true) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PRACTICE.START, {
        level,
        category,
        question_count: questionCount,
        include_ai_questions: includeAiQuestions
      });
    },
    
    submit: (answers, timeTakenSeconds) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PRACTICE.SUBMIT, {
        answers,
        time_taken_seconds: timeTakenSeconds
      });
    },
    
    checkAnswer: (questionId, answer) => {
      return apiPost(API_ENDPOINTS.EVERYDAY_ENGLISH.PRACTICE.CHECK_ANSWER, 
        { answer }, 
        { params: { id: questionId } }
      );
    }
  },
  
  // ==========================================
  // Helper Methods
  // ==========================================
  
  // Get content by category (unified method)
  getContentByCategory: (category, level, page = 1) => {
    switch (category) {
      case 'idioms':
        return everydayEnglishAPI.idioms.getByLevel(level, page);
      case 'proverbs':
        return everydayEnglishAPI.proverbs.getByLevel(level, page);
      case 'collocations':
        return everydayEnglishAPI.collocations.getByLevel(level, page);
      case 'daily_use':
      case 'sentences':
        return everydayEnglishAPI.dailySentences.getByLevel(level, page);
      default:
        return Promise.reject({ success: false, error: 'Invalid category' });
    }
  },
  
  // Get content detail by category (unified method)
  getContentDetail: (category, id) => {
    switch (category) {
      case 'idioms':
        return everydayEnglishAPI.idioms.getDetail(id);
      case 'proverbs':
        return everydayEnglishAPI.proverbs.getDetail(id);
      case 'collocations':
        return everydayEnglishAPI.collocations.getDetail(id);
      case 'daily_use':
      case 'sentences':
        return everydayEnglishAPI.dailySentences.getDetail(id);
      default:
        return Promise.reject({ success: false, error: 'Invalid category' });
    }
  },
  
  // Mark content as viewed by category (unified method)
  markContentViewed: (category, id) => {
    switch (category) {
      case 'idioms':
        return everydayEnglishAPI.idioms.markViewed(id);
      case 'proverbs':
        return everydayEnglishAPI.proverbs.markViewed(id);
      case 'collocations':
        return everydayEnglishAPI.collocations.markViewed(id);
      case 'daily_use':
      case 'sentences':
        return everydayEnglishAPI.dailySentences.markViewed(id);
      default:
        return Promise.reject({ success: false, error: 'Invalid category' });
    }
  },
  
  // Toggle bookmark by category (unified method)
  toggleContentBookmark: (category, id) => {
    switch (category) {
      case 'idioms':
        return everydayEnglishAPI.idioms.toggleBookmark(id);
      case 'proverbs':
        return everydayEnglishAPI.proverbs.toggleBookmark(id);
      case 'collocations':
        return everydayEnglishAPI.collocations.toggleBookmark(id);
      case 'daily_use':
      case 'sentences':
        return everydayEnglishAPI.dailySentences.toggleBookmark(id);
      default:
        return Promise.reject({ success: false, error: 'Invalid category' });
    }
  },
  
  // Mark content as mastered by category (unified method)
  markContentMastered: (category, id) => {
    switch (category) {
      case 'idioms':
        return everydayEnglishAPI.idioms.markMastered(id);
      case 'proverbs':
        return everydayEnglishAPI.proverbs.markMastered(id);
      case 'collocations':
        return everydayEnglishAPI.collocations.markMastered(id);
      case 'daily_use':
      case 'sentences':
        return everydayEnglishAPI.dailySentences.markMastered(id);
      default:
        return Promise.reject({ success: false, error: 'Invalid category' });
    }
  }
};

// ============================================
// 📦 DEFAULT EXPORT
// ============================================

export default {
  API_CONFIG,
  API_ENDPOINTS,
  get: apiGet,
  post: apiPost,
  put: apiPut,
  patch: apiPatch,
  delete: apiDelete,
  getAuthToken,
  getRefreshToken,
  setAuthToken,
  isTokenExpired,
  refreshAccessToken,
  getFullUrl,
  replaceUrlParams,
  buildUrlWithParams,
  // Feature APIs
  authAPI,
  writingAPI,
  readingAPI,
  listeningAPI,
  videoListeningAPI,
  mcqAPI,
  speakingAPI,
  dashboardAPI,
  userAPI,
  testHistoryAPI,
  vocabularyAPI,
  reviewAPI,
  everydayEnglishAPI,  // 🆕 Added Everyday English API
  VIDEO_LISTENING_CONFIG,
  EVERYDAY_ENGLISH_CONFIG,  // 🆕 Added config
};