'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { practiceApi } from '@/services/practiceApi';

/* ─── Learnify Theme Colors ─── */
const c = {
    bgGradient: 'linear-gradient(135deg, #7B5EFC 0%, #9B78FF 50%, #B088FF 100%)',
    card: '#FFFFFF',
    cardShadow: '0 4px 20px rgba(0,0,0,0.08)',
    cardHoverShadow: '0 8px 32px rgba(0,0,0,0.15)',
    cardBorder: '#E5E7EB',
    text: '#1F2937',
    textMedium: '#4B5563',
    muted: '#6B7280',
    textLight: '#9CA3AF',
    accent: '#7C5CFC',
    accentLight: '#9B78FF',
    skill: '#EF4444',
    skillLight: '#FEF2F2',
    green: '#22C55E',
    red: '#EF4444',
    amber: '#F59E0B',
    white: '#FFFFFF',
};

const LEVEL_LABELS = { beginner: '🟢 Beginner', intermediate: '🟡 Intermediate', advanced: '🔴 Advanced' };
const LEVEL_BADGE = {
    beginner:     { bg: '#DCFCE7', color: '#16A34A' },
    intermediate: { bg: '#E0E7FF', color: '#4F46E5' },
    advanced:     { bg: '#FEE2E2', color: '#DC2626' },
};

