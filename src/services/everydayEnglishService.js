/**
 * Everyday English API Service
 * ============================
 * Handles all API calls for the Everyday English module.
 */

import api from '@/services/api'; // ✅ Fixed: Import the default export

const BASE_URL = '/everyday-english';

// ============================================================================
// Choices & Configuration
// ============================================================================

export const getChoices = async () => {
  const response = await api.get(`${BASE_URL}/choices/`);
  return response.data;
};

// ============================================================================
// Idioms
// ============================================================================

export const getIdioms = async (params = {}) => {
  const queryParams = {};
  if (params.level) queryParams.level = params.level;
  if (params.search) queryParams.search = params.search;
  if (params.page) queryParams.page = params.page;
  if (params.page_size) queryParams.page_size = params.page_size;
  
  const response = await api.get(`${BASE_URL}/idioms/`, { queryParams });
  return response.data;
};

export const getIdiomsByLevel = async (level, page = 1) => {
  const response = await api.get(`${BASE_URL}/idioms/by_level/${level}/`, {
    queryParams: { page },
  });
  return response.data;
};

export const getIdiomDetail = async (id) => {
  const response = await api.get(`${BASE_URL}/idioms/${id}/`);
  return response.data;
};

export const markIdiomViewed = async (id) => {
  const response = await api.post(`${BASE_URL}/idioms/${id}/mark_viewed/`, {});
  return response.data;
};

export const toggleIdiomBookmark = async (id) => {
  const response = await api.post(`${BASE_URL}/idioms/${id}/toggle_bookmark/`, {});
  return response.data;
};

// ============================================================================
// Proverbs
// ============================================================================

export const getProverbs = async (params = {}) => {
  const queryParams = {};
  if (params.level) queryParams.level = params.level;
  if (params.search) queryParams.search = params.search;
  if (params.page) queryParams.page = params.page;
  if (params.page_size) queryParams.page_size = params.page_size;
  
  const response = await api.get(`${BASE_URL}/proverbs/`, { queryParams });
  return response.data;
};

export const getProverbsByLevel = async (level, page = 1) => {
  const response = await api.get(`${BASE_URL}/proverbs/by_level/${level}/`, {
    queryParams: { page },
  });
  return response.data;
};

export const getProverbDetail = async (id) => {
  const response = await api.get(`${BASE_URL}/proverbs/${id}/`);
  return response.data;
};

export const markProverbViewed = async (id) => {
  const response = await api.post(`${BASE_URL}/proverbs/${id}/mark_viewed/`, {});
  return response.data;
};

export const toggleProverbBookmark = async (id) => {
  const response = await api.post(`${BASE_URL}/proverbs/${id}/toggle_bookmark/`, {});
  return response.data;
};

// ============================================================================
// Collocations
// ============================================================================

export const getCollocations = async (params = {}) => {
  const queryParams = {};
  if (params.level) queryParams.level = params.level;
  if (params.base_word) queryParams.base_word = params.base_word;
  if (params.search) queryParams.search = params.search;
  if (params.page) queryParams.page = params.page;
  if (params.page_size) queryParams.page_size = params.page_size;
  
  const response = await api.get(`${BASE_URL}/collocations/`, { queryParams });
  return response.data;
};

export const getCollocationsByLevel = async (level, page = 1) => {
  const response = await api.get(`${BASE_URL}/collocations/by_level/${level}/`, {
    queryParams: { page },
  });
  return response.data;
};

export const getCollocationsByBaseWord = async (baseWord) => {
  const response = await api.get(`${BASE_URL}/collocations/by_base_word/${baseWord}/`);
  return response.data;
};

export const getBaseWords = async (level = null) => {
  const queryParams = {};
  if (level) queryParams.level = level;
  
  const response = await api.get(`${BASE_URL}/collocations/base_words/`, { queryParams });
  return response.data;
};

export const getCollocationDetail = async (id) => {
  const response = await api.get(`${BASE_URL}/collocations/${id}/`);
  return response.data;
};

