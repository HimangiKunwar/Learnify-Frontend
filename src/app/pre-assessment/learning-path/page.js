'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, Headphones, PenTool, Mic, FileText, BookMarked,
  ChevronRight, ChevronDown, Play, CheckCircle2, Lock, Clock,
  Trophy, Target, Home, LogOut, ArrowLeft, Star, Zap,
  BarChart3, Award, Sparkles, RefreshCw, Volume2, Edit3,
  MessageSquare, List, Brain, Lightbulb, GraduationCap, Loader2,
  AlertCircle, Flame, RotateCcw, Pause, SkipBack, TrendingUp,
  Gift, Calendar, Medal, Crown, Timer, ArrowUp
} from 'lucide-react';

// ✅ FIXED: NO trailing slash - prevents double slash issue
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"
).replace(/\/$/, "") + "/api/learning-path";

// ✅ Backend server base URL for media files (audio, images etc.)
// Extracts origin (protocol + host + port) from API URL
const BACKEND_URL = (() => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  try {
    const url = new URL(apiUrl);
    return url.origin; // e.g., "http://localhost:8000" or "https://api.example.com"
  } catch {
    // Fallback: strip path from URL manually
    const match = apiUrl.match(/^(https?:\/\/[^/]+)/);
    return match ? match[1] : "http://localhost:8000";
  }
})();

// ✅ Helper: Convert backend relative audio path to full URL
const getFullAudioUrl = (path) => {
  if (!path) return null;
  // Already a full URL
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  // Relative path from backend - prepend backend server URL
  return `${BACKEND_URL}${path.startsWith('/') ? '' : '/'}${path}`;
};


