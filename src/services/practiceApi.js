/**
 * Practice Module API Service
 * Add this to your existing services/ folder
 * 
 * Usage: import { practiceApi } from '@/services/practiceApi'
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const PRACTICE_BASE = `${API_BASE}/api/practice`;

// ── Auth Helper ──
function getAuthHeaders() {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };
}

// ── Token Refresh Helper ──
async function refreshToken() {
    try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) return false;

        const res = await fetch(`${API_BASE}/api/auth/token/refresh/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh: refreshToken }),
        });

        if (res.ok) {
            const data = await res.json();
            localStorage.setItem('access_token', data.access);
            return true;
        }
        return false;
    } catch {
        return false;
    }
}

// ── Base Fetch with Auto-Retry on 401 ──
async function apiFetch(url, options = {}) {
    let res = await fetch(url, {
        ...options,
        headers: { ...getAuthHeaders(), ...(options.headers || {}) },
    });

    // If 401, try refreshing token and retry once
    if (res.status === 401) {
        const refreshed = await refreshToken();
        if (refreshed) {
            res = await fetch(url, {
                ...options,
                headers: { ...getAuthHeaders(), ...(options.headers || {}) },
            });
        } else {
            // Redirect to login
            if (typeof window !== 'undefined') {
                window.location.href = '/login';
            }
            throw new Error('Authentication failed');
        }
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `API error: ${res.status}`);
    return data;
}


// ============================================
// 📊 PRACTICE DASHBOARD
// ============================================

export const practiceApi = {

    // Get overall practice stats for all skills
    getDashboard: () => apiFetch(`${PRACTICE_BASE}/dashboard/`),

    // Get personalized learning path based on pre-assessment weak scores
    getLearningPath: () => apiFetch(`${PRACTICE_BASE}/learning-path/`),

    // ============================================
    // 🎧 LISTENING
    // ============================================

    listening: {
        // Get clips by level: 'beginner' | 'intermediate' | 'advanced'
        getClips: (level = 'beginner') =>
            apiFetch(`${PRACTICE_BASE}/listening/clips/?level=${level}`),

        // Get single clip detail
        getClipDetail: (clipId) =>
            apiFetch(`${PRACTICE_BASE}/listening/clip/${clipId}/`),

        // Submit listening quiz answers
        submit: (clipId, answers, playCount = 0, timeSpent = 0) =>
            apiFetch(`${PRACTICE_BASE}/listening/submit/`, {
                method: 'POST',
                body: JSON.stringify({
                    clip_id: clipId,
                    answers,
                    play_count: playCount,
                    time_spent: timeSpent,
                }),
            }),

        // Get listening practice history
        getHistory: (level = null) =>
            apiFetch(`${PRACTICE_BASE}/listening/history/${level ? `?level=${level}` : ''}`),
    },

    // ============================================
    // 🎤 SPEAKING
    // ============================================

    speaking: {
        // Get topics by level
        getTopics: (level = 'beginner') =>
            apiFetch(`${PRACTICE_BASE}/speaking/topics/?level=${level}`),

        // Submit speaking response for AI evaluation
        submit: (topicId, response, timeSpent = 0) =>
            apiFetch(`${PRACTICE_BASE}/speaking/submit/`, {
                method: 'POST',
                body: JSON.stringify({
                    topic_id: topicId,
                    response,
                    time_spent: timeSpent,
                }),
            }),

        // Get speaking practice history
        getHistory: (level = null) =>
            apiFetch(`${PRACTICE_BASE}/speaking/history/${level ? `?level=${level}` : ''}`),

        // Get detailed attempt results
        getAttemptDetail: (attemptId) =>
            apiFetch(`${PRACTICE_BASE}/speaking/attempt/${attemptId}/`),
    },

    // ============================================
    // ✍️ WRITING
    // ============================================

    writing: {
        // Get writing topics by level
        getTopics: (level = 'beginner') =>
            apiFetch(`${PRACTICE_BASE}/writing/topics/?level=${level}`),

        // Submit essay for AI evaluation
        submit: (topicId, essay, timeSpent = 0) =>
            apiFetch(`${PRACTICE_BASE}/writing/submit/`, {
                method: 'POST',
                body: JSON.stringify({
                    topic_id: topicId,
                    essay,
                    time_spent: timeSpent,
                }),
            }),

        // Get writing practice history
        getHistory: (level = null) =>
            apiFetch(`${PRACTICE_BASE}/writing/history/${level ? `?level=${level}` : ''}`),

        // Get detailed attempt results
        getAttemptDetail: (attemptId) =>
            apiFetch(`${PRACTICE_BASE}/writing/attempt/${attemptId}/`),
    },

    // ============================================
    // 📚 VOCABULARY
    // ============================================

    vocabulary: {
        // Get vocabulary words with user progress
        getWords: (level = 'beginner') =>
            apiFetch(`${PRACTICE_BASE}/vocabulary/words/?level=${level}`),

        // Toggle word as learned/unlearned
        toggleLearned: (wordId) =>
            apiFetch(`${PRACTICE_BASE}/vocabulary/word/${wordId}/toggle-learned/`, {
                method: 'POST',
            }),

        // Toggle word as favorite
        toggleFavorite: (wordId) =>
            apiFetch(`${PRACTICE_BASE}/vocabulary/word/${wordId}/toggle-favorite/`, {
                method: 'POST',
            }),

        // Get vocabulary quiz questions
        getQuiz: (level = 'beginner', count = 8) =>
            apiFetch(`${PRACTICE_BASE}/vocabulary/quiz/?level=${level}&count=${count}`),

        // Submit vocabulary quiz answers
        submitQuiz: (level, questions, answers, timeSpent = 0) =>
            apiFetch(`${PRACTICE_BASE}/vocabulary/quiz/submit/`, {
                method: 'POST',
                body: JSON.stringify({ level, questions, answers, time_spent: timeSpent }),
            }),

        // Get vocabulary learning statistics
        getStats: (level = null) =>
            apiFetch(`${PRACTICE_BASE}/vocabulary/stats/${level ? `?level=${level}` : ''}`),
    },

    // ============================================
    // 📝 GRAMMAR
    // ============================================
    grammar: {
        // Get grammar exercises by level, optionally filtered by topic
        getExercises: (level = 'beginner', topic = null) =>
            apiFetch(`${PRACTICE_BASE}/grammar/exercises/?level=${level}${topic ? `&topic=${topic}` : ''}`),

        // Submit grammar answers
        submitAnswers: (exerciseId, answers, timeSpent = 0) =>
            apiFetch(`${PRACTICE_BASE}/grammar/submit/`, {
                method: 'POST',
                body: JSON.stringify({ exercise_id: exerciseId, answers, time_spent: timeSpent }),
            }),

        // Get grammar practice history
        getHistory: () => apiFetch(`${PRACTICE_BASE}/grammar/history/`),
    },

    // ============================================
    // 📖 READING
    // ============================================
    reading: {
        // Get reading passages by level, optionally filtered by genre
        getPassages: (level = 'beginner', genre = null) =>
            apiFetch(`${PRACTICE_BASE}/reading/passages/?level=${level}${genre ? `&genre=${genre}` : ''}`),

        // Get full passage with text and questions
        getPassageDetail: (passageId) =>
            apiFetch(`${PRACTICE_BASE}/reading/passage/${passageId}/`),

        // Submit reading answers
        submitAnswers: (passageId, answers, readingTime = 0, quizTime = 0, timeSpent = 0) =>
            apiFetch(`${PRACTICE_BASE}/reading/submit/`, {
                method: 'POST',
                body: JSON.stringify({ passage_id: passageId, answers, reading_time: readingTime, quiz_time: quizTime, time_spent: timeSpent }),
            }),

        // Get reading practice history
        getHistory: () => apiFetch(`${PRACTICE_BASE}/reading/history/`),
    },
};

// ── Learning Path API ──
const LEARNING_PATH_BASE = `${API_BASE}/api/learning-path`;

export const learningPathApi = {
    // Get all learning paths based on pre-assessment weak scores
    getPaths: () => apiFetch(LEARNING_PATH_BASE),

    // Get detailed learning path for a specific skill
    getSkillPath: (skill) => apiFetch(`${LEARNING_PATH_BASE}/${skill}/`),

    // Save lesson progress
    saveProgress: (skill, moduleId, lessonId, isCompleted = true, score = null, timeSpent = 0) =>
        apiFetch(`${LEARNING_PATH_BASE}/progress/save/`, {
            method: 'POST',
            body: JSON.stringify({ skill, module_id: moduleId, lesson_id: lessonId, is_completed: isCompleted, score, time_spent: timeSpent }),
        }),

    // Get all learning progress
    getProgress: () => apiFetch(`${LEARNING_PATH_BASE}/progress/`),

    // Get learning stats & achievements
    getStats: () => apiFetch(`${LEARNING_PATH_BASE}/stats/`),

    // Reset learning progress
    resetProgress: (skill = null) =>
        apiFetch(`${LEARNING_PATH_BASE}/progress/reset/`, {
            method: 'POST',
            body: JSON.stringify(skill ? { skill } : {}),
        }),

    // Get lesson content (AI-generated)
    getLessonContent: (skill, moduleId, lessonId) =>
        apiFetch(`${LEARNING_PATH_BASE}/content/${skill}/${moduleId}/${lessonId}/`),

    // Submit lesson answers
    submitLessonAnswers: (skill, moduleId, lessonId, answers, timeSpent = 0) =>
        apiFetch(`${LEARNING_PATH_BASE}/content/${skill}/${moduleId}/${lessonId}/submit/`, {
            method: 'POST',
            body: JSON.stringify({ answers, time_spent: timeSpent }),
        }),
};

export default practiceApi;