export const markCollocationViewed = async (id) => {
  const response = await api.post(`${BASE_URL}/collocations/${id}/mark_viewed/`, {});
  return response.data;
};

export const toggleCollocationBookmark = async (id) => {
  const response = await api.post(`${BASE_URL}/collocations/${id}/toggle_bookmark/`, {});
  return response.data;
};

// ============================================================================
// Daily-Use Sentences
// ============================================================================

export const getDailySentences = async (params = {}) => {
  const queryParams = {};
  if (params.level) queryParams.level = params.level;
  if (params.situation) queryParams.situation = params.situation;
  if (params.formality) queryParams.formality = params.formality;
  if (params.search) queryParams.search = params.search;
  if (params.page) queryParams.page = params.page;
  if (params.page_size) queryParams.page_size = params.page_size;
  
  const response = await api.get(`${BASE_URL}/daily-sentences/`, { queryParams });
  return response.data;
};

export const getDailySentencesByLevel = async (level, page = 1) => {
  const response = await api.get(`${BASE_URL}/daily-sentences/by_level/${level}/`, {
    queryParams: { page },
  });
  return response.data;
};

export const getDailySentencesBySituation = async (situation, level = null) => {
  const queryParams = {};
  if (level) queryParams.level = level;
  
  const response = await api.get(`${BASE_URL}/daily-sentences/by_situation/${situation}/`, { queryParams });
  return response.data;
};

export const getSituations = async (level = null) => {
  const queryParams = {};
  if (level) queryParams.level = level;
  
  const response = await api.get(`${BASE_URL}/daily-sentences/situations/`, { queryParams });
  return response.data;
};

export const getDailySentenceDetail = async (id) => {
  const response = await api.get(`${BASE_URL}/daily-sentences/${id}/`);
  return response.data;
};

export const markDailySentenceViewed = async (id) => {
  const response = await api.post(`${BASE_URL}/daily-sentences/${id}/mark_viewed/`, {});
  return response.data;
};

export const toggleDailySentenceBookmark = async (id) => {
  const response = await api.post(`${BASE_URL}/daily-sentences/${id}/toggle_bookmark/`, {});
  return response.data;
};

// ============================================================================
// Practice
// ============================================================================

export const startPracticeSession = async (params) => {
  const response = await api.post(`${BASE_URL}/practice/start/`, {
    level: params.level,
    category: params.category,
    question_count: params.question_count || 10,
    include_ai_questions: params.include_ai_questions || false,
  });
  return response.data;
};

export const submitPracticeSession = async (params) => {
  const response = await api.post(`${BASE_URL}/practice/submit/`, {
    answers: params.answers,
    time_taken_seconds: params.time_taken_seconds,
  });
  return response.data;
};

export const checkAnswer = async (questionId, answer) => {
  const response = await api.post(`${BASE_URL}/questions/${questionId}/check_answer/`, { answer });
  return response.data;
};

// ============================================================================
// Progress & Dashboard
// ============================================================================

export const getDashboard = async () => {
  const response = await api.get(`${BASE_URL}/dashboard/`);
  return response.data;
};

export const getBookmarks = async (params = {}) => {
  const queryParams = {};
  if (params.level) queryParams.level = params.level;
  if (params.category) queryParams.category = params.category;
  
  const response = await api.get(`${BASE_URL}/bookmarks/`, { queryParams });
  return response.data;
};

// ============================================================================
// Audio
// ============================================================================

export const playAudio = (audioUrl) => {
  const audio = new Audio(audioUrl);
  audio.play();
  return audio;
};

// ============================================================================
// Helper Functions - Unified Access by Category
// ============================================================================

/**
 * Get content list by category
 * @param {string} category - 'idioms', 'proverbs', 'collocations', 'daily_use', 'sentences'
 * @param {string} level - 'basic', 'intermediate', 'advanced'
 * @param {number} page - Page number
 */