export default function LearningPathPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState(null);
  const [learningPaths, setLearningPaths] = useState([]);
  const [expandedPath, setExpandedPath] = useState(null);
  const [expandedModule, setExpandedModule] = useState({});
  const [progress, setProgress] = useState({});
  const [stats, setStats] = useState({
    total_points: 0,
    total_lessons_completed: 0,
    current_streak: 0,
    achievements: []
  });
  const [activeLesson, setActiveLesson] = useState(null);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // ✅ Content state for AI-generated lessons
  const [lessonContent, setLessonContent] = useState(null);
  const [loadingContent, setLoadingContent] = useState(false);
  const [contentError, setContentError] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResults, setQuizResults] = useState(null);
  const [startTime, setStartTime] = useState(null);

  // 🎧 Listening lesson states
  const [listeningPhase, setListeningPhase] = useState('listen'); // 'listen' | 'questions' | 'review'
  const [hasListened, setHasListened] = useState(false);
  const [playCount, setPlayCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioError, setAudioError] = useState(false); // ✅ NEW: Track audio load errors
  const audioRef = useRef(null);
  const maxPlays = 3;

  // 🎧 Per-line transcript audio states
  const [linePlayingIndex, setLinePlayingIndex] = useState(-1);
  const [readAlongMode, setReadAlongMode] = useState(false);
  const [readAlongIndex, setReadAlongIndex] = useState(-1);
  const lineAudioRef = useRef(null);
  const readAlongTimerRef = useRef(null);

  // ✅ Enhanced features state
  const [todayPlan, setTodayPlan] = useState(null);
  const [xpInfo, setXpInfo] = useState(null);
  const [challenges, setChallenges] = useState([]);
  const [dueReviews, setDueReviews] = useState([]);
  const [badges, setBadges] = useState([]);
  const [skillOrder, setSkillOrder] = useState([]);
  const [claimingId, setClaimingId] = useState(null);

  // Skill configurations with icons and colors
  const skillConfig = {
    reading: { icon: BookOpen, color: '#3B82F6', gradient: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)', name: 'Reading', emoji: '📖' },
    listening: { icon: Headphones, color: '#8B5CF6', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)', name: 'Listening', emoji: '🎧' },
    writing: { icon: PenTool, color: '#10B981', gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', name: 'Writing', emoji: '✍️' },
    speaking: { icon: Mic, color: '#EF4444', gradient: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', name: 'Speaking', emoji: '🎤' },
    grammar: { icon: FileText, color: '#F59E0B', gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)', name: 'Grammar', emoji: '📝' },
    vocabulary: { icon: BookMarked, color: '#06B6D4', gradient: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)', name: 'Vocabulary', emoji: '📚' },
    tenses: { icon: Clock, color: '#EC4899', gradient: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)', name: 'Tenses', emoji: '⏰' }
  };

  // ✅ Get auth token from localStorage
  const getAuthToken = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token') || localStorage.getItem('token');
    }
    return null;
  };

  // ✅ API request helper
  const apiRequest = async (endpoint, method = 'GET', body = null) => {
    const token = getAuthToken();
    if (!token) throw new Error('No auth token found. Please login again.');
    
    const options = {
      method,
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
    };
    if (body) options.body = JSON.stringify(body);
    
    const fullUrl = `${API_BASE_URL}${endpoint}`;
    console.log(`📡 API ${method}: ${fullUrl}`);
    
    const response = await fetch(fullUrl, options);
    const contentType = response.headers.get('content-type');
    
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('❌ Non-JSON response:', text.substring(0, 300));
      throw new Error(`Server returned HTML instead of JSON. Status: ${response.status}`);
    }
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || data.detail || `API error: ${response.status}`);
    return data;
  };

  // Show notification toast
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // ✅ Authentication check
  useEffect(() => {
    const token = getAuthToken();
    if (!token) { router.push('/login'); return; }
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUser({ id: payload.user_id || payload.sub || payload.id, username: payload.username || payload.name || 'Student' });
    } catch (error) {
      console.error('Token parse error:', error);
      router.push('/login');
    }
  }, [router]);

  // ✅ Load learning paths from API
  useEffect(() => {
    if (!user) return;
    const loadLearningPaths = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('📚 Fetching learning paths...');
        const response = await apiRequest('/');
        console.log('📊 API Response:', response);
        
        if (response.success) {
          const enrichedPaths = (response.paths || []).map(path => {
            const config = skillConfig[path.skill] || { icon: BookOpen, color: '#6B7280', gradient: 'linear-gradient(135deg, #6B7280 0%, #4B5563 100%)', name: path.skill, emoji: '📖' };
            return { ...path, ...config, icon: config.icon };
          });
          setLearningPaths(enrichedPaths);
          setStats(response.stats || { total_points: 0, total_lessons_completed: 0, current_streak: 0, achievements: [] });
          if (enrichedPaths.length > 0) setExpandedPath(enrichedPaths[0].skill);
        }
        
        try {
          const progressResponse = await apiRequest('/progress/');
          if (progressResponse.success) {
            setProgress(progressResponse.progress || {});
            if (progressResponse.stats) setStats(progressResponse.stats);
          }
        } catch (progressErr) {
          console.log('Progress fetch failed, using defaults');
        }
      } catch (err) {
        console.error('❌ Error loading learning paths:', err);
        setError(err.message);
        loadFromLocalStorage();
      } finally {
        setLoading(false);
      }
    };
    loadLearningPaths();
  }, [user]);

  // Fallback: Load from localStorage
  const loadFromLocalStorage = () => {
    if (!user) return;
    const progressKey = `learning_progress_${user.id}`;
    const savedProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
    setProgress(savedProgress);
    console.log('📦 Loaded from localStorage (API fallback)');
  };

  // ✅ Load enhanced features (today plan, challenges, XP, reviews, badges)
  useEffect(() => {
    if (!user) return;
    const loadEnhanced = async () => {
      try {
        const todayRes = await apiRequest('/today/');
        if (todayRes.success) {
          setTodayPlan(todayRes);
          setXpInfo(todayRes.xp || null);
          setChallenges(todayRes.challenges?.challenges || []);
          setDueReviews(todayRes.reviews?.reviews || []);
          setBadges(todayRes.badges || []);
          setSkillOrder(todayRes.skill_order || []);
        }
      } catch (err) {
        console.log('Enhanced features load skipped:', err.message);
      }
    };
    loadEnhanced();
  }, [user]);

  // ✅ Claim weekly challenge reward
  const claimChallenge = async (challengeId) => {
    try {
      setClaimingId(challengeId);
      const res = await apiRequest(`/challenges/${challengeId}/claim/`, 'POST');
      if (res.success) {
        showNotification(`🎉 ${res.message}`, 'achievement');
        setChallenges(prev => prev.map(c => c.id === challengeId ? { ...c, status: 'claimed' } : c));
        if (res.total_points) setStats(prev => ({ ...prev, total_points: res.total_points }));
      }
    } catch (err) {
      showNotification('Failed to claim reward', 'error');
    } finally {
      setClaimingId(null);
    }
  };

  // ✅ Fetch AI-generated lesson content
  const fetchLessonContent = async (skill, moduleId, lessonId) => {
    try {
      setLoadingContent(true);
      setContentError(null);
      setLessonContent(null);
      setUserAnswers({});
      setQuizSubmitted(false);
      setQuizResults(null);
      setStartTime(Date.now());
      
      // Reset listening states
      setListeningPhase('listen');
      setHasListened(false);
      setPlayCount(0);
      setIsPlaying(false);
      setAudioProgress(0);
      setAudioError(false); // ✅ Reset audio error
      setLinePlayingIndex(-1);
      setReadAlongMode(false);
      setReadAlongIndex(-1);
      if (readAlongTimerRef.current) clearTimeout(readAlongTimerRef.current);
      
      console.log(`📖 Fetching content: ${skill}/${moduleId}/${lessonId}`);
      const response = await apiRequest(`/content/${skill}/${moduleId}/${lessonId}/`);
      
      if (response.success) {
        console.log('✅ Content loaded:', response);
        console.log('🎧 Audio info:', {
          has_audio: response.has_audio,
          audio_url: response.audio_url,
          has_line_audio: response.has_line_audio,
          line_audios_count: response.line_audios?.length || 0,
          content_audio_url: response.content?.audio_url,
          resolved_audio_url: getFullAudioUrl(response.audio_url || response.content?.audio_url)
        });
        setLessonContent(response);
      } else {
        throw new Error(response.error || 'Failed to load content');
      }
    } catch (err) {
      console.error('❌ Content fetch error:', err);
      setContentError(err.message);
    } finally {
      setLoadingContent(false);
    }
  };

  // ✅ Submit quiz/exercise answers
  const submitAnswers = async () => {
    if (!activeLesson || !lessonContent) return;
    const { path, module, lesson } = activeLesson;
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    
    try {
      setSaving(true);
      console.log('📤 Submitting answers:', userAnswers);
      const response = await apiRequest(`/content/${path.skill}/${module.id}/${lesson.id}/submit/`, 'POST', { 
        answers: userAnswers, 
        time_spent: timeSpent 
      });
      
      console.log('✅ Submit response:', response);
      
      if (response.success) {
        setQuizResults(response);
        setQuizSubmitted(true);
        
        // For listening lessons, move to review phase
        if (lessonContent.skill === 'listening') {
          setListeningPhase('review');
        }
        
        if (response.passed) {
          const key = `${path.skill}-${module.id}-${lesson.id}`;
          setProgress(prev => ({ ...prev, [key]: { completed: true, points_earned: response.points_earned } }));
          setStats(prev => ({ 
            ...prev, 
            total_points: (prev.total_points || 0) + response.points_earned, 
            total_lessons_completed: (prev.total_lessons_completed || 0) + 1 
          }));
          showNotification(`🎉 Passed! +${response.points_earned} points`, 'success');
        } else {
          showNotification('Keep practicing! You can try again.', 'info');
        }
        
        if (response.new_achievements?.length > 0) {
          response.new_achievements.forEach((a, i) => {
            setTimeout(() => showNotification(`🏆 Achievement: ${a.title}`, 'achievement'), 1500 + i * 1000);
          });
        }
      }
    } catch (err) {
      console.error('❌ Submit error:', err);
      showNotification('Failed to submit. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  // ✅ Save progress to API (for lessons - not quizzes)
  const saveProgressToAPI = async (skill, moduleId, lessonId, score = null, timeSpent = 0) => {
    try {
      setSaving(true);
      console.log('💾 Saving progress:', { skill, moduleId, lessonId });
      
      const response = await apiRequest('/progress/save/', 'POST', {
        skill, module_id: moduleId, lesson_id: lessonId, is_completed: true, score, time_spent: timeSpent
      });
      
      console.log('✅ Save response:', response);
      
      if (response.success) {
        const key = `${skill}-${moduleId}-${lessonId}`;
        setProgress(prev => ({ ...prev, [key]: { completed: true, points_earned: response.points_earned } }));
        setStats(prev => ({
          ...prev,
          total_points: response.total_points || (prev.total_points + response.points_earned),
          total_lessons_completed: (prev.total_lessons_completed || 0) + 1
        }));
        showNotification(`🎉 ${response.message}`, 'success');
        
        if (response.new_achievements?.length > 0) {
          response.new_achievements.forEach((a, i) => {
            setTimeout(() => showNotification(`🏆 Achievement: ${a.title}`, 'achievement'), 1500 + i * 1000);
          });
        }
        
        const progressKey = `learning_progress_${user.id}`;
        const currentProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
        currentProgress[key] = true;
        localStorage.setItem(progressKey, JSON.stringify(currentProgress));
      }
    } catch (err) {
      console.error('❌ Error saving progress:', err);
      showNotification('Failed to save. Saved locally.', 'error');
      if (user) {
        const key = `${skill}-${moduleId}-${lessonId}`;
        setProgress(prev => ({ ...prev, [key]: { completed: true } }));
      }
    } finally {
      setSaving(false);
    }
  };

  // Check if lesson is complete
  const isLessonComplete = (skill, moduleId, lessonId) => {
    const key = `${skill}-${moduleId}-${lessonId}`;
    const p = progress[key];
    return p?.completed === true || p === true;
  };

  // Calculate module progress
  const getModuleProgress = (skill, module) => {
    if (!module.lessons) return 0;
    let completed = module.lessons.filter(l => isLessonComplete(skill, module.id, l.id)).length;
    return Math.round((completed / module.lessons.length) * 100);
  };

  // Calculate path progress
  const getPathProgress = (path) => {
    if (!path.modules?.length) return path.progress_percent || 0;
    let total = 0, completed = 0;
    path.modules.forEach(m => {
      m.lessons?.forEach(l => { total++; if (isLessonComplete(path.skill, m.id, l.id)) completed++; });
    });
    return total > 0 ? Math.round((completed / total) * 100) : 0;
  };

  // Start a lesson
  const startLesson = (path, module, lesson) => {
    setActiveLesson({ path, module, lesson });
    fetchLessonContent(path.skill, module.id, lesson.id);
  };

  // Complete lesson handler
  const handleCompleteLesson = async () => {
    if (!activeLesson) return;
    const { path, module, lesson } = activeLesson;
    const timeSpent = startTime ? Math.round((Date.now() - startTime) / 1000) : 0;
    await saveProgressToAPI(path.skill, module.id, lesson.id, null, timeSpent);
  };

  // Reset quiz to try again
  const resetQuiz = () => {
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizResults(null);
    setStartTime(Date.now());
    if (lessonContent?.skill === 'listening') {
      setListeningPhase('listen');
      setHasListened(false);
      setPlayCount(0);
      setAudioError(false); // ✅ Reset audio error
      setLinePlayingIndex(-1);
      setReadAlongMode(false);
      setReadAlongIndex(-1);
      if (readAlongTimerRef.current) clearTimeout(readAlongTimerRef.current);
    }
  };

  // Get lesson type icon
  const getLessonTypeIcon = (type) => {
    switch (type) {
      case 'lesson': return <BookOpen size={16} />;
      case 'exercise': return <Edit3 size={16} />;
      case 'quiz': return <Brain size={16} />;
      default: return <Play size={16} />;
    }
  };

  // 🎧 Audio control functions — ✅ FIXED: Only set isPlaying on success
  const handlePlayPause = () => {
    console.log('🎧 handlePlayPause called. audioRef:', !!audioRef.current, 'isPlaying:', isPlaying, 'playCount:', playCount);
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().then(() => {
          console.log('🟢 Audio play started');
          setIsPlaying(true);
        }).catch(err => {
          console.error('🔴 Audio play failed:', err.message);
          setIsPlaying(false);
          setAudioError(true);
          setHasListened(true); // ✅ Allow user to proceed on error
        });
      }
    } else {
      console.error('🔴 audioRef.current is null — no audio element');
      setAudioError(true);
      setHasListened(true); // ✅ Allow user to proceed
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
    setPlayCount(prev => prev + 1);
    setHasListened(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setAudioProgress(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setAudioDuration(audioRef.current.duration);
    }
  };

  const handleReplay = () => {
    if (audioRef.current && playCount < maxPlays) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error('🔴 Replay failed:', err.message);
        setAudioError(true);
      });
    }
  };

  // ✅ NEW: Handle audio load error — allow user to proceed
  const handleAudioError = (e) => {
    console.error('🔴 Audio load error:', e.target?.error, 'src:', e.target?.src);
    setAudioError(true);
    setHasListened(true); // ✅ Allow user to proceed even if audio fails
    setIsPlaying(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // 🎧 Per-line audio playback
  const playLineAudio = (lineIndex, audioUrl) => {
    console.log(`🎧 Playing line ${lineIndex}:`, audioUrl);
    
    // Stop currently playing line audio
    if (lineAudioRef.current) {
      lineAudioRef.current.pause();
      lineAudioRef.current = null;
    }
    
    // If clicking the same line that's playing, just stop
    if (linePlayingIndex === lineIndex) {
      setLinePlayingIndex(-1);
      return;
    }
    
    if (!audioUrl) {
      console.error('🔴 No audio URL for line', lineIndex);
      return;
    }
    
    const audio = new Audio(audioUrl);
    lineAudioRef.current = audio;
    setLinePlayingIndex(lineIndex);
    
    audio.onended = () => {
      setLinePlayingIndex(-1);
      lineAudioRef.current = null;
      
      // If in read-along mode, play next line
      if (readAlongMode) {
        playNextReadAlongLine(lineIndex);
      }
    };
    
    audio.onerror = () => {
      console.error(`🔴 Failed to play line audio ${lineIndex}:`, audioUrl);
      setLinePlayingIndex(-1);
      lineAudioRef.current = null;
    };
    
    audio.play().catch(err => {
      console.error('🔴 Line audio play error:', err);
      setLinePlayingIndex(-1);
    });
  };

  // 🎧 Read-along mode (plays lines sequentially with highlighting)
  const startReadAlong = (lineAudios, startIndex = 0) => {
    setReadAlongMode(true);
    setReadAlongIndex(startIndex);
    
    if (lineAudios && lineAudios.length > startIndex) {
      playLineAudio(startIndex, lineAudios[startIndex].audio_url);
    }
  };

  const stopReadAlong = () => {
    setReadAlongMode(false);
    setReadAlongIndex(-1);
    setLinePlayingIndex(-1);
    if (lineAudioRef.current) {
      lineAudioRef.current.pause();
      lineAudioRef.current = null;
    }
    if (readAlongTimerRef.current) clearTimeout(readAlongTimerRef.current);
  };

  const playNextReadAlongLine = (currentIndex) => {
    const rawLineAudios = lessonContent?.content?.line_audios || lessonContent?.line_audios || [];
    const nextIndex = currentIndex + 1;
    
    if (nextIndex < rawLineAudios.length && readAlongMode) {
      readAlongTimerRef.current = setTimeout(() => {
        setReadAlongIndex(nextIndex);
        playLineAudio(nextIndex, getFullAudioUrl(rawLineAudios[nextIndex].audio_url));
      }, 400);
    } else {
      setReadAlongMode(false);
      setReadAlongIndex(-1);
    }
  };

  // Cleanup line audio on unmount/lesson change
  useEffect(() => {
    return () => {
      if (lineAudioRef.current) {
        lineAudioRef.current.pause();
        lineAudioRef.current = null;
      }
      if (readAlongTimerRef.current) clearTimeout(readAlongTimerRef.current);
    };
  }, [activeLesson]);

  // ==================== LISTENING LESSON COMPONENT ====================
  const ListeningLessonContent = ({ content, color }) => {
    // Check both content level AND top-level API response
    const hasAudio = content.audio_url || content.has_audio || lessonContent?.has_audio;
    const audioUrl = getFullAudioUrl(content.audio_url || lessonContent?.audio_url);
    const audioMessage = content.audio_message || null;
    const questions = content.comprehension_questions || content.questions || [];
    const hasQuestions = questions.length > 0;
    
    // 🎧 Per-line audio data (resolve URLs to full backend paths)
    const rawLineAudios = content.line_audios || lessonContent?.line_audios || [];
    const lineAudios = rawLineAudios.map(la => ({
      ...la,
      audio_url: getFullAudioUrl(la.audio_url)
    }));
    const hasLineAudio = lineAudios.length > 0;
    
    // ✅ FIXED: Can user proceed? Yes if: listened, audio error, or no audio at all
    const canProceed = hasListened || audioError || !hasAudio;
    
    // Helper to render transcript with optional audio buttons
    const TranscriptWithAudio = ({ showAudioButtons = false, highlightActive = false }) => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {content.transcript?.dialogue?.map((line, idx) => {
          const lineAudio = lineAudios.find(la => la.line_index === idx);
          const isActive = highlightActive && (readAlongIndex === idx || linePlayingIndex === idx);
          
          return (
            <div 
              key={idx} 
              style={{ 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '12px', 
                padding: '12px 16px',
                borderRadius: '10px',
                background: isActive ? `${color}12` : (idx % 2 === 0 ? '#F9FAFB' : 'white'),
                border: isActive ? `2px solid ${color}40` : '2px solid transparent',
                transition: 'all 0.3s ease'
              }}
            >
              {/* Play button for individual line */}
              {showAudioButtons && lineAudio && (
                <button
                  onClick={() => playLineAudio(idx, lineAudio.audio_url)}
                  style={{
                    width: '36px', height: '36px', minWidth: '36px',
                    borderRadius: '50%',
                    background: linePlayingIndex === idx ? color : `${color}15`,
                    color: linePlayingIndex === idx ? 'white' : color,
                    border: `2px solid ${color}30`,
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s',
                    marginTop: '2px'
                  }}
                  title={linePlayingIndex === idx ? 'Stop' : `Play ${line.speaker}'s line`}
                >
                  {linePlayingIndex === idx ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '2px' }} />}
                </button>
              )}
              
              <div style={{ flex: 1 }}>
                <span style={{ 
                  fontWeight: '700', 
                  color: isActive ? color : '#6B7280', 
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  display: 'block',
                  marginBottom: '4px'
                }}>
                  {line.speaker}
                </span>
                <span style={{ 
                  color: isActive ? '#1F2937' : '#374151', 
                  fontSize: '15px',
                  lineHeight: '1.6',
                  fontWeight: isActive ? '500' : 'normal'
                }}>
                  {line.text}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
    
    return (
      <div>
        {/* Phase Indicator — adapts to whether questions exist */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: listeningPhase === 'listen' ? color : '#9CA3AF' }}>
            <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: listeningPhase === 'listen' ? color : '#E5E7EB', color: listeningPhase === 'listen' ? 'white' : '#9CA3AF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>1</span>
            <span style={{ fontWeight: listeningPhase === 'listen' ? 'bold' : 'normal' }}>Listen</span>
          </div>
          <div style={{ width: '40px', height: '2px', background: '#E5E7EB' }} />
          {hasQuestions ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: listeningPhase === 'questions' ? color : '#9CA3AF' }}>
                <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: listeningPhase === 'questions' ? color : '#E5E7EB', color: listeningPhase === 'questions' ? 'white' : '#9CA3AF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>2</span>
                <span style={{ fontWeight: listeningPhase === 'questions' ? 'bold' : 'normal' }}>Answer</span>
              </div>
              <div style={{ width: '40px', height: '2px', background: '#E5E7EB' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: listeningPhase === 'review' ? color : '#9CA3AF' }}>
                <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: listeningPhase === 'review' ? color : '#E5E7EB', color: listeningPhase === 'review' ? 'white' : '#9CA3AF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>3</span>
                <span style={{ fontWeight: listeningPhase === 'review' ? 'bold' : 'normal' }}>Review</span>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: listeningPhase === 'review' ? color : '#9CA3AF' }}>
              <span style={{ width: '32px', height: '32px', borderRadius: '50%', background: listeningPhase === 'review' ? color : '#E5E7EB', color: listeningPhase === 'review' ? 'white' : '#9CA3AF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>2</span>
              <span style={{ fontWeight: listeningPhase === 'review' ? 'bold' : 'normal' }}>Complete</span>
            </div>
          )}
        </div>

        {/* PHASE 1: LISTEN */}
        {listeningPhase === 'listen' && (
          <div>
            {/* Audio Player Card */}
            <div style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`, borderRadius: '24px', padding: '48px', color: 'white', textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎧</div>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>Listen Carefully</h2>
              <p style={{ opacity: 0.9, marginBottom: '32px' }}>
                {audioError 
                  ? 'Audio could not be loaded. Use the line-by-line player below instead.'
                  : hasAudio 
                    ? `Listen to the conversation. You can replay up to ${maxPlays} times.`
                    : 'Read the conversation and listen line by line below.'}
              </p>
              
              {/* ✅ FIXED: Show audio player only if audio exists AND no error */}
              {hasAudio && audioUrl && !audioError && (
                <>
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    preload="auto"
                    onEnded={handleAudioEnded}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onError={handleAudioError}
                    onCanPlay={() => console.log('🟢 Audio ready:', audioUrl)}
                    style={{ display: 'none' }}
                  />
                  
                  {/* Progress Bar */}
                  <div style={{ maxWidth: '400px', margin: '0 auto 24px' }}>
                    <div style={{ height: '8px', background: 'rgba(255,255,255,0.3)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(audioProgress / audioDuration) * 100 || 0}%`, background: 'white', transition: 'width 0.1s' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginTop: '8px', opacity: 0.8 }}>
                      <span>{formatTime(audioProgress)}</span>
                      <span>{formatTime(audioDuration)}</span>
                    </div>
                  </div>
                  
                  {/* Control Buttons */}
                  <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', alignItems: 'center' }}>
                    <button
                      onClick={handlePlayPause}
                      disabled={playCount >= maxPlays && !isPlaying}
                      style={{
                        width: '80px', height: '80px', borderRadius: '50%',
                        background: playCount >= maxPlays && !isPlaying ? 'rgba(255,255,255,0.3)' : 'white',
                        border: 'none', cursor: playCount >= maxPlays && !isPlaying ? 'not-allowed' : 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                      }}
                    >
                      {isPlaying ? <Pause size={36} color={color} /> : <Play size={36} color={color} style={{ marginLeft: '4px' }} />}
                    </button>
                    
                    {hasListened && playCount < maxPlays && (
                      <button
                        onClick={handleReplay}
                        style={{
                          padding: '12px 24px', background: 'rgba(255,255,255,0.2)',
                          border: '2px solid white', borderRadius: '30px', color: 'white',
                          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px',
                          fontWeight: '600'
                        }}
                      >
                        <SkipBack size={18} /> Replay ({maxPlays - playCount} left)
                      </button>
                    )}
                  </div>
                  
                  <p style={{ marginTop: '16px', fontSize: '14px', opacity: 0.7 }}>
                    Plays used: {playCount}/{maxPlays}
                  </p>
                </>
              )}
              
              {/* ✅ FIXED: Audio error message */}
              {audioError && (
                <div style={{ background: 'rgba(255,255,255,0.15)', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
                  <p style={{ margin: 0, fontSize: '15px' }}>
                    ⚠ Full audio unavailable. You can listen to each line individually below.
                  </p>
                </div>
              )}
              
              {/* ✅ FIXED: Always show proceed button - styled differently before/after listening */}
              <button
                onClick={() => setListeningPhase(hasQuestions ? 'questions' : 'review')}
                style={{
                  marginTop: '24px', padding: '16px 40px',
                  background: canProceed ? 'white' : 'rgba(255,255,255,0.25)',
                  color: canProceed ? color : 'rgba(255,255,255,0.8)',
                  border: canProceed ? 'none' : '2px solid rgba(255,255,255,0.4)',
                  borderRadius: '30px', fontWeight: 'bold', fontSize: '18px',
                  cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px',
                  boxShadow: canProceed ? '0 4px 20px rgba(0,0,0,0.2)' : 'none',
                  transition: 'all 0.3s ease'
                }}
              >
                <CheckCircle2 size={20} /> {hasQuestions ? "I'm Ready - Show Questions" : "I'm Done Listening - Continue"}
              </button>
            </div>
            
            {/* ✅ FIXED: ALWAYS show transcript with per-line audio (not just when !hasAudio) */}
            {content.transcript && (
              <div style={{ background: 'white', border: '2px solid #E5E7EB', borderRadius: '16px', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
                  <h3 style={{ color: '#1F2937', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    📖 {hasAudio && !audioError ? 'Follow Along' : 'Read the Conversation'}
                  </h3>
                  {/* Read Along button if line audios available */}
                  {hasLineAudio && (
                    <button
                      onClick={() => readAlongMode ? stopReadAlong() : startReadAlong(lineAudios, 0)}
                      style={{
                        padding: '8px 16px',
                        background: readAlongMode ? '#EF4444' : `${color}15`,
                        color: readAlongMode ? 'white' : color,
                        border: `2px solid ${readAlongMode ? '#EF4444' : color}`,
                        borderRadius: '20px', cursor: 'pointer',
                        fontWeight: '600', fontSize: '14px',
                        display: 'flex', alignItems: 'center', gap: '6px'
                      }}
                    >
                      {readAlongMode ? <><Pause size={14} /> Stop</> : <><Headphones size={14} /> Listen & Read Along</>}
                    </button>
                  )}
                </div>
                {content.transcript.context && (
                  <p style={{ color: '#6B7280', fontStyle: 'italic', marginBottom: '16px' }}>{content.transcript.context}</p>
                )}
                <TranscriptWithAudio showAudioButtons={hasLineAudio} highlightActive={true} />
                
                {/* ✅ If no line audio either, still let user read and proceed */}
                {!hasLineAudio && !hasAudio && (
                  <p style={{ color: '#9CA3AF', fontSize: '13px', marginTop: '12px', textAlign: 'center' }}>
                    Read the conversation above, then click "I'm Ready" to answer questions.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: QUESTIONS — only shown when questions exist */}
        {listeningPhase === 'questions' && hasQuestions && (
          <div>
            <div style={{ background: '#F0F9FF', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px', borderLeft: `4px solid ${color}` }}>
              <p style={{ margin: 0, color: '#1E40AF' }}>
                📝 Answer the questions based on what you heard. Choose the best answer for each question.
              </p>
            </div>
            
            {/* Questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {questions.map((q, idx) => {
                const qId = String(q.id);
                return (
                  <div key={idx} style={{ padding: '20px', background: 'white', border: '2px solid #E5E7EB', borderRadius: '12px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', background: color, color: 'white', borderRadius: '50%', marginRight: '12px', fontSize: '14px', fontWeight: 'bold' }}>{idx + 1}</span>
                      <span style={{ fontSize: '16px', color: '#1F2937' }}>{q.question}</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginLeft: '40px' }}>
                      {q.options?.map((opt, optIdx) => {
                        const isSelected = userAnswers[qId] === String(optIdx);
                        return (
                          <label key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: isSelected ? `${color}15` : '#F9FAFB', border: `2px solid ${isSelected ? color : '#E5E7EB'}`, borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s' }}>
                            <input
                              type="radio"
                              name={`q-${qId}`}
                              value={String(optIdx)}
                              checked={isSelected}
                              onChange={() => setUserAnswers({ ...userAnswers, [qId]: String(optIdx) })}
                              style={{ accentColor: color }}
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    
                    {q.hint && (
                      <div style={{ marginTop: '12px', marginLeft: '40px', padding: '8px 12px', background: '#FEF3C7', borderRadius: '6px', fontSize: '14px', color: '#92400E' }}>
                        💡 Hint: {q.hint}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Submit Button */}
            <button
              onClick={submitAnswers}
              disabled={saving || Object.keys(userAnswers).length < questions.length}
              style={{
                marginTop: '24px', padding: '16px 32px', width: '100%',
                background: saving || Object.keys(userAnswers).length < questions.length ? '#9CA3AF' : color,
                color: 'white', border: 'none', borderRadius: '12px',
                fontWeight: 'bold', cursor: saving || Object.keys(userAnswers).length < questions.length ? 'not-allowed' : 'pointer',
                fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              {saving ? (
                <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> Submitting...</>
              ) : (
                <><CheckCircle2 size={20} /> Submit Answers ({Object.keys(userAnswers).length}/{questions.length})</>
              )}
            </button>
          </div>
        )}

        {/* PHASE 3: REVIEW */}
        {listeningPhase === 'review' && (
          <div>
            {/* Results Card */}
            {quizResults && (
              <div style={{ padding: '32px', background: quizResults.passed ? '#D1FAE5' : '#FEE2E2', borderRadius: '20px', marginBottom: '24px', textAlign: 'center' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>{quizResults.passed ? '🎉' : '📚'}</div>
                <h2 style={{ fontSize: '28px', color: quizResults.passed ? '#065F46' : '#991B1B', marginBottom: '8px' }}>
                  {quizResults.passed ? 'Excellent Work!' : 'Keep Practicing!'}
                </h2>
                <p style={{ fontSize: '48px', fontWeight: 'bold', color: quizResults.passed ? '#10B981' : '#EF4444', margin: '8px 0' }}>
                  {quizResults.score}%
                </p>
                <p style={{ color: quizResults.passed ? '#065F46' : '#991B1B' }}>
                  {quizResults.correct_answers} of {quizResults.total_questions} correct
                </p>
                {quizResults.passed && quizResults.points_earned > 0 && (
                  <p style={{ color: '#10B981', fontWeight: '600', marginTop: '8px' }}>
                    +{quizResults.points_earned} points earned!
                  </p>
                )}
                {!quizResults.passed && (
                  <button onClick={resetQuiz} style={{ marginTop: '16px', padding: '12px 24px', background: color, color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <RotateCcw size={18} /> Try Again
                  </button>
                )}
              </div>
            )}
            
            {/* Answer Review */}
            {quizResults?.results && (
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>📋 Your Answers</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {quizResults.results.map((r, idx) => {
                    const q = (content.comprehension_questions || content.questions || [])[idx];
                    return (
                      <div key={idx} style={{ padding: '16px', background: r.correct ? '#D1FAE5' : '#FEE2E2', borderRadius: '12px', border: `2px solid ${r.correct ? '#10B981' : '#EF4444'}` }}>
                        <p style={{ fontWeight: '600', marginBottom: '8px' }}>Q{idx + 1}: {q?.question}</p>
                        <p style={{ margin: '4px 0', color: r.correct ? '#065F46' : '#991B1B' }}>
                          Your answer: {r.user_answer !== undefined ? q?.options?.[parseInt(r.user_answer)] || r.user_answer : 'Not answered'}
                        </p>
                        {!r.correct && (
                          <p style={{ margin: '4px 0', color: '#065F46' }}>
                            Correct: {r.correct_answer}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* 🎧 Transcript with Audio Playback */}
            {content.transcript && (
              <div style={{ background: 'white', border: '2px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden', marginBottom: '24px' }}>
                {/* Transcript Header with Controls */}
                <div style={{ 
                  padding: '20px 24px', 
                  background: `linear-gradient(135deg, ${color}08 0%, ${color}15 100%)`,
                  borderBottom: '2px solid #E5E7EB',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  flexWrap: 'wrap', gap: '12px'
                }}>
                  <h3 style={{ color: '#1F2937', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Headphones size={22} style={{ color: color }} />
                    Transcript — Listen & Read
                  </h3>
                  
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    {/* Full Audio Replay Button */}
                    {hasAudio && audioUrl && !audioError && (
                      <button
                        onClick={() => {
                          if (audioRef.current) {
                            if (isPlaying) {
                              audioRef.current.pause();
                              setIsPlaying(false);
                            } else {
                              audioRef.current.currentTime = 0;
                              audioRef.current.play().then(() => {
                                setIsPlaying(true);
                              }).catch(err => {
                                console.error('🔴 Review play failed:', err);
                                setAudioError(true);
                              });
                            }
                          }
                        }}
                        style={{
                          padding: '8px 16px',
                          background: isPlaying ? '#EF4444' : `${color}`,
                          color: 'white',
                          border: 'none',
                          borderRadius: '20px', cursor: 'pointer',
                          fontWeight: '600', fontSize: '14px',
                          display: 'flex', alignItems: 'center', gap: '6px',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}
                      >
                        {isPlaying ? <><Pause size={14} /> Pause Full Audio</> : <><Play size={14} /> Play Full Audio</>}
                      </button>
                    )}
                    
                    {/* Read Along Button */}
                    {hasLineAudio && (
                      <button
                        onClick={() => readAlongMode ? stopReadAlong() : startReadAlong(lineAudios, 0)}
                        style={{
                          padding: '8px 16px',
                          background: readAlongMode ? '#EF4444' : 'white',
                          color: readAlongMode ? 'white' : color,
                          border: `2px solid ${readAlongMode ? '#EF4444' : color}`,
                          borderRadius: '20px', cursor: 'pointer',
                          fontWeight: '600', fontSize: '14px',
                          display: 'flex', alignItems: 'center', gap: '6px'
                        }}
                      >
                        {readAlongMode ? <><Pause size={14} /> Stop Read Along</> : <><Volume2 size={14} /> Listen Line by Line</>}
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Hidden audio element for full replay in review */}
                {hasAudio && audioUrl && !audioError && (
                  <audio
                    ref={audioRef}
                    src={audioUrl}
                    preload="auto"
                    onEnded={() => setIsPlaying(false)}
                    onError={handleAudioError}
                    style={{ display: 'none' }}
                  />
                )}
                
                {/* Context */}
                {content.transcript.context && (
                  <div style={{ padding: '16px 24px', background: '#FFFBEB', borderBottom: '1px solid #FDE68A' }}>
                    <p style={{ color: '#92400E', fontStyle: 'italic', margin: 0, fontSize: '14px' }}>
                      📍 {content.transcript.context}
                    </p>
                  </div>
                )}
                
                {/* Dialogue Lines with Audio Buttons */}
                <div style={{ padding: '20px 24px' }}>
                  {hasLineAudio && (
                    <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Volume2 size={14} /> Click the play button next to each line to hear it spoken
                    </p>
                  )}
                  <TranscriptWithAudio showAudioButtons={hasLineAudio} highlightActive={true} />
                </div>
              </div>
            )}
            
            {/* Key Vocabulary */}
            {(content.key_vocabulary || content.vocabulary_in_context)?.length > 0 && (
              <div style={{ background: 'white', border: '2px solid #E5E7EB', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
                <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>📚 Key Vocabulary</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {(content.key_vocabulary || content.vocabulary_in_context).map((v, idx) => (
                    <div key={idx} style={{ padding: '12px 16px', background: '#F0F9FF', borderRadius: '8px' }}>
                      <span style={{ fontWeight: '600', color: color }}>{v.word}</span>
                      {v.pronunciation && <span style={{ color: '#6B7280', marginLeft: '8px' }}>{v.pronunciation}</span>}
                      <span style={{ color: '#374151' }}> - {v.meaning || v.definition}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Tips */}
            {content.tips?.length > 0 && (
              <div style={{ background: '#FEF3C7', padding: '20px', borderRadius: '12px', marginBottom: '24px' }}>
                <h4 style={{ color: '#92400E', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Lightbulb size={20} /> Listening Tips
                </h4>
                <ul style={{ margin: 0, paddingLeft: '20px' }}>
                  {content.tips.map((tip, idx) => (
                    <li key={idx} style={{ color: '#92400E', marginBottom: '8px' }}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* ✅ Mark Complete for listening lessons WITHOUT quiz */}
            {!hasQuestions && (
              <div style={{ marginBottom: '24px' }}>
                {isLessonComplete(activeLesson?.path?.skill, activeLesson?.module?.id, activeLesson?.lesson?.id) ? (
                  <div style={{ padding: '16px 32px', background: '#D1FAE5', color: '#065F46', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <CheckCircle2 size={20} /> Completed! +{activeLesson?.lesson?.points || 0} points
                  </div>
                ) : (
                  <button
                    onClick={handleCompleteLesson}
                    disabled={saving}
                    style={{
                      padding: '16px 32px', width: '100%',
                      background: saving ? '#9CA3AF' : color, color: 'white', border: 'none',
                      borderRadius: '12px', fontWeight: 'bold',
                      cursor: saving ? 'not-allowed' : 'pointer',
                      fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                    }}
                  >
                    {saving ? (
                      <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</>
                    ) : (
                      <><CheckCircle2 size={20} /> Mark as Complete (+{activeLesson?.lesson?.points || 0} pts)</>
                    )}
                  </button>
                )}
              </div>
            )}
            
            {/* ✅ Back to Learning Path — always shown (not just when passed) */}
            {(quizResults?.passed || !hasQuestions || quizResults) && (
              <button
                onClick={() => { setActiveLesson(null); setLessonContent(null); stopReadAlong(); }}
                style={{
                  padding: '16px 32px', width: '100%',
                  background: quizResults?.passed || !hasQuestions ? '#10B981' : '#6B7280', color: 'white', border: 'none',
                  borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer',
                  fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                }}
              >
                <ArrowLeft size={20} /> Back to Learning Path
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  // ==================== OTHER CONTENT RENDERING COMPONENTS ====================

  // Vocabulary Lesson Component
  const VocabularyLesson = ({ content, color }) => (
    <div>
      {content.introduction && (
        <div style={{ background: '#F0F9FF', padding: '20px', borderRadius: '12px', marginBottom: '24px', borderLeft: `4px solid ${color}` }}>
          <p style={{ color: '#1E40AF', margin: 0 }}>{content.introduction}</p>
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {content.words?.map((word, idx) => (
          <div key={idx} style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F2937', margin: 0 }}>{word.word}</h3>
                <span style={{ color: '#6B7280', fontSize: '14px' }}>{word.pronunciation} • {word.part_of_speech}</span>
              </div>
              <button style={{ background: `${color}20`, border: 'none', borderRadius: '8px', padding: '8px 12px', cursor: 'pointer', color: color }}>
                <Volume2 size={18} />
              </button>
            </div>
            <p style={{ fontSize: '16px', color: '#374151', marginBottom: '16px' }}>{word.definition}</p>
            <div style={{ background: '#F9FAFB', padding: '12px 16px', borderRadius: '8px', marginBottom: '12px' }}>
              <span style={{ fontWeight: '600', color: '#6B7280', fontSize: '12px' }}>EXAMPLE</span>
              <p style={{ margin: '4px 0 0 0', color: '#1F2937', fontStyle: 'italic' }}>"{word.example}"</p>
            </div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {word.synonyms?.length > 0 && <div><span style={{ fontSize: '12px', color: '#6B7280', fontWeight: '600' }}>SYNONYMS: </span><span style={{ fontSize: '14px', color: '#374151' }}>{word.synonyms.join(', ')}</span></div>}
              {word.collocations?.length > 0 && <div><span style={{ fontSize: '12px', color: '#6B7280', fontWeight: '600' }}>COLLOCATIONS: </span><span style={{ fontSize: '14px', color: '#374151' }}>{word.collocations.join(', ')}</span></div>}
            </div>
            {word.tip && <div style={{ marginTop: '12px', padding: '8px 12px', background: '#FEF3C7', borderRadius: '6px' }}><span style={{ fontSize: '12px', color: '#92400E' }}>💡 {word.tip}</span></div>}
          </div>
        ))}
      </div>
      {content.tips?.length > 0 && (
        <div style={{ background: '#FEF3C7', padding: '20px', borderRadius: '12px', marginTop: '24px' }}>
          <h4 style={{ color: '#92400E', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}><Lightbulb size={20} /> Learning Tips</h4>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>{content.tips.map((tip, idx) => <li key={idx} style={{ color: '#92400E', marginBottom: '8px' }}>{tip}</li>)}</ul>
        </div>
      )}
      {content.summary && (
        <div style={{ background: '#ECFDF5', padding: '16px 20px', borderRadius: '12px', marginTop: '24px' }}>
          <h4 style={{ color: '#065F46', marginBottom: '8px' }}>📌 Key Takeaways</h4>
          <p style={{ color: '#065F46', margin: 0 }}>{content.summary}</p>
        </div>
      )}
    </div>
  );

  // Grammar/Tenses Lesson Component
  const GrammarLesson = ({ content, color }) => (
    <div>
      {content.introduction && (
        <div style={{ background: '#F0F9FF', padding: '20px', borderRadius: '12px', marginBottom: '24px', borderLeft: `4px solid ${color}` }}>
          <p style={{ color: '#1E40AF', margin: 0 }}>{content.introduction}</p>
        </div>
      )}
      {content.rules?.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>📚 Rules</h3>
          {content.rules.map((rule, idx) => (
            <div key={idx} style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '24px', marginBottom: '16px' }}>
              <h4 style={{ color: color, marginBottom: '12px' }}>{rule.rule}</h4>
              <p style={{ color: '#374151', marginBottom: '16px' }}>{rule.explanation}</p>
              {rule.formula && <div style={{ background: '#F3F4F6', padding: '12px 16px', borderRadius: '8px', fontFamily: 'monospace', marginBottom: '16px' }}>{rule.formula}</div>}
              {rule.examples?.map((ex, i) => (
                <div key={i} style={{ padding: '12px', background: ex.incorrect ? '#FEE2E2' : '#D1FAE5', borderRadius: '8px', marginBottom: '8px' }}>
                  <div style={{ fontWeight: '500', color: ex.incorrect ? '#991B1B' : '#065F46' }}>{ex.correct || ex.sentence || ex.incorrect}</div>
                  {ex.explanation && <div style={{ fontSize: '14px', color: ex.incorrect ? '#991B1B' : '#065F46', marginTop: '4px' }}>{ex.explanation}</div>}
                </div>
              ))}
              {rule.common_mistakes?.map((m, i) => (
                <div key={i} style={{ marginTop: '12px' }}>
                  <div style={{ color: '#DC2626', fontSize: '14px' }}>❌ {m.wrong || m.mistake}</div>
                  <div style={{ color: '#059669', fontSize: '14px' }}>✅ {m.correct || m.correction} - {m.explanation}</div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {content.signal_words?.length > 0 && (
        <div style={{ background: '#EDE9FE', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px' }}>
          <h4 style={{ color: '#5B21B6', marginBottom: '8px' }}>🔑 Signal Words</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>{content.signal_words.map((w, i) => <span key={i} style={{ padding: '4px 12px', background: 'white', borderRadius: '20px', fontSize: '14px', color: '#5B21B6' }}>{w}</span>)}</div>
        </div>
      )}
      {content.tips?.length > 0 && (
        <div style={{ background: '#FEF3C7', padding: '20px', borderRadius: '12px' }}>
          <h4 style={{ color: '#92400E', marginBottom: '12px' }}><Lightbulb size={20} /> Tips</h4>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>{content.tips.map((tip, idx) => <li key={idx} style={{ color: '#92400E', marginBottom: '8px' }}>{tip}</li>)}</ul>
        </div>
      )}
    </div>
  );

  // Writing Lesson Component - Student-Friendly Design
  const WritingLesson = ({ content, color }) => {
    const [showFullModel, setShowFullModel] = useState(false);
    const [activeExpCategory, setActiveExpCategory] = useState(0);
    
    // Step counter for numbered sections
    let stepNum = 0;
    const nextStep = () => ++stepNum;
    
    return (
    <div>
      {/* 🎯 What You'll Learn - Clear Goals */}
      {content.introduction && (
        <div style={{ background: `linear-gradient(135deg, ${color}10 0%, ${color}05 100%)`, padding: '24px', borderRadius: '16px', marginBottom: '28px', border: `2px solid ${color}25` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🎯</div>
            <h3 style={{ margin: 0, color: '#1F2937', fontSize: '18px' }}>What You Will Learn</h3>
          </div>
          <p style={{ color: '#374151', margin: 0, lineHeight: '1.7', fontSize: '16px' }}>{content.introduction}</p>
          {content.target_skills?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
              {content.target_skills.map((s, i) => (
                <span key={i} style={{ padding: '6px 14px', background: 'white', color: color, borderRadius: '20px', fontSize: '13px', fontWeight: '600', border: `1px solid ${color}30` }}>✓ {s}</span>
              ))}
            </div>
          )}
        </div>
      )}
      
      {/* 📝 STEP 1: Writing Strategies - Numbered & Clear */}
      {content.strategies?.length > 0 && (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' }}>{nextStep()}</div>
            <h3 style={{ margin: 0, color: '#1F2937', fontSize: '20px' }}>Learn the Strategy</h3>
          </div>
          {content.strategies.map((s, idx) => (
            <div key={idx} style={{ background: 'white', border: '2px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden', marginBottom: '16px' }}>
              {/* Strategy Header */}
              <div style={{ background: `${color}08`, padding: '18px 24px', borderBottom: '1px solid #E5E7EB' }}>
                <h4 style={{ color: color, margin: 0, fontSize: '17px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ background: color, color: 'white', width: '28px', height: '28px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px' }}>{String.fromCharCode(65 + idx)}</span>
                  {s.strategy}
                </h4>
              </div>
              {/* Strategy Body */}
              <div style={{ padding: '20px 24px' }}>
                <p style={{ color: '#374151', lineHeight: '1.8', marginBottom: '16px', fontSize: '15px' }}>{s.explanation}</p>
                {s.example && (
                  <div style={{ background: '#F0FDF4', padding: '16px 20px', borderRadius: '12px', borderLeft: `4px solid #10B981` }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#065F46', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📌 Example</p>
                    <p style={{ margin: 0, color: '#065F46', lineHeight: '1.8', fontSize: '15px' }}>{s.example}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* 💬 STEP 2: Useful Expressions - Tab-style Navigation */}
      {content.useful_expressions?.length > 0 && (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' }}>{nextStep()}</div>
            <h3 style={{ margin: 0, color: '#1F2937', fontSize: '20px' }}>Useful Phrases to Remember</h3>
          </div>
          
          <div style={{ background: 'white', border: '2px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden' }}>
            {/* Category Tabs */}
            <div style={{ display: 'flex', overflowX: 'auto', borderBottom: '2px solid #E5E7EB' }}>
              {content.useful_expressions.map((g, idx) => (
                <button key={idx} onClick={() => setActiveExpCategory(idx)} style={{
                  padding: '14px 20px', border: 'none', background: activeExpCategory === idx ? color : 'transparent',
                  color: activeExpCategory === idx ? 'white' : '#6B7280', fontWeight: '600', fontSize: '14px',
                  cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s', borderBottom: activeExpCategory === idx ? `3px solid ${color}` : '3px solid transparent',
                  minWidth: 'fit-content', flex: '1'
                }}>
                  {g.category}
                </button>
              ))}
            </div>
            
            {/* Active Category Content */}
            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '16px' }}>
                <p style={{ color: '#6B7280', fontSize: '13px', margin: '0 0 12px 0', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Use these phrases in your writing:</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {(content.useful_expressions[activeExpCategory]?.expressions || []).map((e, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px', background: `${color}08`, borderRadius: '10px', border: `1px solid ${color}20` }}>
                      <span style={{ width: '28px', height: '28px', borderRadius: '50%', background: `${color}20`, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', flexShrink: 0 }}>{i + 1}</span>
                      <span style={{ color: '#1F2937', fontSize: '16px', fontWeight: '500' }}>{e}</span>
                    </div>
                  ))}
                </div>
              </div>
              {content.useful_expressions[activeExpCategory]?.example && (
                <div style={{ background: '#FFFBEB', padding: '14px 18px', borderRadius: '10px', borderLeft: '4px solid #F59E0B' }}>
                  <p style={{ margin: 0, fontSize: '13px', color: '#92400E', fontWeight: '600', marginBottom: '4px' }}>✏️ Example in a sentence:</p>
                  <p style={{ margin: 0, color: '#78350F', fontSize: '15px', fontStyle: 'italic' }}>"{content.useful_expressions[activeExpCategory].example}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* ✨ STEP 3: Model Response - Expandable with Structure */}
      {content.model_response && (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' }}>{nextStep()}</div>
            <h3 style={{ margin: 0, color: '#1F2937', fontSize: '20px' }}>Study This Model Answer</h3>
          </div>
          
          <div style={{ background: 'white', border: '2px solid #10B981', borderRadius: '16px', overflow: 'hidden' }}>
            {/* Task */}
            {(content.model_response.task || content.model_response.question) && (
              <div style={{ background: '#ECFDF5', padding: '18px 24px', borderBottom: '2px solid #10B981' }}>
                <p style={{ margin: 0, color: '#065F46', fontWeight: '600', fontSize: '15px' }}>
                  📋 Task: {content.model_response.task || content.model_response.question}
                </p>
              </div>
            )}
            
            {/* Model Essay */}
            <div style={{ padding: '24px' }}>
              <p style={{ color: '#6B7280', fontSize: '13px', marginBottom: '12px', fontWeight: '600', textTransform: 'uppercase' }}>👇 Read this model answer carefully:</p>
              <div style={{ background: '#F9FAFB', padding: '20px', borderRadius: '12px', border: '1px solid #E5E7EB', marginBottom: '16px' }}>
                <p style={{ color: '#1F2937', lineHeight: '2.0', whiteSpace: 'pre-wrap', margin: 0, fontSize: '15px' }}>{content.model_response.response}</p>
              </div>
              
              {content.model_response.word_count && (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', background: '#EFF6FF', borderRadius: '20px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '14px' }}>📊</span>
                  <span style={{ color: '#1D4ED8', fontSize: '14px', fontWeight: '600' }}>{content.model_response.word_count} words</span>
                </div>
              )}
              
              {/* Structure Breakdown - Visual */}
              {content.model_response.structure_analysis?.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <p style={{ color: '#1F2937', fontWeight: '600', fontSize: '15px', marginBottom: '12px' }}>📐 How This Essay is Built:</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {content.model_response.structure_analysis.map((s, idx) => {
                      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];
                      const c = colors[idx % colors.length];
                      return (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: `${c}08`, borderRadius: '10px', borderLeft: `4px solid ${c}` }}>
                          <div style={{ minWidth: '120px' }}>
                            <span style={{ fontWeight: '700', color: c, fontSize: '14px' }}>{s.paragraph}</span>
                          </div>
                          <span style={{ color: '#374151', fontSize: '14px', flex: 1 }}>{s.purpose}</span>
                          <span style={{ color: '#6B7280', fontSize: '13px', fontWeight: '600', whiteSpace: 'nowrap' }}>~{s.words} words</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* ⚠️ STEP 4: Common Errors - Side by Side Comparison */}
      {content.common_errors?.length > 0 && (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#EF4444', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' }}>{nextStep()}</div>
            <h3 style={{ margin: 0, color: '#1F2937', fontSize: '20px' }}>Avoid These Mistakes</h3>
          </div>
          {content.common_errors.map((e, idx) => (
            <div key={idx} style={{ background: 'white', border: '2px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden', marginBottom: '16px' }}>
              <div style={{ background: '#FEF2F2', padding: '14px 24px', borderBottom: '1px solid #FECACA' }}>
                <h4 style={{ color: '#991B1B', margin: 0, fontSize: '16px' }}>⚠️ {e.error}</h4>
              </div>
              <div style={{ padding: '20px 24px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ padding: '14px 16px', background: '#FEE2E2', borderRadius: '10px', position: 'relative' }}>
                    <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#991B1B', fontWeight: '700', textTransform: 'uppercase' }}>❌ Wrong</p>
                    <p style={{ margin: 0, color: '#991B1B', fontSize: '15px', lineHeight: '1.6' }}>{e.example}</p>
                  </div>
                  <div style={{ padding: '14px 16px', background: '#D1FAE5', borderRadius: '10px', position: 'relative' }}>
                    <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#065F46', fontWeight: '700', textTransform: 'uppercase' }}>✅ Correct</p>
                    <p style={{ margin: 0, color: '#065F46', fontSize: '15px', lineHeight: '1.6' }}>{e.correction}</p>
                  </div>
                </div>
                {e.tip && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 14px', background: '#FFFBEB', borderRadius: '8px' }}>
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>💡</span>
                    <p style={{ margin: 0, color: '#92400E', fontSize: '14px', lineHeight: '1.5' }}><strong>Remember:</strong> {e.tip}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* 💡 STEP 5: Tips - Key Takeaways */}
      {content.tips?.length > 0 && (
        <div style={{ background: `linear-gradient(135deg, #FEF3C7 0%, #FFFBEB 100%)`, padding: '24px', borderRadius: '16px', border: '2px solid #F59E0B30' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#F59E0B', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '16px' }}>💡</div>
            <h3 style={{ margin: 0, color: '#92400E', fontSize: '18px' }}>Key Takeaways</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {content.tips.map((tip, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '12px 16px', background: 'rgba(255,255,255,0.7)', borderRadius: '10px' }}>
                <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: '#F59E0B', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 'bold', flexShrink: 0 }}>{idx + 1}</span>
                <p style={{ margin: 0, color: '#78350F', fontSize: '15px', lineHeight: '1.5' }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
    );
  };

  // Generic Lesson Component (Reading, Writing, Speaking - NOT Listening)
  const GenericLesson = ({ content, color }) => (
    <div>
      {content.introduction && (
        <div style={{ background: '#F0F9FF', padding: '20px', borderRadius: '12px', marginBottom: '24px', borderLeft: `4px solid ${color}` }}>
          <p style={{ color: '#1E40AF', margin: 0 }}>{content.introduction}</p>
        </div>
      )}
      {content.skill_focus && <div style={{ marginBottom: '24px' }}><span style={{ padding: '6px 16px', background: `${color}20`, color: color, borderRadius: '20px', fontSize: '14px', fontWeight: '600' }}>Focus: {content.skill_focus}</span></div>}
      {content.strategies?.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>🎯 Strategies</h3>
          {content.strategies.map((s, idx) => (
            <div key={idx} style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '20px', marginBottom: '12px' }}>
              <h4 style={{ color: color, marginBottom: '8px' }}>{s.strategy}</h4>
              <p style={{ color: '#374151', marginBottom: '8px' }}>{s.explanation}</p>
              {s.example && <div style={{ background: '#F9FAFB', padding: '12px', borderRadius: '8px', fontSize: '14px', fontStyle: 'italic' }}>{s.example}</div>}
            </div>
          ))}
        </div>
      )}
      {content.practice_passage && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>📖 Reading Passage</h3>
          <div style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: '16px', padding: '24px' }}>
            {content.practice_passage.title && <h4 style={{ color: '#1F2937', marginBottom: '12px' }}>{content.practice_passage.title}</h4>}
            <p style={{ color: '#374151', lineHeight: '1.8', whiteSpace: 'pre-wrap' }}>{content.practice_passage.text}</p>
          </div>
        </div>
      )}
      {content.sample_questions?.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>🎤 Sample Questions</h3>
          {content.sample_questions.map((q, idx) => (
            <div key={idx} style={{ padding: '16px', background: '#F9FAFB', borderRadius: '12px', marginBottom: '12px', borderLeft: `4px solid ${color}` }}>
              <p style={{ color: '#1F2937', fontWeight: '500', margin: 0 }}>{q.question}</p>
              {q.topic && <span style={{ fontSize: '12px', color: '#6B7280' }}>Topic: {q.topic}</span>}
            </div>
          ))}
        </div>
      )}
      {content.useful_expressions?.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>💬 Useful Expressions</h3>
          {content.useful_expressions.map((g, idx) => (
            <div key={idx} style={{ background: 'white', border: '1px solid #E5E7EB', borderRadius: '12px', padding: '16px', marginBottom: '12px' }}>
              <h4 style={{ color: color, marginBottom: '12px' }}>{g.category}</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(g.expressions || g.phrases || []).map((e, i) => <span key={i} style={{ padding: '6px 12px', background: '#F3F4F6', borderRadius: '6px', fontSize: '14px' }}>{e}</span>)}
              </div>
            </div>
          ))}
        </div>
      )}
      {content.model_response && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ color: '#1F2937', marginBottom: '16px' }}>✨ Model Response</h3>
          <div style={{ background: '#ECFDF5', borderRadius: '16px', padding: '24px' }}>
            <p style={{ color: '#065F46', fontWeight: '600', marginBottom: '12px' }}>Q: {content.model_response.question}</p>
            <p style={{ color: '#374151', lineHeight: '1.8', marginBottom: '16px' }}>{content.model_response.response}</p>
            {content.model_response.annotations?.length > 0 && (
              <div style={{ borderTop: '1px solid #A7F3D0', paddingTop: '16px' }}>
                <h5 style={{ color: '#065F46', marginBottom: '8px' }}>Key Points:</h5>
                {content.model_response.annotations.map((a, idx) => <div key={idx} style={{ fontSize: '14px', color: '#065F46', marginBottom: '4px' }}>• <strong>{a.highlight}</strong>: {a.tip || a.comment || a.technique}</div>)}
              </div>
            )}
          </div>
        </div>
      )}
      {content.tips?.length > 0 && (
        <div style={{ background: '#FEF3C7', padding: '20px', borderRadius: '12px' }}>
          <h4 style={{ color: '#92400E', marginBottom: '12px' }}><Lightbulb size={20} /> Tips</h4>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>{content.tips.map((tip, idx) => <li key={idx} style={{ color: '#92400E', marginBottom: '8px' }}>{tip}</li>)}</ul>
        </div>
      )}
    </div>
  );

  // Exercise/Quiz Content Component (for non-listening)
  const ExerciseQuizContent = ({ content, color, isQuiz }) => {
    const questions = isQuiz ? content.questions : content.exercises;
    
    return (
      <div>
        <div style={{ background: '#F0F9FF', padding: '16px 20px', borderRadius: '12px', marginBottom: '24px' }}>
          <p style={{ margin: 0, color: '#1E40AF' }}>{content.instructions}</p>
        </div>
        
        {isQuiz && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', padding: '16px 20px', background: '#F9FAFB', borderRadius: '12px', flexWrap: 'wrap', gap: '12px' }}>
            <div><span style={{ fontWeight: '600' }}>Questions: </span>{questions?.length || 0}</div>
            <div><span style={{ fontWeight: '600' }}>Passing Score: </span>{content.passing_score || 70}%</div>
            {content.time_limit && <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={18} /><span>{Math.floor(content.time_limit / 60)} min</span></div>}
          </div>
        )}
        
        {!isQuiz && content.word_bank?.length > 0 && (
          <div style={{ background: '#F9FAFB', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
            <span style={{ fontWeight: '600', color: '#6B7280', fontSize: '12px' }}>WORD BANK: </span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
              {content.word_bank.map((w, i) => <span key={i} style={{ padding: '6px 12px', background: 'white', border: '1px solid #E5E7EB', borderRadius: '6px', fontSize: '14px' }}>{w}</span>)}
            </div>
          </div>
        )}
        
        {quizSubmitted && quizResults && (
          <div style={{ padding: '24px', background: quizResults.passed ? '#D1FAE5' : '#FEE2E2', borderRadius: '16px', marginBottom: '24px', textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>{quizResults.passed ? '🎉' : '📚'}</div>
            <h3 style={{ fontSize: '24px', color: quizResults.passed ? '#065F46' : '#991B1B', marginBottom: '8px' }}>{quizResults.passed ? 'Congratulations!' : 'Keep Practicing!'}</h3>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: quizResults.passed ? '#10B981' : '#EF4444', margin: '8px 0' }}>{quizResults.score}%</p>
            <p style={{ color: quizResults.passed ? '#065F46' : '#991B1B' }}>{quizResults.correct_answers} of {quizResults.total_questions} correct</p>
            {quizResults.passed && quizResults.points_earned > 0 && <p style={{ color: '#10B981', fontWeight: '600', marginTop: '8px' }}>+{quizResults.points_earned} points earned!</p>}
            {!quizResults.passed && <button onClick={resetQuiz} style={{ marginTop: '16px', padding: '12px 24px', background: color, color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}><RotateCcw size={18} />Try Again</button>}
          </div>
        )}
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {questions?.map((q, idx) => {
            const qId = String(q.id);
            const result = quizResults?.results?.find(r => String(r.question_id) === qId);
            const isCorrect = result?.correct;
            
            return (
              <div key={idx} style={{ padding: '20px', background: quizSubmitted ? (isCorrect ? '#D1FAE5' : '#FEE2E2') : 'white', border: `2px solid ${quizSubmitted ? (isCorrect ? '#10B981' : '#EF4444') : '#E5E7EB'}`, borderRadius: '12px' }}>
                <div style={{ marginBottom: '12px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', background: color, color: 'white', borderRadius: '50%', marginRight: '12px', fontSize: '14px', fontWeight: 'bold' }}>{q.id}</span>
                  <span style={{ fontSize: '16px', color: '#1F2937' }}>{q.question}</span>
                </div>
                
                {q.options?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginLeft: '40px' }}>
                    {q.options.map((opt, optIdx) => {
                      const optVal = isQuiz ? String(optIdx) : opt;
                      const isSelected = userAnswers[qId] === optVal;
                      return (
                        <label key={optIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: isSelected ? `${color}15` : '#F9FAFB', border: `1px solid ${isSelected ? color : '#E5E7EB'}`, borderRadius: '8px', cursor: quizSubmitted ? 'default' : 'pointer' }}>
                          <input type="radio" name={`q-${qId}`} value={optVal} checked={isSelected} onChange={() => !quizSubmitted && setUserAnswers({ ...userAnswers, [qId]: optVal })} disabled={quizSubmitted} style={{ accentColor: color }} />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                ) : (
                  <input type="text" value={userAnswers[qId] || ''} onChange={(e) => !quizSubmitted && setUserAnswers({ ...userAnswers, [qId]: e.target.value })} disabled={quizSubmitted} placeholder="Type your answer..." style={{ marginLeft: '40px', width: 'calc(100% - 40px)', maxWidth: '300px', padding: '12px 16px', border: '2px solid #E5E7EB', borderRadius: '8px', fontSize: '16px' }} />
                )}
                
                {!quizSubmitted && q.hint && <div style={{ marginTop: '12px', marginLeft: '40px', padding: '8px 12px', background: '#FEF3C7', borderRadius: '6px', fontSize: '14px', color: '#92400E' }}>💡 Hint: {q.hint}</div>}
                
                {quizSubmitted && result && (
                  <div style={{ marginTop: '12px', marginLeft: '40px', padding: '12px', background: isCorrect ? '#ECFDF5' : '#FEF2F2', borderRadius: '8px' }}>
                    {!isCorrect && <p style={{ margin: '0 0 8px 0', color: '#991B1B' }}><strong>Correct answer:</strong> {result.correct_answer}</p>}
                    {q.explanation && <p style={{ margin: 0, color: isCorrect ? '#065F46' : '#991B1B', fontSize: '14px' }}>{q.explanation}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        
        {!quizSubmitted && questions?.length > 0 && (
          <button onClick={submitAnswers} disabled={saving || Object.keys(userAnswers).length === 0} style={{ marginTop: '24px', padding: '16px 32px', background: saving ? '#9CA3AF' : color, color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: saving || Object.keys(userAnswers).length === 0 ? 'not-allowed' : 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {saving ? <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />Submitting...</> : <><CheckCircle2 size={20} />Submit Answers</>}
          </button>
        )}
      </div>
    );
  };

  // ✅ Render appropriate content component based on type
  const renderLessonContent = () => {
    if (!lessonContent?.content) return null;
    const content = lessonContent.content;
    const color = activeLesson?.path?.color || '#3B82F6';
    
    // 🎧 LISTENING - Use special component
    if (lessonContent.skill === 'listening') {
      return <ListeningLessonContent content={content} color={color} />;
    }
    
    // Exercise/Quiz for other skills
    if (lessonContent.type === 'exercise' || lessonContent.type === 'quiz') {
      return <ExerciseQuizContent content={content} color={color} isQuiz={lessonContent.type === 'quiz'} />;
    }
    
    // Regular lessons by skill
    switch (lessonContent.skill) {
      case 'vocabulary': return <VocabularyLesson content={content} color={color} />;
      case 'grammar':
      case 'tenses': return <GrammarLesson content={content} color={color} />;
      case 'writing': return <WritingLesson content={content} color={color} />;
      default: return <GenericLesson content={content} color={color} />;
    }
  };

  // ==================== RENDER VIEWS ====================

  // Loading state
  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <Loader2 size={64} style={{ animation: 'spin 1s linear infinite', marginBottom: '24px' }} />
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>Loading Your Learning Path...</p>
          <p style={{ fontSize: '14px', opacity: 0.8, marginTop: '8px' }}>Analyzing your assessment results</p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ✅ Active Lesson View
  if (activeLesson) {
    const { path, module, lesson } = activeLesson;
    const Icon = path.icon;
    const isComplete = isLessonComplete(path.skill, module.id, lesson.id);
    
    return (
      <div style={{ minHeight: '100vh', background: '#F3F4F6' }}>
        {/* Notification */}
        {notification && (
          <div style={{ position: 'fixed', top: '20px', right: '20px', padding: '16px 24px', background: notification.type === 'success' ? '#10B981' : notification.type === 'achievement' ? '#F59E0B' : notification.type === 'info' ? '#3B82F6' : '#EF4444', color: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 1000, animation: 'slideIn 0.3s ease', maxWidth: '400px' }}>
            {notification.message}
          </div>
        )}
        
        {/* Lesson Header */}
        <div style={{ background: path.gradient, padding: '24px', color: 'white' }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <button onClick={() => { setActiveLesson(null); setLessonContent(null); setContentError(null); setUserAnswers({}); setQuizSubmitted(false); setQuizResults(null); setListeningPhase('listen'); stopReadAlong(); }} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', padding: '8px 16px', borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <ArrowLeft size={18} />Back to Learning Path
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '60px', height: '60px', background: 'rgba(255,255,255,0.2)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={32} /></div>
              <div>
                <div style={{ fontSize: '14px', opacity: 0.9 }}>{module.title}</div>
                <h1 style={{ fontSize: '28px', fontWeight: 'bold', margin: '4px 0' }}>{lesson.title}</h1>
                <div style={{ display: 'flex', gap: '16px', fontSize: '14px', opacity: 0.9, flexWrap: 'wrap' }}>
                  <span>⏱️ {lesson.duration}</span>
                  <span>⭐ {lesson.points} points</span>
                  <span style={{ padding: '2px 8px', background: 'rgba(255,255,255,0.2)', borderRadius: '4px', textTransform: 'capitalize' }}>{lesson.type}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lesson Content Area */}
        <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 24px' }}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '48px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
            
            {/* Loading Content */}
            {loadingContent && (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <Loader2 size={48} style={{ animation: 'spin 1s linear infinite', color: path.color }} />
                <p style={{ marginTop: '16px', color: '#6B7280' }}>Loading lesson content...</p>
                <p style={{ fontSize: '14px', color: '#9CA3AF' }}>Generating personalized content for you</p>
              </div>
            )}
            
            {/* Content Error */}
            {contentError && !loadingContent && (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <AlertCircle size={48} style={{ color: '#EF4444', marginBottom: '16px' }} />
                <h3 style={{ color: '#991B1B', marginBottom: '8px' }}>Failed to Load Content</h3>
                <p style={{ color: '#6B7280', marginBottom: '24px' }}>{contentError}</p>
                <button onClick={() => fetchLessonContent(path.skill, module.id, lesson.id)} style={{ padding: '12px 24px', background: path.gradient, color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <RefreshCw size={18} />Try Again
                </button>
              </div>
            )}
            
            {/* ✅ ACTUAL CONTENT */}
            {lessonContent && !loadingContent && !contentError && (
              <>
                {renderLessonContent()}
                
                {/* Mark Complete button for LESSON type (NOT listening, quiz, or exercise) */}
                {lessonContent.type === 'lesson' && lessonContent.skill !== 'listening' && (
                  <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #E5E7EB', display: 'flex', justifyContent: 'center' }}>
                    {isComplete ? (
                      <div style={{ padding: '16px 32px', background: '#D1FAE5', color: '#065F46', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CheckCircle2 size={20} />Completed! +{lesson.points} points
                      </div>
                    ) : (
                      <button onClick={handleCompleteLesson} disabled={saving} style={{ padding: '16px 32px', background: saving ? '#9CA3AF' : path.gradient, color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px' }}>
                        {saving ? <><Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />Saving...</> : <><CheckCircle2 size={20} />Mark as Complete (+{lesson.points} pts)</>}
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        
        <style>{`
          @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
          @keyframes spin { to { transform: rotate(360deg); } }
          @media (max-width: 900px) {
            div[style*="grid-template-columns: 1fr 340px"] { grid-template-columns: 1fr !important; }
          }
        `}</style>
      </div>
    );
  }

  // ==================== MAIN LEARNING PATH VIEW ====================
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Notification */}
      {notification && (
        <div style={{ position: 'fixed', top: '20px', right: '20px', padding: '16px 24px', background: notification.type === 'success' ? '#10B981' : notification.type === 'achievement' ? '#F59E0B' : '#EF4444', color: 'white', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', zIndex: 1000, animation: 'slideIn 0.3s ease', maxWidth: '400px' }}>
          {notification.message}
        </div>
      )}
      
      {/* Navbar */}
      <nav style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <GraduationCap size={28} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'white' }}>Learning Path</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)' }}>Personalized for {user?.username || 'You'}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {/* XP Level Badge */}
            {xpInfo && (
              <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>{xpInfo.emoji || '🌱'}</span>
                <span style={{ fontWeight: 'bold', fontSize: '13px' }}>Lv.{xpInfo.level || 1}</span>
                <span style={{ fontSize: '11px', opacity: 0.8 }}>{xpInfo.name}</span>
              </div>
            )}
            <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Trophy size={18} /><span style={{ fontWeight: 'bold' }}>{stats.total_points || 0}</span><span style={{ fontSize: '12px', opacity: 0.8 }}>pts</span>
            </div>
            {stats.current_streak > 0 && (
              <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: '10px', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Flame size={18} /><span style={{ fontWeight: 'bold' }}>{stats.current_streak}</span><span style={{ fontSize: '12px', opacity: 0.8 }}>day streak</span>
              </div>
            )}
            <button onClick={() => router.push('/pre-assessment/today')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} />Today
            </button>
            <button onClick={() => router.push('/pre-assessment/progress')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} />Progress
            </button>
            <button onClick={() => router.push('/pre-assessment/results')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={18} />Results
            </button>
            <button onClick={() => router.push('/dashboard')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Home size={18} />Dashboard
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div style={{ padding: '40px 24px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          
          {/* Error Message */}
          {error && (
            <div style={{ background: '#FEE2E2', border: '1px solid #EF4444', borderRadius: '12px', padding: '16px 20px', marginBottom: '24px', color: '#991B1B', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <AlertCircle size={20} /><span><strong>Note:</strong> {error}. Using cached data if available.</span>
            </div>
          )}
          
          {/* Header */}
          <div style={{ background: 'white', borderRadius: '24px', padding: '40px', marginBottom: '32px', textAlign: 'center' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎯</div>
            <h1 style={{ fontSize: '40px', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '16px' }}>
              Your Personalized Learning Path
            </h1>
            <p style={{ fontSize: '18px', color: '#6B7280', maxWidth: '600px', margin: '0 auto' }}>
              Based on your assessment, we've created a customized learning journey to help you improve your weak areas step by step.
            </p>
            
            {/* Stats */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginTop: '32px', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: '36px', fontWeight: 'bold', color: '#667eea' }}>{learningPaths.length}</div><div style={{ fontSize: '14px', color: '#6B7280' }}>Learning Paths</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: '36px', fontWeight: 'bold', color: '#10B981' }}>{learningPaths.reduce((acc, p) => acc + (p.total_lessons || 0), 0)}</div><div style={{ fontSize: '14px', color: '#6B7280' }}>Total Lessons</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: '36px', fontWeight: 'bold', color: '#F59E0B' }}>{stats.total_points || 0}</div><div style={{ fontSize: '14px', color: '#6B7280' }}>Points Earned</div></div>
              <div style={{ textAlign: 'center' }}><div style={{ fontSize: '36px', fontWeight: 'bold', color: '#EF4444' }}>{stats.total_lessons_completed || 0}</div><div style={{ fontSize: '14px', color: '#6B7280' }}>Lessons Done</div></div>
            </div>
          </div>

          {/* No paths message */}
          {learningPaths.length === 0 && !error && (
            <div style={{ background: 'white', borderRadius: '24px', padding: '60px 40px', textAlign: 'center' }}>
              <div style={{ fontSize: '80px', marginBottom: '24px' }}>🎉</div>
              <h2 style={{ fontSize: '28px', color: '#1F2937', marginBottom: '16px' }}>Great Job! No Learning Paths Needed</h2>
              <p style={{ fontSize: '16px', color: '#6B7280', marginBottom: '32px' }}>Your assessment scores are above 65% in all areas. Keep practicing to maintain your skills!</p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={() => router.push('/tests')} style={{ padding: '16px 32px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>Continue Practicing</button>
                <button onClick={() => router.push('/pre-assessment')} style={{ padding: '16px 32px', background: 'white', color: '#667eea', border: '2px solid #667eea', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>Retake Assessment</button>
              </div>
            </div>
          )}

          {/* ✅ XP LEVEL PROGRESS BAR */}
          {xpInfo && (
            <div style={{ background: 'white', borderRadius: '20px', padding: '20px 32px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '160px' }}>
                <span style={{ fontSize: '32px' }}>{xpInfo.emoji || '🌱'}</span>
                <div>
                  <div style={{ fontWeight: 'bold', color: '#1F2937', fontSize: '16px' }}>Level {xpInfo.level} — {xpInfo.name}</div>
                  <div style={{ fontSize: '12px', color: '#6B7280' }}>{xpInfo.current_xp || 0} XP</div>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ height: '12px', background: '#F3F4F6', borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${xpInfo.progress_to_next || 0}%`, background: 'linear-gradient(90deg, #667eea, #764ba2)', borderRadius: '6px', transition: 'width 0.5s ease' }} />
                </div>
              </div>
              {xpInfo.next_level && (
                <div style={{ textAlign: 'right', minWidth: '120px' }}>
                  <div style={{ fontSize: '12px', color: '#6B7280' }}>Next: {xpInfo.next_level.emoji} {xpInfo.next_level.name}</div>
                  <div style={{ fontSize: '12px', color: '#8B5CF6', fontWeight: '600' }}>{xpInfo.xp_to_next} XP to go</div>
                </div>
              )}
            </div>
          )}

          {/* ✅ DUE REVIEWS ALERT */}
          {dueReviews.length > 0 && !activeLesson && (
            <div style={{ background: 'white', borderRadius: '20px', padding: '24px 32px', marginBottom: '24px', border: '2px solid #FCD34D' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <RefreshCw size={20} color="#D97706" />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#1F2937' }}>📅 Spaced Reviews Due</h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#6B7280' }}>{dueReviews.length} review{dueReviews.length > 1 ? 's' : ''} due today — ~{dueReviews.length * 5} min</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {dueReviews.map((review) => {
                  const cfg = skillConfig[review.skill] || {};
                  return (
                    <div key={review.id} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 16px', background: `${cfg.color || '#6B7280'}08`, borderRadius: '10px', border: `1px solid ${cfg.color || '#6B7280'}20` }}>
                      <span style={{ fontSize: '18px' }}>{cfg.emoji || '📘'}</span>
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '14px', color: '#1F2937' }}>{review.module_title || review.module_id}</div>
                        <div style={{ fontSize: '11px', color: '#6B7280' }}>Review #{review.review_number} · {review.status === 'overdue' ? '⚠️ Overdue' : 'Due today'}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ✅ TODAY'S NEXT LESSONS + CHALLENGES ROW */}
          {todayPlan?.has_plan && !activeLesson && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', marginBottom: '24px' }}>
              {/* Today's Recommended Lessons */}
              <div style={{ background: 'white', borderRadius: '20px', padding: '24px 28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <Target size={20} style={{ color: '#3B82F6' }} />
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#1F2937' }}>🎯 Today's Recommended Lessons</h3>
                </div>
                {todayPlan.today?.next_lessons?.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {todayPlan.today.next_lessons.map((lesson, idx) => {
                      const cfg = skillConfig[lesson.skill] || {};
                      const Icon = cfg.icon || BookOpen;
                      return (
                        <div key={idx} onClick={() => {
                          const pathObj = learningPaths.find(p => p.skill === lesson.skill);
                          if (pathObj) {
                            setExpandedPath(lesson.skill);
                            setExpandedModule({ ...expandedModule, [`${lesson.skill}-${lesson.module_id}`]: true });
                            // Find actual module & lesson objects from path data
                            const moduleObj = pathObj.modules?.find(m => m.id === lesson.module_id) || { id: lesson.module_id, title: lesson.module_title || lesson.module_id, description: '', duration: '', lessons: [] };
                            const lessonObj = moduleObj.lessons?.find(l => l.id === lesson.lesson_id) || { id: lesson.lesson_id, title: lesson.lesson_title, duration: lesson.duration || '10 min', points: lesson.points || 10, type: lesson.type || 'lesson' };
                            startLesson(pathObj, moduleObj, lessonObj);
                          }
                        }} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', background: `${cfg.color || '#6B7280'}06`, borderRadius: '12px', cursor: 'pointer', border: `1px solid ${cfg.color || '#6B7280'}12`, transition: 'transform 0.2s' }}
                          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(4px)'}
                          onMouseLeave={(e) => e.currentTarget.style.transform = 'none'}
                        >
                          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: `${cfg.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Icon size={20} style={{ color: cfg.color }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: '600', color: '#1F2937', fontSize: '14px' }}>{lesson.lesson_title}</div>
                            <div style={{ fontSize: '12px', color: '#6B7280', display: 'flex', gap: '8px' }}>
                              <span>{cfg.emoji} {cfg.name}</span><span>·</span><span>{lesson.duration}</span><span>·</span><span>⭐ {lesson.points} pts</span>
                            </div>
                          </div>
                          <ChevronRight size={18} style={{ color: '#9CA3AF' }} />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#6B7280' }}>
                    <CheckCircle2 size={28} style={{ color: '#10B981', marginBottom: '8px' }} />
                    <p style={{ margin: 0, fontSize: '14px' }}>All caught up for today! 🎉</p>
                  </div>
                )}
                {/* Skill Priority Order */}
                {skillOrder.length > 1 && (
                  <div style={{ marginTop: '16px', padding: '12px 16px', background: '#F9FAFB', borderRadius: '10px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '600', color: '#6B7280', marginBottom: '8px' }}>📋 Recommended Focus Order:</div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {skillOrder.map((item, idx) => {
                        const cfg = skillConfig[item.skill] || {};
                        return (
                          <span key={item.skill} style={{ padding: '4px 10px', borderRadius: '20px', background: idx === 0 ? `${cfg.color}15` : '#F3F4F6', color: idx === 0 ? cfg.color : '#6B7280', fontSize: '12px', fontWeight: idx === 0 ? '700' : '500' }}>
                            {idx + 1}. {cfg.emoji} {cfg.name} ({Math.round(item.score)}%)
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Weekly Challenges Sidebar */}
              <div style={{ background: 'white', borderRadius: '20px', padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                  <Zap size={20} style={{ color: '#F59E0B' }} />
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#1F2937' }}>Weekly Challenges</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {challenges.map((ch) => {
                    const isCompleted = ch.status === 'completed';
                    const isClaimed = ch.status === 'claimed';
                    return (
                      <div key={ch.id} style={{ padding: '14px', borderRadius: '12px', background: isClaimed ? '#F0FDF4' : isCompleted ? '#FEF3C7' : '#F9FAFB', border: `1px solid ${isClaimed ? '#86EFAC' : isCompleted ? '#FCD34D' : '#E5E7EB'}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ fontWeight: '600', fontSize: '13px' }}>{ch.emoji} {ch.title}</span>
                          <span style={{ fontSize: '11px', fontWeight: '600', color: '#F59E0B' }}>+{ch.reward_points} XP</span>
                        </div>
                        <p style={{ margin: '0 0 8px', fontSize: '11px', color: '#6B7280' }}>{ch.description}</p>
                        <div style={{ height: '6px', background: '#E5E7EB', borderRadius: '3px', overflow: 'hidden', marginBottom: '6px' }}>
                          <div style={{ height: '100%', width: `${Math.min(ch.progress, 100)}%`, background: isClaimed ? '#10B981' : isCompleted ? '#F59E0B' : '#3B82F6', borderRadius: '3px' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>{ch.current}/{ch.target} {isClaimed ? '✅' : isCompleted ? '🎉' : ''}</span>
                          {isCompleted && (
                            <button onClick={() => claimChallenge(ch.id)} disabled={claimingId === ch.id} style={{ padding: '4px 12px', background: '#F59E0B', color: 'white', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              {claimingId === ch.id ? <Loader2 size={10} style={{ animation: 'spin 1s linear infinite' }} /> : <Gift size={10} />} Claim
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {challenges.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#9CA3AF', fontSize: '13px', padding: '16px' }}>No challenges this week</p>
                  )}
                </div>
                {/* Badges */}
                {badges.length > 0 && (
                  <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #E5E7EB' }}>
                    <div style={{ fontSize: '13px', fontWeight: '600', color: '#1F2937', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Medal size={14} style={{ color: '#EC4899' }} /> Mastery Badges
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {badges.map((b) => (
                        <div key={b.skill} style={{ padding: '6px 10px', borderRadius: '8px', background: '#F9FAFB', textAlign: 'center', fontSize: '11px' }}>
                          <div style={{ fontSize: '18px' }}>{{ bronze: '🥉', silver: '🥈', gold: '🥇', platinum: '💎' }[b.level] || '🏅'}</div>
                          <div style={{ fontWeight: '600', color: '#1F2937' }}>{(skillConfig[b.skill] || {}).name || b.skill}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Learning Paths */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {learningPaths.map((path) => {
              const Icon = path.icon || BookOpen;
              const isExpanded = expandedPath === path.skill;
              const pathProgress = getPathProgress(path);
              const urgency = path.urgency || { text: 'FOCUS', color: '#D97706' };
              
              return (
                <div key={path.skill} style={{ background: 'white', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                  {/* Path Header */}
                  <div onClick={() => setExpandedPath(isExpanded ? null : path.skill)} style={{ padding: '24px 32px', cursor: 'pointer', background: isExpanded ? path.gradient : 'white', color: isExpanded ? 'white' : '#1F2937', transition: 'all 0.3s' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ width: '64px', height: '64px', background: isExpanded ? 'rgba(255,255,255,0.2)' : `${path.color}15`, borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon size={32} style={{ color: isExpanded ? 'white' : path.color }} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px' }}>
                            <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{path.emoji} {path.name} Improvement</h2>
                            <span style={{ padding: '4px 12px', background: isExpanded ? 'rgba(255,255,255,0.2)' : `${urgency.color}15`, color: isExpanded ? 'white' : urgency.color, borderRadius: '20px', fontSize: '12px', fontWeight: 'bold' }}>{urgency.text}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '20px', fontSize: '14px', opacity: isExpanded ? 0.9 : 0.7, flexWrap: 'wrap' }}>
                            <span>Current: {Math.round(path.score)}%</span>
                            <span>{path.total_modules || path.modules?.length || 0} Modules</span>
                            <span>{path.total_lessons || 0} Lessons</span>
                            <span>~{path.estimated_duration || 'N/A'}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: `conic-gradient(${isExpanded ? 'white' : path.color} ${pathProgress * 3.6}deg, ${isExpanded ? 'rgba(255,255,255,0.2)' : '#E5E7EB'} 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: isExpanded ? path.color : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold', color: isExpanded ? 'white' : path.color }}>{pathProgress}%</div>
                          </div>
                        </div>
                        {isExpanded ? <ChevronDown size={24} /> : <ChevronRight size={24} />}
                      </div>
                    </div>
                  </div>

                  {/* Path Content (Modules) */}
                  {isExpanded && path.modules && (
                    <div style={{ padding: '24px 32px' }}>
                      {path.modules.map((module, moduleIndex) => {
                        const moduleProgress = getModuleProgress(path.skill, module);
                        const isModuleExpanded = expandedModule[`${path.skill}-${module.id}`];
                        
                        return (
                          <div key={module.id} style={{ marginBottom: moduleIndex < path.modules.length - 1 ? '20px' : 0, border: '2px solid #E5E7EB', borderRadius: '16px', overflow: 'hidden' }}>
                            {/* Module Header */}
                            <div onClick={() => setExpandedModule({ ...expandedModule, [`${path.skill}-${module.id}`]: !isModuleExpanded })} style={{ padding: '20px 24px', background: moduleProgress === 100 ? '#D1FAE5' : '#F9FAFB', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: moduleProgress === 100 ? '#10B981' : path.color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                                  {moduleProgress === 100 ? <CheckCircle2 size={20} /> : moduleIndex + 1}
                                </div>
                                <div>
                                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1F2937', margin: 0 }}>{module.title}</h3>
                                  <p style={{ fontSize: '14px', color: '#6B7280', margin: '4px 0 0 0' }}>{module.description} • {module.duration} • {module.lessons?.length || 0} lessons</p>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '120px' }}>
                                  <div style={{ height: '8px', background: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${moduleProgress}%`, background: moduleProgress === 100 ? '#10B981' : path.color, transition: 'width 0.3s' }} />
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#6B7280', textAlign: 'right', marginTop: '4px' }}>{moduleProgress}% complete</div>
                                </div>
                                {isModuleExpanded ? <ChevronDown size={20} color="#6B7280" /> : <ChevronRight size={20} color="#6B7280" />}
                              </div>
                            </div>

                            {/* Lessons List */}
                            {isModuleExpanded && module.lessons && (
                              <div style={{ padding: '16px 24px' }}>
                                {module.lessons.map((lesson, lessonIndex) => {
                                  const isComplete = isLessonComplete(path.skill, module.id, lesson.id);
                                  const isLocked = lessonIndex > 0 && !isLessonComplete(path.skill, module.id, module.lessons[lessonIndex - 1].id);
                                  
                                  return (
                                    <div key={lesson.id} onClick={() => !isLocked && startLesson(path, module, lesson)} style={{ padding: '16px 20px', marginBottom: lessonIndex < module.lessons.length - 1 ? '12px' : 0, background: isComplete ? '#D1FAE5' : isLocked ? '#F3F4F6' : 'white', border: `2px solid ${isComplete ? '#10B981' : isLocked ? '#E5E7EB' : path.color}`, borderRadius: '12px', cursor: isLocked ? 'not-allowed' : 'pointer', opacity: isLocked ? 0.6 : 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.2s' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: isComplete ? '#10B981' : isLocked ? '#9CA3AF' : `${path.color}20`, color: isComplete ? 'white' : isLocked ? 'white' : path.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                          {isComplete ? <CheckCircle2 size={18} /> : isLocked ? <Lock size={16} /> : getLessonTypeIcon(lesson.type)}
                                        </div>
                                        <div>
                                          <div style={{ fontSize: '16px', fontWeight: '600', color: isLocked ? '#9CA3AF' : '#1F2937' }}>{lesson.title}</div>
                                          <div style={{ fontSize: '13px', color: '#6B7280', display: 'flex', gap: '12px', marginTop: '4px', flexWrap: 'wrap' }}>
                                            <span style={{ padding: '2px 8px', background: lesson.type === 'quiz' ? '#FEF3C7' : lesson.type === 'exercise' ? '#DBEAFE' : '#F3F4F6', borderRadius: '4px', textTransform: 'capitalize' }}>{lesson.type}</span>
                                            <span>⏱️ {lesson.duration}</span>
                                            <span>⭐ {lesson.points} pts</span>
                                          </div>
                                        </div>
                                      </div>
                                      {!isLocked && !isComplete && (
                                        <button style={{ padding: '8px 16px', background: path.gradient, color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                          <Play size={14} />Start
                                        </button>
                                      )}
                                      {isComplete && (
                                        <div style={{ padding: '8px 16px', background: '#D1FAE5', color: '#065F46', borderRadius: '8px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                          <CheckCircle2 size={14} />Done
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Achievements Section */}
          {stats.achievements?.length > 0 && (
            <div style={{ background: 'white', borderRadius: '24px', padding: '32px', marginTop: '32px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F2937', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Award size={28} style={{ color: '#F59E0B' }} />Your Achievements
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                {stats.achievements.map((achievement, idx) => (
                  <div key={idx} style={{ padding: '20px', background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)', borderRadius: '16px', textAlign: 'center' }}>
                    <div style={{ fontSize: '32px', marginBottom: '8px' }}>{achievement.title?.split(' ')[0] || '🏆'}</div>
                    <div style={{ fontWeight: 'bold', color: '#92400E', fontSize: '14px' }}>{achievement.title?.replace(/^[^\s]+\s/, '') || achievement.title}</div>
                    {achievement.description && <div style={{ fontSize: '12px', color: '#B45309', marginTop: '4px' }}>{achievement.description}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes slideIn { from { transform: translateX(100px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}