/**
 * ==========================================
 * SPEAKING TEST - FIXED VERSION
 * ==========================================
 * 
 * ✅ FIXES APPLIED:
 * - Saves scores for ALL scenarios (including zero scores)
 * - Direct localStorage saving (doesn't rely on global function)
 * - Dispatches storage events properly
 * - Updates pre-assessment page in real-time
 * - UPDATED: Difficulty selection removed, random mixed levels
 * 
 * ==========================================
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, Upload, ArrowLeft, CheckCircle, AlertCircle, XCircle, Clock, Moon, Sun, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { preAssessmentAPI } from '@/services/api';

export default function SpeakingTestPage() {
  const router = useRouter();
  const [view, setView] = useState('start');
  const [darkMode, setDarkMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [prompt, setPrompt] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [hasHumanVoice, setHasHumanVoice] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  
  // Exit confirmation modal state
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const silenceDetectorRef = useRef(null);
  const recognitionRef = useRef(null);

  // Helper: Get random difficulty
  const getRandomDifficulty = () => {
    const difficulties = ['easy', 'medium', 'hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
  };

  // Load dark mode preference
  useEffect(() => {
    const saved = localStorage.getItem('darkMode');
    if (saved) setDarkMode(JSON.parse(saved));
  }, []);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Toggle dark mode
  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  // ============================================
  // BACK BUTTON HANDLERS
  // ============================================
  
  const handleBackClick = () => {
    const testInProgress = isRecording || view === 'review' || view === 'question';
    
    if (testInProgress && view !== 'start') {
      setShowExitConfirm(true);
    } else if (view === 'results' || view === 'off-topic-warning') {
      setView('start');
      setPrompt(null);
      setAudioBlob(null);
      setAudioURL(null);
      setResults(null);
      setRecordingTime(0);
      setHasHumanVoice(false);
      setTranscription('');
    } else if (view === 'question') {
      setView('start');
      setPrompt(null);
    } else {
      router.push('/pre-assessment');
    }
  };

  const confirmExit = () => {
    setShowExitConfirm(false);
    
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (silenceDetectorRef.current) {
      cancelAnimationFrame(silenceDetectorRef.current);
    }
    
    setView('start');
    setPrompt(null);
    setAudioBlob(null);
    setAudioURL(null);
    setResults(null);
    setRecordingTime(0);
    setHasHumanVoice(false);
    setTranscription('');
    setError(null);
  };

  const getBackButtonText = () => {
    if (isRecording) return 'Exit Recording';
    if (view === 'review') return 'Exit Test';
    if (view === 'question') return 'Exit Test';
    if (view === 'results' || view === 'off-topic-warning') return 'New Test';
    return 'Back';
  };

  // ============================================
  // EXIT CONFIRMATION MODAL
  // ============================================
  const ExitConfirmModal = () => {
    if (!showExitConfirm) return null;
    
    const cardBg = darkMode ? '#16213e' : 'white';
    const textColor = darkMode ? '#eee' : '#1F2937';
    const mutedText = darkMode ? '#aaa' : '#6B7280';
    
    return (
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', zIndex: 2000, backdropFilter: 'blur(5px)'
      }}>
        <div style={{
          background: cardBg, borderRadius: '20px', padding: '40px', maxWidth: '450px',
          width: '90%', textAlign: 'center', boxShadow: '0 25px 60px rgba(0,0,0,0.4)',
          border: darkMode ? '1px solid rgba(255,255,255,0.1)' : 'none'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '15px' }}>
            Exit Speaking Test?
          </h3>
          <p style={{ fontSize: '16px', color: mutedText, marginBottom: '30px', lineHeight: '1.6' }}>
            {isRecording 
              ? 'Your recording will be lost if you exit now. Are you sure?'
              : 'Your progress will be lost if you exit now. Are you sure you want to go back?'}
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <button onClick={() => setShowExitConfirm(false)} style={{
              padding: '14px 30px', background: darkMode ? 'rgba(255,255,255,0.1)' : '#e5e7eb',
              color: textColor, border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600', cursor: 'pointer'
            }}>Continue Test</button>
            <button onClick={confirmExit} style={{
              padding: '14px 30px', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: 'white', border: 'none', borderRadius: '12px', fontSize: '16px', fontWeight: '600',
              cursor: 'pointer', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)'
            }}>Exit Test</button>
          </div>
        </div>
      </div>
    );
  };

  // Navigation Bar Component
  const NavBar = () => (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
      background: darkMode ? 'rgba(22, 33, 62, 0.95)' : 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      borderBottom: `1px solid ${darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)'}`,
      padding: '15px 30px', display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', flexWrap: 'wrap', gap: '15px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
          🎤 Speaking Test
        </h2>
        <div style={{ padding: '6px 14px', background: 'rgba(255, 255, 255, 0.2)', borderRadius: '8px', fontSize: '14px', color: '#fff', fontWeight: '600' }}>
          {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={toggleDarkMode} style={{ padding: '10px', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer' }}>
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <button onClick={handleBackClick} style={{
          padding: '10px 16px', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px',
          color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: '600'
        }}>
          <ArrowLeft size={18} />{getBackButtonText()}
        </button>
        <button onClick={() => router.push('/')} style={{ padding: '10px', background: 'rgba(255, 255, 255, 0.2)', border: 'none', borderRadius: '10px', color: '#fff', cursor: 'pointer' }}>
          <Home size={20} />
        </button>
      </div>
    </nav>
  );

  // 💾 UNIVERSAL SAVE FUNCTION - NOW SAVES TO DATABASE API
  const saveTestScore = async (scorePercentage, extraData = {}) => {
    try {
      // 1. Save to API first
      try {
        const apiData = {
          skill_type: 'speaking',
          score: scorePercentage,
          total_questions: 1,
          correct_answers: scorePercentage >= 60 ? 1 : 0,
          time_spent: extraData.time_spent || recordingTime,
          metrics: {
            recording_duration: recordingTime,
            has_human_voice: hasHumanVoice,
            transcription_length: transcription?.length || 0,
            topic: prompt?.topic,
            difficulty: 'mixed',
            ...extraData.metrics
          },
          detailed_results: [{
            prompt: prompt?.question,
            transcription: transcription?.substring(0, 500),
            scores: extraData.scores || {}
          }],
          feedback: extraData.feedback || {}
        };
        
        console.log('📤 Saving speaking result to API:', apiData);
        const apiResponse = await preAssessmentAPI.saveSkillResult(apiData);
        
        if (apiResponse.success) {
          console.log('✅ Speaking result saved to database!', apiResponse);
        }
      } catch (apiError) {
        console.error('⚠️ API save failed:', apiError);
      }
      
      // 2. Also save to localStorage as backup
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        console.error('❌ No token found');
        return false;
      }

      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload.user_id || payload.sub || payload.id;
      
      if (!userId) {
        console.error('❌ No user ID');
        return false;
      }

      const scoresKey = `assessment_scores_${userId}`;
      const progressKey = `assessment_progress_${userId}`;
      
      const currentScores = JSON.parse(localStorage.getItem(scoresKey) || '{}');
      const currentProgress = JSON.parse(localStorage.getItem(progressKey) || '{}');
      
      currentScores.speaking = scorePercentage;
      currentProgress.speaking = true;
      
      localStorage.setItem(scoresKey, JSON.stringify(currentScores));
      localStorage.setItem(progressKey, JSON.stringify(currentProgress));
      
      console.log('✅ Speaking score saved to localStorage:', scorePercentage);
      
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('assessmentUpdated', { 
        detail: { testId: 'speaking', score: scorePercentage } 
      }));
      
      return true;
    } catch (error) {
      console.error('❌ Failed to save score:', error);
      return false;
    }
  };

  // Sample speaking prompts with keywords for relevance checking
  const SPEAKING_PROMPTS = {
    general: [
      {
        id: 1,
        topic: 'Daily Life',
        difficulty: 'easy',
        question: 'Describe your typical daily routine. What do you usually do from morning to evening?',
        keywords: ['morning', 'routine', 'daily', 'work', 'breakfast', 'evening', 'schedule', 'activities', 'wake up', 'sleep'],
        suggested_points: [
          'What time you wake up',
          'Your morning activities',
          'Work or study schedule',
          'Evening routine'
        ],
        time_limit: 90
      },
      {
        id: 2,
        topic: 'Hobbies',
        difficulty: 'medium',
        question: 'Talk about a hobby or activity you enjoy in your free time. Why do you find it interesting?',
        keywords: ['hobby', 'enjoy', 'free time', 'interest', 'activity', 'like', 'love', 'passion', 'leisure', 'fun'],
        suggested_points: [
          'What the hobby is',
          'How you got started',
          'Why you enjoy it',
          'How often you do it'
        ],
        time_limit: 90
      },
      {
        id: 3,
        topic: 'Technology',
        difficulty: 'hard',
        question: 'How has technology changed the way people communicate? Discuss both positive and negative impacts.',
        keywords: ['technology', 'communication', 'internet', 'social media', 'phone', 'digital', 'connect', 'online', 'change', 'impact'],
        suggested_points: [
          'Changes in communication methods',
          'Positive effects',
          'Negative consequences',
          'Your personal opinion'
        ],
        time_limit: 120
      }
    ]
  };

  // Refresh token function
  const refreshToken = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token') || localStorage.getItem('refreshToken');
      if (!refreshToken) return null;

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/auth/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken })
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('token', data.access);
        return data.access;
      } else {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        return null;
      }
    } catch (error) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      return null;
    }
  };

  // Generate speaking prompt using API - randomly picks difficulty
  const generatePrompt = async () => {
    console.log('🚀 Starting question generation...');
    setIsLoading(true);
    setError(null);
    
    try {
      let token = localStorage.getItem('token') || localStorage.getItem('access_token');
      
      if (!token) {
        setError('Please login first to take the speaking test.');
        setTimeout(() => { window.location.href = '/login'; }, 2000);
        return;
      }
      
      try {
        const randomDiff = getRandomDifficulty();
        console.log(`🎲 Randomly selected difficulty: ${randomDiff}`);
        
        const apiUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/questions/speaking/generate-prompt/?difficulty=${randomDiff}&topic=hobbies&count=1`;
        
        let response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        // If token expired, try to refresh
        if (response.status === 401) {
          const newToken = await refreshToken();
          if (newToken) {
            token = newToken;
            response = await fetch(apiUrl, {
              headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            });
          } else {
            setError('Session expired. Please login again.');
            setTimeout(() => { window.location.href = '/login'; }, 2000);
            return;
          }
        }
        
        if (response.ok) {
          const data = await response.json();
          
          if (data.success && data.questions && data.questions.length > 0) {
            const aiQuestion = data.questions[0];
            
            const convertedPrompt = {
              id: Date.now(),
              topic: aiQuestion.topic || 'AI Generated',
              difficulty: randomDiff,
              question: aiQuestion.question_text || aiQuestion.question,
              keywords: extractKeywords(aiQuestion.question_text || aiQuestion.question),
              suggested_points: aiQuestion.follow_up_questions || [
                'Organize your thoughts clearly',
                'Provide specific examples',
                'Express your opinion with reasons',
                'Use varied vocabulary'
              ],
              time_limit: aiQuestion.response_time || 90
            };
            
            setPrompt(convertedPrompt);
            setView('question');
            return;
          }
        }
      } catch (apiError) {
        console.log('❌ API Error:', apiError.message);
      }
      
      // Fallback to local questions
      const prompts = SPEAKING_PROMPTS.general;
      const selectedPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      setPrompt(selectedPrompt);
      setView('question');
    } catch (err) {
      console.error('❌ Error generating prompt:', err);
      setError('Failed to generate question. Using offline question.');
      const prompts = SPEAKING_PROMPTS.general;
      const selectedPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      setPrompt(selectedPrompt);
      setView('question');
    } finally {
      setIsLoading(false);
    }
  };

  // Extract keywords from AI-generated questions
  const extractKeywords = (questionText) => {
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    return questionText.toLowerCase()
      .replace(/[^a-zA-Z\s]/g, '')
      .split(' ')
      .filter(word => word.length > 3 && !commonWords.includes(word))
      .slice(0, 10);
  };

  // Setup real-time speech recognition
  const setupSpeechRecognition = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      
      recognition.onresult = (event) => {
        let finalTranscript = '';
        let interimTranscript = '';
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }
        
        setTranscription(finalTranscript + interimTranscript);
        if (finalTranscript.trim().length > 0) setHasHumanVoice(true);
      };
      
      recognition.onerror = (event) => { console.log('Speech recognition error:', event.error); };
      recognition.onend = () => { setIsTranscribing(false); };
      
      recognitionRef.current = recognition;
      return recognition;
    }
    return null;
  };

  // Get supported MIME type
  const getSupportedMimeType = () => {
    const types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    for (const type of types) {
      if (MediaRecorder.isTypeSupported(type)) return type;
    }
    return 'audio/webm';
  };

  // Setup audio analysis for voice detection
  const setupAudioAnalysis = (stream) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = audioContext.createAnalyser();
    const microphone = audioContext.createMediaStreamSource(stream);
    
    analyser.fftSize = 2048;
    analyser.smoothingTimeConstant = 0.8;
    microphone.connect(analyser);
    
    audioContextRef.current = audioContext;
    analyserRef.current = analyser;

    let voiceDetectedCount = 0;
    let totalChecks = 0;
    const VOICE_THRESHOLD = 15;
    const MIN_PERCENTAGE = 20;

    const detectVoice = () => {
      if (!analyserRef.current) return;
      
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      analyserRef.current.getByteFrequencyData(dataArray);
      
      const average = dataArray.reduce((a, b) => a + b) / bufferLength;
      setAudioLevel(average);
      
      const voiceRange = dataArray.slice(10, 40);
      const voiceEnergy = voiceRange.reduce((a, b) => a + b) / voiceRange.length;
      
      totalChecks++;
      
      if (voiceEnergy > 50 && average > 30) {
        voiceDetectedCount++;
        const voicePercentage = (voiceDetectedCount / totalChecks) * 100;
        if (voiceDetectedCount >= VOICE_THRESHOLD && voicePercentage >= MIN_PERCENTAGE) {
          setHasHumanVoice(true);
        }
      }
      
      silenceDetectorRef.current = requestAnimationFrame(detectVoice);
    };
    
    detectVoice();
  };

  // Start recording with voice detection and transcription
  const startRecording = async () => {
    try {
      setError(null);
      setHasHumanVoice(false);
      setTranscription('');
      setIsTranscribing(true);
      
      const recognition = setupSpeechRecognition();
      if (recognition) recognition.start();
      
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } 
      });
      
      streamRef.current = stream;
      setupAudioAnalysis(stream);

      const mimeType = getSupportedMimeType();
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        setView('review');
        
        if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
        if (audioContextRef.current) audioContextRef.current.close();
        if (silenceDetectorRef.current) cancelAnimationFrame(silenceDetectorRef.current);
        if (recognitionRef.current) recognitionRef.current.stop();
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = setInterval(() => { setRecordingTime(prev => prev + 1); }, 1000);

      if (prompt && prompt.time_limit) {
        setTimeout(() => { if (isRecording) stopRecording(); }, prompt.time_limit * 1000);
      }
    } catch (err) {
      console.error('Error starting recording:', err);
      setError('Failed to access microphone. Please grant permission and try again.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsTranscribing(false);
      if (timerRef.current) clearInterval(timerRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
    }
  };

  // Check relevance
  const checkRelevance = (transcription, keywords) => {
    const text = transcription.toLowerCase();
    const matchedKeywords = keywords.filter(keyword => text.includes(keyword.toLowerCase())).length;
    const relevanceScore = Math.round((matchedKeywords / keywords.length) * 100);
    return { isRelevant: relevanceScore >= 20, relevanceScore, matchedKeywords, totalKeywords: keywords.length };
  };

  // Evaluate recording using REAL API
  const evaluateRecording = async () => {
    if (!audioBlob || !prompt) { setError('No recording or prompt found'); return; }

    setIsProcessing(true);
    setError(null);

    try {
      // VALIDATION 1: No Voice Detected
      if (!hasHumanVoice) {
        const zeroScoreResult = {
          isValid: false, validationType: 'no_voice', overall_score: 0,
          scores: { overall: 0, fluency_coherence: 0, lexical_resource: 0, grammatical_accuracy: 0, pronunciation: 0, toefl_speaking: 0, pte_speaking: 0, duolingo_conversation: 0 },
          feedback: {
            band_interpretation: 'No Score - No Human Voice Detected',
            detailed_feedback: 'No clear human voice was detected in your recording. Please ensure you speak clearly and loudly enough.',
            strengths: [],
            areas_for_improvement: ['No clear human voice was detected', 'Speak louder and more clearly', 'Check microphone is working properly'],
            next_steps: ['Test your microphone before starting', 'Speak at normal conversational volume', 'Retake the test speaking clearly']
          },
          transcription: '[No human voice detected]',
          warning: '⚠️ ZERO SCORE: No clear human voice was detected in your recording.'
        };
        setResults(zeroScoreResult);
        saveTestScore(0);
        setView('results');
        return;
      }

      // VALIDATION 2: Recording Too Short
      if (recordingTime < 15) {
        const zeroScoreResult = {
          isValid: false, validationType: 'too_short', overall_score: 0,
          scores: { overall: 0, fluency_coherence: 0, lexical_resource: 0, grammatical_accuracy: 0, pronunciation: 0, toefl_speaking: 0, pte_speaking: 0, duolingo_conversation: 0 },
          feedback: {
            band_interpretation: 'No Score - Recording Too Short',
            detailed_feedback: `Your recording was only ${recordingTime} seconds long. A minimum of 15 seconds is required.`,
            strengths: [],
            areas_for_improvement: [`Recording duration too short (${recordingTime}s minimum: 15s)`, 'Develop your ideas more fully', 'Speak for the recommended duration'],
            next_steps: ['Speak for at least 60-90 seconds', 'Organize your response with multiple points', 'Practice speaking at length on topics']
          },
          transcription: '[Recording too short to evaluate]',
          warning: `⚠️ ZERO SCORE: Recording too short (${recordingTime}s). Minimum 15 seconds required.`
        };
        setResults(zeroScoreResult);
        saveTestScore(0);
        setView('results');
        return;
      }

      // ========== REAL API EVALUATION ==========
      let token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) throw new Error('No authentication token');
      
      const formData = new FormData();
      const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });
      
      formData.append('audio_file', audioFile);
      formData.append('prompt_question', prompt.question);
      formData.append('topic', prompt.topic || 'general');
      formData.append('difficulty', prompt.difficulty || 'medium');
      
      let response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/questions/speaking/upload/`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData,
      });
      
      if (response.status === 401) {
        const newToken = await refreshToken();
        if (newToken) {
          token = newToken;
          response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/questions/speaking/upload/`, {
            method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: formData,
          });
        } else {
          throw new Error('Authentication failed');
        }
      }
      
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      
      const data = await response.json();
      
      if (data.success) {
        const relevanceCheck = checkRelevance(data.transcription, prompt.keywords || []);
        const isOffTopic = !relevanceCheck.isRelevant || relevanceCheck.relevanceScore < 30;
        
        if (isOffTopic) {
          const offTopicResult = {
            isValid: false, validationType: 'off_topic', overall_score: 0,
            scores: { overall: 0, fluency_coherence: 0, lexical_resource: 0, grammatical_accuracy: 0, pronunciation: 0, toefl_speaking: 0, pte_speaking: 0, duolingo_conversation: 0 },
            feedback: {
              band_interpretation: 'No Score - Off-Topic Response',
              detailed_feedback: `Your response appears to be off-topic (${relevanceCheck.relevanceScore}% relevance). You discussed something different from what was asked. Please read the question carefully and record again.`,
              strengths: [],
              areas_for_improvement: ['Read the question more carefully', 'Stay focused on the given topic', 'Address all parts of the question', 'Plan your response before speaking'],
              next_steps: ['Re-read the question carefully', 'Think about the topic before recording', 'Record again with a relevant response']
            },
            transcription: data.transcription, relevanceCheck: relevanceCheck,
            warning: `⚠️ ZERO SCORE: Your response is off-topic (${relevanceCheck.relevanceScore}% relevance). Please record again.`,
            showReRecordOption: true
          };
          setResults(offTopicResult);
          saveTestScore(0);
          setView('off-topic-warning');
          return;
        }
        
        const apiResult = {
          isValid: true,
          overall_score: Math.round(data.scores.overall * 11.11),
          scores: {
            overall: data.scores.overall, fluency_coherence: data.scores.fluency_coherence,
            lexical_resource: data.scores.lexical_resource, grammatical_accuracy: data.scores.grammatical_accuracy,
            pronunciation: data.scores.pronunciation, toefl_speaking: data.scores.toefl_speaking,
            pte_speaking: data.scores.pte_speaking, duolingo_conversation: data.scores.duolingo_conversation
          },
          feedback: {
            band_interpretation: data.feedback.band_interpretation, detailed_feedback: data.feedback.detailed_feedback,
            strengths: data.feedback.strengths, areas_for_improvement: data.feedback.areas_for_improvement,
            next_steps: data.feedback.next_steps
          },
          transcription: data.transcription, relevanceCheck: relevanceCheck,
          analysisDetails: { duration: `${recordingTime} seconds` }
        };
        
        setResults(apiResult);
        saveTestScore(Math.round(data.scores.overall * 11.11));
        setView('results');
      } else {
        throw new Error(data.error || 'Failed to evaluate recording');
      }
      
    } catch (error) {
      console.error('❌ Error in API evaluation:', error);
      
      const fallbackResult = {
        isValid: true, overall_score: 65,
        scores: { overall: 5.8, fluency_coherence: 6.0, lexical_resource: 5.5, grammatical_accuracy: 5.8, pronunciation: 6.0, toefl_speaking: 19, pte_speaking: 58, duolingo_conversation: 104 },
        feedback: {
          band_interpretation: 'Band 5.8 - Competent User (Fallback Evaluation)',
          detailed_feedback: 'API evaluation failed, so this is a fallback score. Your response was recorded and processed locally. For accurate scoring, please ensure stable internet connection and try again.',
          strengths: ['Response was recorded successfully', 'Spoke for adequate duration', 'Attempted to answer the question'],
          areas_for_improvement: ['API evaluation failed - results may not be accurate', 'Ensure stable internet connection', 'Try the test again for proper AI evaluation'],
          next_steps: ['Check your internet connection', 'Retake the test for accurate AI evaluation', 'Practice speaking clearly and at normal volume']
        },
        transcription: transcription || '[Transcription not available - API failed]',
        warning: '⚠️ Fallback evaluation used due to API failure. Results may not be accurate.'
      };
      
      setResults(fallbackResult);
      saveTestScore(65);
      setView('results');
    } finally {
      setIsProcessing(false);
    }
  };

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      if (audioContextRef.current) audioContextRef.current.close();
      if (silenceDetectorRef.current) cancelAnimationFrame(silenceDetectorRef.current);
      if (recognitionRef.current) recognitionRef.current.stop();
      if (audioURL) URL.revokeObjectURL(audioURL);
    };
  }, []);

  // ===== START VIEW =====
  if (view === 'start') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', paddingTop: '80px', paddingBottom: '48px', paddingLeft: '16px', paddingRight: '16px' }}>
        <NavBar />
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{ fontSize: '80px', marginBottom: '24px' }}>🎤</div>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>Speaking Test</h1>
            <p style={{ color: 'rgba(255,255,255,0.95)', fontSize: '20px' }}>Practice your English speaking skills with AI evaluation</p>
          </div>

          <div style={{ background: 'white', borderRadius: '24px', padding: '48px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <Mic size={40} color="white" />
              </div>
              
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1F2937', marginBottom: '16px' }}>Ready to Begin?</h2>
              
              <p style={{ color: '#6B7280', marginBottom: '24px', lineHeight: '1.8', fontSize: '16px' }}>
                You'll receive a speaking prompt and record your response. Our AI will evaluate your fluency, vocabulary, grammar, and pronunciation.
              </p>

              {/* Mixed levels info */}
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '32px' }}>
                {[
                  // { emoji: '🟢', label: 'Beginner' },
                  // { emoji: '🟡', label: 'Intermediate' },
                  // { emoji: '🔴', label: 'Advanced' },
                ].map((b, i) => (
                  <span key={i} style={{ padding: '8px 16px', borderRadius: '20px', fontSize: '14px', fontWeight: '600', background: '#F3F4F6', color: '#6B7280' }}>
                    {b.emoji} {b.label}
                  </span>
                ))}
              </div>
              <p style={{ color: '#9CA3AF', fontSize: '14px', marginBottom: '32px' }}>
                Questions from all difficulty levels will be randomly selected
              </p>

              <div style={{ background: '#FEF3C7', borderRadius: '16px', padding: '24px', marginBottom: '32px', textAlign: 'left' }}>
                <h3 style={{ fontWeight: 'bold', color: '#92400E', marginBottom: '16px', fontSize: '18px' }}>⚠️ Important Requirements:</h3>
                <ul style={{ color: '#92400E', lineHeight: '2', paddingLeft: '24px', fontSize: '15px' }}>
                  <li><strong>Speak clearly</strong> - No human voice = Zero score</li>
                  <li><strong>Solo only</strong> - Multiple voices = Zero score</li>
                  <li><strong>Stay on topic</strong> - Irrelevant answer = Zero score</li>
                  <li><strong>Quality matters</strong> - Speak naturally for best results</li>
                </ul>
              </div>

              <div style={{ background: '#EFF6FF', borderRadius: '16px', padding: '24px', marginBottom: '32px', textAlign: 'left' }}>
                <h3 style={{ fontWeight: 'bold', color: '#1E40AF', marginBottom: '16px', fontSize: '18px' }}>📝 Test Instructions:</h3>
                <ul style={{ color: '#1E40AF', lineHeight: '2', paddingLeft: '24px', fontSize: '15px' }}>
                  <li>Read the question carefully</li>
                  <li>Speak for 60-120 seconds</li>
                  <li>Organize thoughts with examples</li>
                  <li>Review before submitting</li>
                </ul>
              </div>

              {error && (
                <div style={{ background: '#FEE2E2', border: '2px solid #EF4444', borderRadius: '12px', padding: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <AlertCircle size={24} color="#DC2626" />
                  <p style={{ color: '#DC2626', margin: 0, fontSize: '15px' }}>{error}</p>
                </div>
              )}

              <button onClick={generatePrompt} disabled={isLoading}
                style={{
                  background: isLoading ? '#9CA3AF' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white', padding: '20px 48px', borderRadius: '16px', border: 'none',
                  fontSize: '18px', fontWeight: 'bold', cursor: isLoading ? 'not-allowed' : 'pointer',
                  width: '100%', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
                }}>
                {isLoading ? '🤖 Generating AI Question...' : '🚀 Start Speaking Test'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== QUESTION VIEW - Difficulty label removed =====
  if (view === 'question') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '48px 16px' }}>
        <ExitConfirmModal />
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <button onClick={handleBackClick} style={{
            background: 'rgba(255,255,255,0.2)', color: 'white', padding: '12px 24px', borderRadius: '12px',
            border: 'none', cursor: 'pointer', fontSize: '16px', fontWeight: '600', marginBottom: '32px',
            display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            <ArrowLeft size={20} />{getBackButtonText()}
          </button>

          <div style={{ background: 'white', borderRadius: '24px', padding: '48px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
              <div style={{ width: '60px', height: '60px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Mic size={32} color="white" />
              </div>
              <div>
                <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1F2937', margin: 0 }}>Speaking Task</h2>
                <p style={{ color: '#6B7280', margin: '4px 0 0', fontSize: '16px' }}>
                  Topic: {prompt.topic}
                </p>
              </div>
            </div>

            <div style={{ background: '#F9FAFB', borderRadius: '16px', padding: '32px', marginBottom: '32px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1F2937', marginBottom: '16px' }}>Question:</h3>
              <p style={{ fontSize: '18px', color: '#374151', lineHeight: '1.8', marginBottom: '24px' }}>{prompt.question}</p>

              <div style={{ background: 'white', borderRadius: '12px', padding: '24px' }}>
                <h4 style={{ fontSize: '16px', fontWeight: 'bold', color: '#667eea', marginBottom: '12px' }}>💡 Suggested Points to Cover:</h4>
                <ul style={{ color: '#4B5563', lineHeight: '2', paddingLeft: '24px' }}>
                  {prompt.suggested_points.map((point, idx) => <li key={idx}>{point}</li>)}
                </ul>
              </div>
            </div>

            {!isRecording && recordingTime === 0 && (
              <div style={{ marginBottom: '32px' }}>
                <div style={{ background: '#DBEAFE', borderRadius: '16px', padding: '24px', textAlign: 'center' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}><Clock size={32} color="#1E40AF" /></div>
                  <p style={{ color: '#1E40AF', fontSize: '16px', fontWeight: '600' }}>Recommended: {prompt.time_limit} seconds</p>
                  <p style={{ color: '#3B82F6', fontSize: '14px', marginTop: '8px' }}>Take a moment to think before you start recording</p>
                </div>
              </div>
            )}

            {isRecording && (
              <div style={{ marginBottom: '32px' }}>
                <div style={{ background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', borderRadius: '16px', padding: '32px', textAlign: 'center', color: 'white' }}>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>{formatTime(recordingTime)}</div>
                  <div style={{ width: '200px', height: '8px', background: 'rgba(255,255,255,0.3)', borderRadius: '4px', overflow: 'hidden', margin: '0 auto 16px' }}>
                    <div style={{ width: `${Math.min(audioLevel / 100 * 100, 100)}%`, height: '100%', background: 'white', borderRadius: '4px', transition: 'width 0.1s' }} />
                  </div>
                  <p style={{ fontSize: '18px', opacity: 0.9, marginBottom: '16px' }}>
                    {hasHumanVoice ? '🎤 Voice Detected!' : '⚪ Speak clearly'}
                  </p>
                  
                  {transcription && (
                    <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '16px', marginTop: '16px', textAlign: 'left', maxHeight: '120px', overflowY: 'auto' }}>
                      <p style={{ fontSize: '14px', opacity: 0.8, marginBottom: '8px' }}>Live Transcription:</p>
                      <p style={{ fontSize: '16px', lineHeight: '1.4' }}>{transcription}</p>
                    </div>
                  )}
                  
                  {!transcription && isTranscribing && (
                    <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '16px', marginTop: '16px' }}>
                      <p style={{ fontSize: '14px', opacity: 0.8 }}>🎧 Listening for speech...</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button onClick={isRecording ? stopRecording : startRecording}
              style={{
                background: isRecording ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                color: 'white', padding: '20px', borderRadius: '16px', border: 'none', cursor: 'pointer',
                fontSize: '18px', fontWeight: 'bold', width: '100%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', gap: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
              }}>
              {isRecording ? <><Square size={24} />Stop Recording</> : <><Mic size={24} />Start Recording</>}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ===== REVIEW VIEW =====
  if (view === 'review') {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '48px 16px' }}>
        <ExitConfirmModal />
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ background: 'white', borderRadius: '24px', padding: '48px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <div style={{ width: '80px', height: '80px', background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                <CheckCircle size={40} color="white" />
              </div>
              <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1F2937', marginBottom: '16px' }}>Recording Complete!</h2>
              <p style={{ color: '#6B7280', fontSize: '18px' }}>Review your recording before submitting for evaluation</p>
            </div>

            <div style={{ background: '#F9FAFB', borderRadius: '16px', padding: '32px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                  <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '4px' }}>Recording Duration</p>
                  <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F2937' }}>{formatTime(recordingTime)}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '4px' }}>Voice Status</p>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: hasHumanVoice ? '#10B981' : '#EF4444' }}>
                    {hasHumanVoice ? '✅ Detected' : '❌ Not Detected'}
                  </p>
                </div>
              </div>

              {audioURL && (
                <div>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#4B5563', marginBottom: '12px' }}>🎧 Preview Your Recording:</p>
                  <audio controls src={audioURL} style={{ width: '100%', borderRadius: '12px', outline: 'none' }} />
                </div>
              )}
              
              {transcription && (
                <div style={{ background: '#F0F9FF', borderRadius: '12px', padding: '16px', marginTop: '16px', border: '2px solid #0EA5E9' }}>
                  <p style={{ fontSize: '14px', fontWeight: '600', color: '#0369A1', marginBottom: '8px' }}>📝 Transcription:</p>
                  <p style={{ fontSize: '16px', color: '#0F172A', lineHeight: '1.5' }}>{transcription || 'No speech detected'}</p>
                </div>
              )}
            </div>

            {!hasHumanVoice && (
              <div style={{ background: '#FEE2E2', border: '2px solid #EF4444', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                  <AlertCircle size={24} color="#DC2626" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 style={{ color: '#DC2626', fontWeight: 'bold', fontSize: '16px', marginBottom: '8px' }}>⚠️ Warning: No Clear Voice Detected</h4>
                    <p style={{ color: '#7F1D1D', fontSize: '14px', lineHeight: '1.6' }}>
                      Our system did not detect clear human speech in your recording. If you submit this, you will receive a zero score. We recommend recording again and speaking more clearly.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {recordingTime < 15 && (
              <div style={{ background: '#FEF3C7', border: '2px solid #F59E0B', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                  <AlertCircle size={24} color="#D97706" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 style={{ color: '#92400E', fontWeight: 'bold', fontSize: '16px', marginBottom: '8px' }}>⚠️ Recording Too Short</h4>
                    <p style={{ color: '#78350F', fontSize: '14px', lineHeight: '1.6' }}>
                      Your recording is only {recordingTime} seconds long. Minimum 15 seconds required. If you submit this, you will receive a zero score. Please record again with a longer response.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <button onClick={() => { setView('question'); setAudioBlob(null); setAudioURL(null); setRecordingTime(0); setHasHumanVoice(false); }}
                style={{ background: 'white', color: '#667eea', border: '3px solid #667eea', padding: '20px', borderRadius: '16px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                🔄 Record Again
              </button>
              <button onClick={evaluateRecording} disabled={isProcessing}
                style={{
                  background: isProcessing ? '#9CA3AF' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white', padding: '20px', borderRadius: '16px', border: 'none',
                  cursor: isProcessing ? 'not-allowed' : 'pointer', fontSize: '18px', fontWeight: 'bold',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'
                }}>
                {isProcessing ? '🔄 Evaluating...' : '✅ Submit for Evaluation'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== OFF-TOPIC WARNING VIEW =====
  if (view === 'off-topic-warning' && results) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', padding: '48px 16px' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{ fontSize: '80px', marginBottom: '24px' }}>⚠️</div>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>Off-Topic Response</h1>
            <p style={{ color: 'rgba(255,255,255,0.95)', fontSize: '20px' }}>Your answer doesn't match the question asked</p>
          </div>

          <div style={{ background: 'white', borderRadius: '24px', padding: '48px', marginBottom: '32px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', border: '4px solid #EF4444' }}>
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                <div style={{ color: 'white', fontSize: '48px', fontWeight: 'bold' }}>0</div>
              </div>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#EF4444', marginBottom: '16px' }}>Zero Score - Please Record Again</h2>
            </div>

            <div style={{ background: '#FEE2E2', border: '2px solid #EF4444', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
              <h3 style={{ color: '#DC2626', fontWeight: 'bold', fontSize: '18px', marginBottom: '12px' }}>❌ Why did I get zero score?</h3>
              <p style={{ color: '#7F1D1D', fontSize: '16px', lineHeight: '1.6', marginBottom: '16px' }}>{results.feedback.detailed_feedback}</p>
              <div style={{ background: 'white', borderRadius: '12px', padding: '16px' }}>
                <p style={{ color: '#DC2626', fontSize: '14px', fontWeight: '600', marginBottom: '8px' }}>📊 Topic Relevance Analysis:</p>
                <p style={{ color: '#7F1D1D', fontSize: '14px' }}>
                  Relevance Score: {results.relevanceCheck.relevanceScore}% ({results.relevanceCheck.matchedKeywords}/{results.relevanceCheck.totalKeywords} keywords matched)
                </p>
              </div>
            </div>

            <div style={{ background: '#F0F9FF', border: '2px solid #0EA5E9', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
              <h3 style={{ color: '#0369A1', fontWeight: 'bold', fontSize: '18px', marginBottom: '12px' }}>📝 The Question Was:</h3>
              <p style={{ color: '#0F172A', fontSize: '16px', lineHeight: '1.6', fontStyle: 'italic' }}>"{prompt.question}"</p>
            </div>

            <div style={{ background: '#FEF3C7', border: '2px solid #F59E0B', borderRadius: '16px', padding: '24px', marginBottom: '32px' }}>
              <h3 style={{ color: '#92400E', fontWeight: 'bold', fontSize: '18px', marginBottom: '12px' }}>💡 What You Should Do:</h3>
              <ul style={{ color: '#78350F', fontSize: '15px', lineHeight: '1.8', paddingLeft: '20px' }}>
                {results.feedback.next_steps.map((step, idx) => <li key={idx}>{step}</li>)}
              </ul>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <button onClick={() => { setView('question'); setAudioBlob(null); setAudioURL(null); setResults(null); setRecordingTime(0); setHasHumanVoice(false); setTranscription(''); }}
                style={{ background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', color: 'white', padding: '20px', borderRadius: '16px', border: 'none', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                🔄 Record Again
              </button>
              <button onClick={() => { setResults({ ...results, isValid: true, overall_score: 15 }); saveTestScore(15); setView('results'); }}
                style={{ background: 'white', color: '#EF4444', border: '3px solid #EF4444', padding: '20px', borderRadius: '16px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                ⚠️ Keep This Score (15%)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== RESULTS VIEW =====
  if (view === 'results' && results) {
    const isZeroScore = !results.isValid || results.scores.overall === 0;

    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '48px 16px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{ fontSize: '80px', marginBottom: '24px' }}>{isZeroScore ? '❌' : '🎉'}</div>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', color: 'white', marginBottom: '16px' }}>
              {isZeroScore ? 'Test Not Scored' : 'Results Ready!'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.95)', fontSize: '20px' }}>
              {isZeroScore ? 'Please review the feedback below' : 'Here\'s your detailed speaking evaluation'}
            </p>
          </div>

          {/* Score Display */}
          <div style={{
            background: 'white', borderRadius: '24px', padding: '48px', marginBottom: '32px',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)', textAlign: 'center',
            border: isZeroScore ? '4px solid #EF4444' : '4px solid #10B981'
          }}>
            <div style={{
              width: '160px', height: '160px', borderRadius: '50%',
              background: isZeroScore ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
            }}>
              <div style={{ color: 'white', fontSize: '64px', fontWeight: 'bold' }}>{results.scores.overall.toFixed(1)}</div>
            </div>

            <h2 style={{ fontSize: '32px', fontWeight: 'bold', color: isZeroScore ? '#EF4444' : '#10B981', marginBottom: '16px' }}>
              {results.feedback.band_interpretation}
            </h2>

            {isZeroScore && results.warning && (
              <div style={{ background: '#FEE2E2', border: '2px solid #EF4444', borderRadius: '16px', padding: '20px', marginTop: '24px' }}>
                <p style={{ color: '#DC2626', fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{results.warning}</p>
              </div>
            )}

            {!isZeroScore && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginTop: '32px' }}>
                {[
                  { label: 'IELTS Speaking', score: results.scores.overall.toFixed(1), max: '9.0' },
                  { label: 'TOEFL Speaking', score: results.scores.toefl_speaking, max: '30' },
                  { label: 'PTE Speaking', score: results.scores.pte_speaking, max: '90' },
                  { label: 'Duolingo Conversation', score: results.scores.duolingo_conversation, max: '160' }
                ].map((test, idx) => (
                  <div key={idx} style={{ background: '#F9FAFB', borderRadius: '16px', padding: '24px', border: '2px solid #E5E7EB' }}>
                    <p style={{ color: '#6B7280', fontSize: '14px', marginBottom: '8px' }}>{test.label}</p>
                    <p style={{ fontSize: '32px', fontWeight: 'bold', color: '#1F2937' }}>
                      {test.score}<span style={{ fontSize: '18px', color: '#9CA3AF' }}>/{test.max}</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Score Breakdown */}
          {!isZeroScore && (
            <div style={{ background: 'white', borderRadius: '24px', padding: '48px', marginBottom: '32px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
              <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '32px', color: '#1F2937', display: 'flex', alignItems: 'center', gap: '12px' }}>📊 Score Breakdown</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
                {[
                  { label: 'Fluency & Coherence', score: results.scores.fluency_coherence, icon: '🗣️' },
                  { label: 'Lexical Resource', score: results.scores.lexical_resource, icon: '📚' },
                  { label: 'Grammatical Accuracy', score: results.scores.grammatical_accuracy, icon: '✏️' },
                  { label: 'Pronunciation', score: results.scores.pronunciation, icon: '🎤' }
                ].map((category, idx) => (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <span style={{ fontSize: '16px', fontWeight: '600', color: '#4B5563' }}>{category.icon} {category.label}</span>
                      <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea' }}>{category.score.toFixed(1)}</span>
                    </div>
                    <div style={{ width: '100%', height: '12px', background: '#E5E7EB', borderRadius: '6px', overflow: 'hidden' }}>
                      <div style={{ width: `${(category.score / 9) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)', borderRadius: '6px', transition: 'width 1s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Detailed Feedback */}
          <div style={{ background: 'white', borderRadius: '24px', padding: '48px', marginBottom: '32px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '24px', color: isZeroScore ? '#EF4444' : '#1F2937', display: 'flex', alignItems: 'center', gap: '12px' }}>
              {isZeroScore ? <XCircle size={32} /> : '💡'} Detailed Feedback
            </h2>
            <p style={{ fontSize: '18px', lineHeight: '1.8', color: '#374151', whiteSpace: 'pre-wrap' }}>{results.feedback.detailed_feedback}</p>
            {results.relevanceCheck && (
              <div style={{ marginTop: '20px', padding: '16px', background: '#F9FAFB', borderRadius: '12px' }}>
                <p style={{ fontSize: '14px', color: '#6B7280' }}>
                  <strong>Topic Relevance:</strong> {results.relevanceCheck.relevanceScore}% ({results.relevanceCheck.matchedKeywords}/{results.relevanceCheck.totalKeywords} keywords matched)
                </p>
              </div>
            )}
          </div>

          {/* Strengths & Weaknesses */}
          {(results.feedback.strengths.length > 0 || results.feedback.areas_for_improvement.length > 0) && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px', marginBottom: '32px' }}>
              {results.feedback.strengths.length > 0 && (
                <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', border: isZeroScore ? 'none' : '3px solid #D1FAE5' }}>
                  <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#10B981', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <CheckCircle size={28} />Strengths
                  </h3>
                  <ul style={{ fontSize: '16px', lineHeight: '2', color: '#4B5563', paddingLeft: '24px' }}>
                    {results.feedback.strengths.map((strength, idx) => <li key={idx}>{strength}</li>)}
                  </ul>
                </div>
              )}
              {results.feedback.areas_for_improvement.length > 0 && (
                <div style={{ background: 'white', borderRadius: '24px', padding: '32px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', border: '3px solid #FED7AA' }}>
                  <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#F59E0B', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <AlertCircle size={28} />Areas to Improve
                  </h3>
                  <ul style={{ fontSize: '16px', lineHeight: '2', color: '#4B5563', paddingLeft: '24px' }}>
                    {results.feedback.areas_for_improvement.map((area, idx) => <li key={idx}>{area}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Next Steps */}
          <div style={{ background: 'white', borderRadius: '24px', padding: '32px', marginBottom: '32px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#667eea' }}>🎯 Next Steps</h3>
            <ul style={{ fontSize: '16px', lineHeight: '2', color: '#4B5563', paddingLeft: '24px' }}>
              {results.feedback.next_steps.map((step, idx) => <li key={idx}>{step}</li>)}
            </ul>
          </div>

          {/* Transcription */}
          {results.transcription && results.transcription !== '[No speech detected]' && !results.transcription.includes('[Multiple speakers') && !results.transcription.includes('[No speech could') && !results.transcription.includes('[No human voice') && !results.transcription.includes('[Recording too short') && (
            <div style={{ background: 'white', borderRadius: '24px', padding: '32px', marginBottom: '32px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', color: '#1F2937' }}>📝 Your Response (Transcription)</h3>
              <div style={{ background: '#F9FAFB', borderRadius: '12px', padding: '24px', borderLeft: '4px solid #667eea' }}>
                <p style={{ color: '#374151', lineHeight: '1.8', fontStyle: 'italic', fontSize: '16px' }}>"{results.transcription}"</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <button onClick={() => { setView('start'); setPrompt(null); setAudioBlob(null); setAudioURL(null); setResults(null); setRecordingTime(0); setHasHumanVoice(false); setTranscription(''); }}
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px', borderRadius: '16px', border: 'none', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
              Take Another Test
            </button>
            <button onClick={() => { window.dispatchEvent(new Event('storage')); window.dispatchEvent(new CustomEvent('assessmentUpdated')); setTimeout(() => { window.location.href = '/pre-assessment'; }, 100); }}
              style={{ background: 'white', color: '#667eea', border: '3px solid #667eea', padding: '20px', borderRadius: '16px', cursor: 'pointer', fontSize: '18px', fontWeight: 'bold', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
              Back to Tests
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}