export const getContentByCategory = async (category, level, page = 1) => {
  switch (category) {
    case 'idioms':
      return getIdiomsByLevel(level, page);
    case 'proverbs':
      return getProverbsByLevel(level, page);
    case 'collocations':
      return getCollocationsByLevel(level, page);
    case 'daily_use':
    case 'sentences':
      return getDailySentencesByLevel(level, page);
    default:
      throw new Error(`Invalid category: ${category}`);
  }
};

/**
 * Get content detail by category
 * @param {string} category - 'idioms', 'proverbs', 'collocations', 'daily_use', 'sentences'
 * @param {string} id - Content ID
 */
export const getContentDetail = async (category, id) => {
  switch (category) {
    case 'idioms':
      return getIdiomDetail(id);
    case 'proverbs':
      return getProverbDetail(id);
    case 'collocations':
      return getCollocationDetail(id);
    case 'daily_use':
    case 'sentences':
      return getDailySentenceDetail(id);
    default:
      throw new Error(`Invalid category: ${category}`);
  }
};

/**
 * Mark content as viewed by category
 * @param {string} category - 'idioms', 'proverbs', 'collocations', 'daily_use', 'sentences'
 * @param {string} id - Content ID
 */
export const markContentViewed = async (category, id) => {
  switch (category) {
    case 'idioms':
      return markIdiomViewed(id);
    case 'proverbs':
      return markProverbViewed(id);
    case 'collocations':
      return markCollocationViewed(id);
    case 'daily_use':
    case 'sentences':
      return markDailySentenceViewed(id);
    default:
      throw new Error(`Invalid category: ${category}`);
  }
};

/**
 * Toggle bookmark by category
 * @param {string} category - 'idioms', 'proverbs', 'collocations', 'daily_use', 'sentences'
 * @param {string} id - Content ID
 */
export const toggleContentBookmark = async (category, id) => {
  switch (category) {
    case 'idioms':
      return toggleIdiomBookmark(id);
    case 'proverbs':
      return toggleProverbBookmark(id);
    case 'collocations':
      return toggleCollocationBookmark(id);
    case 'daily_use':
    case 'sentences':
      return toggleDailySentenceBookmark(id);
    default:
      throw new Error(`Invalid category: ${category}`);
  }
};

/**
 * Get the API endpoint name for a category (for URL building)
 * @param {string} category - 'idioms', 'proverbs', 'collocations', 'daily_use', 'sentences'
 */
export const getCategoryEndpoint = (category) => {
  switch (category) {
    case 'idioms':
      return 'idioms';
    case 'proverbs':
      return 'proverbs';
    case 'collocations':
      return 'collocations';
    case 'daily_use':
    case 'sentences':
      return 'daily-sentences';
    default:
      return category;
  }
};

// ============================================================================
// Export default service object
// ============================================================================

const everydayEnglishService = {
  // Choices
  getChoices,
  
  // Idioms
  getIdioms,
  getIdiomsByLevel,
  getIdiomDetail,
  markIdiomViewed,
  toggleIdiomBookmark,
  
  // Proverbs
  getProverbs,
  getProverbsByLevel,
  getProverbDetail,
  markProverbViewed,
  toggleProverbBookmark,
  
  // Collocations
  getCollocations,
  getCollocationsByLevel,
  getCollocationsByBaseWord,
  getBaseWords,
  getCollocationDetail,
  markCollocationViewed,
  toggleCollocationBookmark,
  
  // Daily Sentences
  getDailySentences,
  getDailySentencesByLevel,
  getDailySentencesBySituation,
  getSituations,
  getDailySentenceDetail,
  markDailySentenceViewed,
  toggleDailySentenceBookmark,
  
  // Practice
  startPracticeSession,
  submitPracticeSession,
  checkAnswer,
  
  // Progress
  getDashboard,
  getBookmarks,
  
  // Audio
  playAudio,
  
  // Helper Functions
  getContentByCategory,
  getContentDetail,
  markContentViewed,
  toggleContentBookmark,
  getCategoryEndpoint,
};

export default everydayEnglishService;