export default function SpeakingPracticePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlLevel = searchParams.get('level');
    const [level, setLevel] = useState(urlLevel || 'beginner');
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedTopic, setSelectedTopic] = useState(null);
    const [phase, setPhase] = useState('select');
    const [userResponse, setUserResponse] = useState('');
    const [aiAnalysis, setAiAnalysis] = useState('');
    const [aiSample, setAiSample] = useState('');
    const [score, setScore] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const [isListeningSample, setIsListeningSample] = useState(false);

    const [inputMode, setInputMode] = useState('voice');
    const [isRecording, setIsRecording] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [recordingTime, setRecordingTime] = useState(0);
    const [interimText, setInterimText] = useState('');
    const [micStatus, setMicStatus] = useState('idle');
    const [volumeLevel, setVolumeLevel] = useState(0);

    const recognitionRef = useRef(null);
    const timerRef = useRef(null);
    const audioCtxRef = useRef(null);
    const analyserRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const animRef = useRef(null);
    const isRecordingRef = useRef(false);

    useEffect(() => {
        if (!urlLevel) { router.replace('/practice'); return; }
    }, []);

    useEffect(() => { if (urlLevel) loadTopics(); }, [level]);

    useEffect(() => {
        return () => { cleanupAll(); if (window.speechSynthesis) window.speechSynthesis.cancel(); };
    }, []);

    useEffect(() => { isRecordingRef.current = isRecording; }, [isRecording]);

    const loadTopics = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.speaking.getTopics(level);
            setTopics(data.topics || []);
        } catch (err) { console.error('Failed to load topics:', err); }
        finally { setLoading(false); }
    };

    const selectTopic = (topic) => {
        cleanupAll();
        setSelectedTopic(topic); setPhase('prompt'); setUserResponse('');
        setAiAnalysis(''); setAiSample(''); setScore(null);
        setStartTime(Date.now()); setRecordingTime(0); setInterimText('');
    };

    const startVolume = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaStreamRef.current = stream;
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const analyser = ctx.createAnalyser();
            ctx.createMediaStreamSource(stream).connect(analyser);
            analyser.fftSize = 256;
            audioCtxRef.current = ctx; analyserRef.current = analyser;
            const buf = new Uint8Array(analyser.frequencyBinCount);
            const tick = () => {
                analyser.getByteFrequencyData(buf);
                setVolumeLevel(Math.min(100, (buf.reduce((a, b) => a + b, 0) / buf.length) * 1.5));
                animRef.current = requestAnimationFrame(tick);
            };
            tick();
        } catch (e) { console.log('Volume monitor unavailable'); }
    };

    const stopVolume = () => {
        if (animRef.current) cancelAnimationFrame(animRef.current);
        if (audioCtxRef.current) { audioCtxRef.current.close().catch(() => {}); audioCtxRef.current = null; }
        if (mediaStreamRef.current) { mediaStreamRef.current.getTracks().forEach(t => t.stop()); mediaStreamRef.current = null; }
        setVolumeLevel(0);
    };

    const startRecording = async () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { setMicStatus('unsupported'); return; }
        const rec = new SR();
        rec.continuous = true; rec.interimResults = true; rec.lang = 'en-US';
        rec.onstart = () => {
            setIsRecording(true); setIsPaused(false); setMicStatus('granted');
            if (phase === 'prompt') setPhase('recording');
            timerRef.current = setInterval(() => setRecordingTime(p => p + 1), 1000);
        };
        rec.onresult = (e) => {
            let final = '', interim = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
                const t = e.results[i][0].transcript;
                if (e.results[i].isFinal) final += t + ' '; else interim += t;
            }
            if (final) {
                setUserResponse(prev => {
                    const sp = prev && !prev.endsWith(' ') ? ' ' : '';
                    return prev + sp + final.trim();
                });
            }
            setInterimText(interim);
        };
        rec.onerror = (e) => { if (e.error === 'not-allowed') { setMicStatus('denied'); cleanupAll(); } };
        rec.onend = () => { if (isRecordingRef.current && recognitionRef.current) { try { recognitionRef.current.start(); } catch (ex) {} } };
        recognitionRef.current = rec;
        try { rec.start(); await startVolume(); } catch (err) { setMicStatus('denied'); }
    };

    const pauseRecording = () => {
        setIsPaused(true);
        if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch (e) {} recognitionRef.current = null; }
        if (timerRef.current) clearInterval(timerRef.current);
        stopVolume(); setInterimText('');
    };

    const resumeRecording = () => { setIsPaused(false); startRecording(); };

    const cleanupAll = () => {
        if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch (e) {} recognitionRef.current = null; }
        if (timerRef.current) clearInterval(timerRef.current);
        stopVolume(); setIsRecording(false); setIsPaused(false); setInterimText('');
    };

    const stopRecording = () => cleanupAll();
    const resetRecording = () => { cleanupAll(); setUserResponse(''); setRecordingTime(0); };

    const submitResponse = async () => {
        if (wordCount < 20) return;
        cleanupAll(); setPhase('analyzing');
        try {
            const timeSpent = Math.round((Date.now() - startTime) / 1000);
            const data = await practiceApi.speaking.submit(selectedTopic.id, userResponse, timeSpent);
            setAiAnalysis(data.ai_analysis || ''); setAiSample(data.ai_sample || '');
            setScore(data.score); setPhase('results');
        } catch (err) {
            setAiAnalysis('Warning: AI evaluation temporarily unavailable. Please try again.');
            setPhase('results');
        }
    };

    const speakText = (text) => {
        if (!text || isListeningSample) return;
        const synth = window.speechSynthesis; synth.cancel();
        setIsListeningSample(true);
        const u = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ''));
        u.rate = 0.85;
        u.onend = () => setIsListeningSample(false);
        u.onerror = () => setIsListeningSample(false);
        synth.speak(u);
    };

    const stopSpeaking = () => { window.speechSynthesis.cancel(); setIsListeningSample(false); };

    const goBack = () => {
        stopSpeaking(); cleanupAll();
        if (phase === 'select') router.push('/practice');
        else { setPhase('select'); setSelectedTopic(null); }
    };

    const wordCount = userResponse.trim() ? userResponse.trim().split(/\s+/).length : 0;
    const fmtTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

    const renderFormatted = (text) => {
        if (!text) return null;
        return text.split('\n').map((line, i) => {
            let f = line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:#7C5CFC">$1</strong>');
            f = f.replace(/❌/g, '<span style="color:#EF4444">❌</span>');
            f = f.replace(/✅/g, '<span style="color:#22C55E">✅</span>');
            if (line.startsWith('## '))
                return <h3 key={i} style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginTop: 16, marginBottom: 8 }}
                    dangerouslySetInnerHTML={{ __html: f.replace('## ', '') }} />;
            if (line.startsWith('- '))
                return <div key={i} style={{ color: c.muted, fontSize: '0.88rem', paddingLeft: 16, marginBottom: 4, lineHeight: 1.6 }}
                    dangerouslySetInnerHTML={{ __html: '• ' + f.replace('- ', '') }} />;
            if (line.trim() === '') return <div key={i} style={{ height: 8 }} />;
            return <p key={i} style={{ color: c.muted, fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 4 }}
                dangerouslySetInnerHTML={{ __html: f }} />;
        });
    };

    const btn = (bg, color = '#fff') => ({
        padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
        fontWeight: 600, fontSize: '0.9rem', fontFamily: "'DM Sans', sans-serif",
        background: bg, color, transition: 'all 0.2s',
    });

    const cardStyle = {
        background: c.card, borderRadius: 14, padding: 20,
        boxShadow: c.cardShadow, border: `1px solid ${c.cardBorder}`,
    };

    const lb = LEVEL_BADGE[level] || LEVEL_BADGE.beginner;

    return (
        <div style={{
            minHeight: '100vh', fontFamily: "'DM Sans', sans-serif", padding: 24,
            background: c.bgGradient,
        }}>
            <div style={{ maxWidth: 900, margin: '0 auto' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                    <button onClick={goBack} style={{
                        padding: '8px 16px', borderRadius: 10, border: '2px solid rgba(255,255,255,0.3)',
                        background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                        color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                        fontFamily: "'DM Sans', sans-serif",
                    }}>← Back</button>
                    <h1 style={{
                        fontSize: '1.8rem', fontWeight: 900, color: '#fff',
                        textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}>🎤 Speaking Practice</h1>
                </div>

                {/* Level Badge */}
                {phase === 'select' && (
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 20,
                        padding: '8px 16px', borderRadius: 10,
                        background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                    }}>
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Your Level:</span>
                        <span style={{
                            background: lb.bg, color: lb.color,
                            padding: '4px 12px', borderRadius: 6, fontSize: '0.78rem', fontWeight: 700,
                        }}>{LEVEL_LABELS[level]}</span>
                    </div>
                )}

                {/* ── SELECT ── */}
                {phase === 'select' && (
                    <div style={{ display: 'grid', gap: 14 }}>
                        {loading ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>Loading topics...</div>
                        ) : topics.map((topic, i) => (
                            <div key={topic.id} onClick={() => selectTopic(topic)} style={{
                                ...cardStyle, cursor: 'pointer', borderLeft: `4px solid ${c.skill}`,
                                animation: `fadeIn 0.4s ease ${i * 0.08}s both`, transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = c.cardHoverShadow; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = c.cardShadow; }}>
                                <h3 style={{ color: c.text, fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>{topic.title}</h3>
                                <p style={{ color: c.muted, fontSize: '0.85rem', marginBottom: 8 }}>{topic.prompt}</p>
                                <span style={{
                                    background: '#FFFBEB', color: '#92400E',
                                    padding: '3px 10px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 700,
                                }}>⏱ {topic.duration_minutes} min</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── PROMPT + RECORDING ── */}
                {(phase === 'prompt' || phase === 'recording') && selectedTopic && (
                    <div style={{ display: 'grid', gap: 16 }}>
                        {/* Topic Card */}
                        <div style={{ ...cardStyle, borderLeft: `4px solid ${c.skill}` }}>
                            <h2 style={{ color: c.text, fontSize: '1.1rem', fontWeight: 700, marginBottom: 8 }}>
                                🎤 {selectedTopic.title}
                            </h2>
                            <p style={{ color: c.textMedium, fontSize: '0.95rem', lineHeight: 1.6, marginBottom: 12 }}>
                                {selectedTopic.prompt}
                            </p>
                            {selectedTopic.tips?.length > 0 && (
                                <div style={{ background: '#FFFBEB', borderRadius: 10, padding: 14, marginTop: 8, border: '1px solid #FDE68A' }}>
                                    <p style={{ color: '#92400E', fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>💡 Tips:</p>
                                    {selectedTopic.tips.map((tip, i) => (
                                        <p key={i} style={{ color: c.muted, fontSize: '0.8rem', paddingLeft: 8, marginBottom: 3 }}>• {tip}</p>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Input Mode Toggle */}
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                            <button onClick={() => { setInputMode('voice'); if (isRecording) stopRecording(); }}
                                style={{
                                    ...btn(inputMode === 'voice' ? c.skill : '#fff', inputMode === 'voice' ? '#fff' : c.text),
                                    boxShadow: inputMode === 'voice' ? `0 2px 8px ${c.skill}40` : c.cardShadow,
                                    padding: '8px 24px',
                                }}>
                                🎙️ Speak
                            </button>
                            <button onClick={() => { setInputMode('type'); if (isRecording) stopRecording(); }}
                                style={{
                                    ...btn(inputMode === 'type' ? c.accent : '#fff', inputMode === 'type' ? '#fff' : c.text),
                                    boxShadow: inputMode === 'type' ? `0 2px 8px ${c.accent}40` : c.cardShadow,
                                    padding: '8px 24px',
                                }}>
                                ⌨️ Type
                            </button>
                        </div>

                        {/* ── VOICE MODE ── */}
                        {inputMode === 'voice' && (
                            <div style={cardStyle}>
                                {micStatus === 'denied' && (
                                    <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: 14, marginBottom: 16, textAlign: 'center' }}>
                                        <p style={{ color: c.red, fontSize: '0.85rem', fontWeight: 600 }}>⚠️ Microphone access denied</p>
                                        <p style={{ color: c.muted, fontSize: '0.8rem', marginTop: 4 }}>Allow mic access in browser settings and refresh.</p>
                                    </div>
                                )}
                                {micStatus === 'unsupported' && (
                                    <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: 14, marginBottom: 16, textAlign: 'center' }}>
                                        <p style={{ color: '#92400E', fontSize: '0.85rem', fontWeight: 600 }}>⚠️ Speech recognition not supported</p>
                                        <p style={{ color: c.muted, fontSize: '0.8rem', marginTop: 4 }}>Use Chrome or Edge browser, or switch to Type mode.</p>
                                    </div>
                                )}

                                {/* Recording Area */}
                                <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                    {/* Big Mic Button */}
                                    <div style={{ position: 'relative', display: 'inline-block', marginBottom: 20 }}>
                                        {isRecording && !isPaused && (
                                            <>
                                                <div style={{
                                                    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                                                    width: 130, height: 130, borderRadius: '50%', border: `3px solid ${c.red}`,
                                                    animation: 'micPulse 1.5s ease-out infinite', opacity: 0.4,
                                                }} />
                                                <div style={{
                                                    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                                                    width: 100 + volumeLevel * 0.5, height: 100 + volumeLevel * 0.5, borderRadius: '50%',
                                                    background: `rgba(239,68,68,${0.05 + volumeLevel * 0.002})`, transition: 'all 0.1s',
                                                }} />
                                            </>
                                        )}
                                        <button
                                            onClick={() => {
                                                if (!isRecording) startRecording();
                                                else if (isPaused) resumeRecording();
                                                else pauseRecording();
                                            }}
                                            style={{
                                                width: 90, height: 90, borderRadius: '50%', border: 'none', cursor: 'pointer',
                                                position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                background: isRecording && !isPaused
                                                    ? `linear-gradient(135deg, ${c.red}, #DC2626)`
                                                    : isPaused ? `linear-gradient(135deg, ${c.amber}, #D97706)`
                                                    : `linear-gradient(135deg, ${c.skill}, #DC2626)`,
                                                boxShadow: isRecording && !isPaused ? '0 0 30px rgba(239,68,68,0.4)' : '0 4px 20px rgba(0,0,0,0.15)',
                                                transition: 'all 0.3s ease',
                                            }}
                                        >
                                            <span style={{ fontSize: '2.2rem' }}>
                                                {!isRecording ? '🎙️' : isPaused ? '▶️' : '⏸️'}
                                            </span>
                                        </button>
                                    </div>

                                    {/* Status */}
                                    <div style={{ marginBottom: 12 }}>
                                        {!isRecording && !userResponse && (
                                            <p style={{ color: c.muted, fontSize: '0.9rem' }}>Tap the microphone to start speaking</p>
                                        )}
                                        {isRecording && !isPaused && (
                                            <div>
                                                <p style={{ color: c.red, fontSize: '0.9rem', fontWeight: 700 }}>
                                                    <span style={{ animation: 'blink 1s infinite' }}>●</span> Recording...
                                                </p>
                                                <p style={{ color: c.text, fontSize: '1.5rem', fontWeight: 900, marginTop: 4, fontFamily: 'monospace' }}>{fmtTime(recordingTime)}</p>
                                            </div>
                                        )}
                                        {isPaused && (
                                            <div>
                                                <p style={{ color: '#92400E', fontSize: '0.9rem', fontWeight: 700 }}>⏸ Paused — Tap to resume</p>
                                                <p style={{ color: c.text, fontSize: '1.5rem', fontWeight: 900, marginTop: 4, fontFamily: 'monospace' }}>{fmtTime(recordingTime)}</p>
                                            </div>
                                        )}
                                        {!isRecording && userResponse && (
                                            <p style={{ color: c.green, fontSize: '0.9rem', fontWeight: 600 }}>✅ Recording done — {fmtTime(recordingTime)}</p>
                                        )}
                                    </div>

                                    {/* Volume Bars */}
                                    {isRecording && !isPaused && (
                                        <div style={{ display: 'flex', gap: 3, justifyContent: 'center', height: 32, alignItems: 'end', marginBottom: 12 }}>
                                            {Array.from({ length: 24 }).map((_, i) => {
                                                const h = Math.max(4, (volumeLevel / 100) * 32 * (0.4 + Math.random() * 0.6));
                                                return <div key={i} style={{
                                                    width: 4, borderRadius: 2, height: h, transition: 'height 0.1s',
                                                    background: volumeLevel > 50 ? c.green : volumeLevel > 20 ? c.amber : c.textLight,
                                                }} />;
                                            })}
                                        </div>
                                    )}

                                    {/* Control Buttons */}
                                    {isRecording && (
                                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
                                            <button onClick={stopRecording} style={{ ...btn(c.green), padding: '8px 20px', boxShadow: `0 2px 8px ${c.green}40` }}>⏹ Done</button>
                                            <button onClick={resetRecording} style={{ ...btn('#fff', c.text), padding: '8px 20px', boxShadow: c.cardShadow }}>🗑️ Reset</button>
                                        </div>
                                    )}
                                    {!isRecording && userResponse && (
                                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 8 }}>
                                            <button onClick={startRecording} style={{ ...btn(c.amber), padding: '8px 20px', boxShadow: `0 2px 8px ${c.amber}40` }}>🎙️ Record More</button>
                                            <button onClick={resetRecording} style={{ ...btn('#fff', c.text), padding: '8px 20px', boxShadow: c.cardShadow }}>🗑️ Start Over</button>
                                        </div>
                                    )}
                                </div>

                                {/* Live Transcription */}
                                <div style={{
                                    background: '#FAFAFA', borderRadius: 10, padding: 16, minHeight: 120, marginTop: 8,
                                    border: `2px solid ${isRecording && !isPaused ? '#FECACA' : c.cardBorder}`, transition: 'border 0.3s',
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                        <span style={{ color: c.muted, fontSize: '0.8rem', fontWeight: 600 }}>📝 Live Transcription</span>
                                        <span style={{ color: wordCount < 20 ? c.red : c.green, fontSize: '0.8rem', fontWeight: 600 }}>{wordCount} words</span>
                                    </div>
                                    {userResponse || interimText ? (
                                        <p style={{ color: c.text, fontSize: '0.95rem', lineHeight: 1.7 }}>
                                            {userResponse}
                                            {interimText && <span style={{ color: c.textLight, fontStyle: 'italic' }}>{userResponse ? ' ' : ''}{interimText}</span>}
                                        </p>
                                    ) : (
                                        <p style={{ color: c.textLight, fontSize: '0.85rem' }}>Your speech will appear here in real-time...</p>
                                    )}
                                </div>

                                {/* Edit after recording */}
                                {userResponse && !isRecording && (
                                    <div style={{ marginTop: 10 }}>
                                        <p style={{ color: c.muted, fontSize: '0.75rem', marginBottom: 6 }}>✏️ Edit transcription before submitting:</p>
                                        <textarea value={userResponse} onChange={e => setUserResponse(e.target.value)}
                                            style={{
                                                width: '100%', minHeight: 100, borderRadius: 10, padding: 12,
                                                background: '#FAFAFA', border: `1px solid ${c.cardBorder}`,
                                                color: c.text, fontSize: '0.9rem', fontFamily: "'DM Sans', sans-serif",
                                                lineHeight: 1.7, resize: 'vertical', outline: 'none',
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── TYPE MODE ── */}
                        {inputMode === 'type' && (
                            <div style={cardStyle}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                                    <span style={{ color: c.text, fontWeight: 600, fontSize: '0.9rem' }}>Your Response:</span>
                                    <span style={{ color: wordCount < 20 ? c.red : wordCount > 300 ? c.amber : c.green, fontSize: '0.8rem', fontWeight: 600 }}>{wordCount} words</span>
                                </div>
                                <textarea value={userResponse}
                                    onChange={e => { setUserResponse(e.target.value); if (phase === 'prompt') setPhase('recording'); }}
                                    placeholder="Type your response here..."
                                    style={{
                                        width: '100%', minHeight: 200, borderRadius: 10, padding: 16,
                                        background: '#FAFAFA', border: `1px solid ${c.cardBorder}`,
                                        color: c.text, fontSize: '0.95rem', fontFamily: "'DM Sans', sans-serif",
                                        lineHeight: 1.7, resize: 'vertical', outline: 'none',
                                    }}
                                />
                            </div>
                        )}

                        {/* Submit Button */}
                        <button onClick={submitResponse} disabled={wordCount < 20 || isRecording}
                            style={{
                                ...btn(wordCount < 20 || isRecording ? '#E5E7EB' : c.green),
                                width: '100%', padding: '14px',
                                opacity: wordCount < 20 || isRecording ? 0.5 : 1,
                                color: wordCount < 20 || isRecording ? c.muted : '#fff',
                                boxShadow: wordCount >= 20 && !isRecording ? `0 2px 8px ${c.green}40` : 'none',
                            }}>
                            {isRecording ? '⏹ Stop recording first to submit'
                                : wordCount < 20 ? `Speak at least 20 words (${20 - wordCount} more)`
                                : '🚀 Submit for AI Evaluation'}
                        </button>
                    </div>
                )}

                {/* ── ANALYZING ── */}
                {phase === 'analyzing' && (
                    <div style={{ ...cardStyle, textAlign: 'center', padding: 60 }}>
                        <div style={{ fontSize: '3rem', marginBottom: 16, animation: 'pulse 1.5s infinite' }}>🤖</div>
                        <p style={{ color: c.text, fontSize: '1.1rem', fontWeight: 600 }}>AI is evaluating your response...</p>
                        <p style={{ color: c.muted, fontSize: '0.85rem', marginTop: 8 }}>This may take a few seconds</p>
                    </div>
                )}

                {/* ── RESULTS ── */}
                {phase === 'results' && (
                    <div style={{ display: 'grid', gap: 16 }}>
                        {score && (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 0, overflow: 'hidden' }}>
                                <div style={{ padding: '28px 24px 18px' }}>
                                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: score >= 7 ? c.green : score >= 5 ? c.amber : c.red }}>{score}/10</div>
                                    <p style={{ color: c.muted, fontSize: '0.85rem', marginTop: 4 }}>
                                        {score >= 8 ? '🌟 Outstanding!' : score >= 6 ? '👍 Good effort!' : '📚 Keep improving!'}
                                    </p>
                                </div>
                                <div style={{
                                    padding: '12px 20px',
                                    background: score >= 7 ? c.green : score >= 5 ? c.amber : c.red,
                                    color: '#fff', fontWeight: 700, fontSize: '0.85rem',
                                }}>
                                    {score >= 8 ? '⭐ Excellent Performance' : score >= 6 ? '✅ Good Progress' : '💪 Keep Practicing'}
                                </div>
                            </div>
                        )}

                        <div style={cardStyle}>
                            <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>📊 AI Evaluation</h3>
                            {renderFormatted(aiAnalysis)}
                        </div>

                        {aiSample && (
                            <div style={{ ...cardStyle, borderLeft: `4px solid ${c.accent}` }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                    <h3 style={{ color: c.accent, fontSize: '1rem', fontWeight: 700 }}>🌟 AI Model Response</h3>
                                    <button onClick={() => isListeningSample ? stopSpeaking() : speakText(aiSample)}
                                        style={{ ...btn(isListeningSample ? c.red : c.accent), boxShadow: `0 2px 8px ${c.accent}40` }}>
                                        {isListeningSample ? '⏹ Stop' : '🔊 Listen'}
                                    </button>
                                </div>
                                {renderFormatted(aiSample)}
                            </div>
                        )}

                        {/* Your response */}
                        <div style={{ ...cardStyle, borderLeft: `4px solid ${c.textLight}` }}>
                            <h3 style={{ color: c.muted, fontSize: '0.9rem', fontWeight: 700, marginBottom: 8 }}>Your Response ({wordCount} words)</h3>
                            <p style={{ color: c.muted, fontSize: '0.85rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{userResponse}</p>
                        </div>

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={() => { setPhase('select'); setSelectedTopic(null); }}
                                style={{ ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40` }}>← Try Another Topic</button>
                            <button onClick={() => selectTopic(selectedTopic)}
                                style={{ ...btn('#fff', c.text), boxShadow: c.cardShadow }}>🔄 Retry</button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
                @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
                @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
                @keyframes micPulse { 0% { transform:translate(-50%,-50%) scale(1); opacity:0.4; } 100% { transform:translate(-50%,-50%) scale(1.8); opacity:0; } }
                @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0; } }
            `}</style>
        </div>
    );
}