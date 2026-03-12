'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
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
    skill: '#8B5CF6',
    skillLight: '#F3F0FF',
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

export default function ListeningPracticePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlLevel = searchParams.get('level');
    const [level, setLevel] = useState(urlLevel || 'beginner');
    const [clips, setClips] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedClip, setSelectedClip] = useState(null);
    const [phase, setPhase] = useState('select');
    const [playing, setPlaying] = useState(false);
    const [activeLine, setActiveLine] = useState(-1);
    const [playCount, setPlayCount] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [results, setResults] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const synthRef = useRef(null);

    useEffect(() => {
        if (!urlLevel) { router.replace('/practice'); return; }
    }, []);

    useEffect(() => { if (urlLevel) loadClips(); }, [level]);

    const loadClips = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.listening.getClips(level);
            setClips(data.clips || []);
        } catch (err) { console.error('Failed to load clips:', err); }
        finally { setLoading(false); }
    };

    const selectClip = (clip) => {
        setSelectedClip(clip);
        setPhase('listen');
        setPlayCount(0);
        setActiveLine(-1);
        setAnswers([]);
        setResults(null);
        setStartTime(Date.now());
    };

    const speakDialogue = useCallback(() => {
        if (!selectedClip || playCount >= 3) return;
        const synth = window.speechSynthesis;
        synth.cancel();
        setPlaying(true);
        setPlayCount(prev => prev + 1);

        const voices = synth.getVoices();
        const dialogue = selectedClip.dialogue;
        let lineIndex = 0;

        const speakLine = () => {
            if (lineIndex >= dialogue.length) {
                setPlaying(false);
                setActiveLine(-1);
                return;
            }
            const line = dialogue[lineIndex];
            setActiveLine(lineIndex);
            const utterance = new SpeechSynthesisUtterance(line.text);
            utterance.rate = 0.85;
            const speakerIndex = selectedClip.speakers.indexOf(line.speaker);
            utterance.pitch = speakerIndex % 2 === 0 ? 1.15 : 0.9;
            if (voices.length > 1) {
                utterance.voice = speakerIndex % 2 === 0
                    ? voices.find(v => v.name.includes('Female')) || voices[0]
                    : voices.find(v => v.name.includes('Male')) || voices[1] || voices[0];
            }
            utterance.onend = () => { lineIndex++; setTimeout(speakLine, 400); };
            synth.speak(utterance);
        };

        if (voices.length === 0) { synth.onvoiceschanged = () => speakLine(); }
        else { speakLine(); }
    }, [selectedClip, playCount]);

    const stopAudio = () => {
        window.speechSynthesis.cancel();
        setPlaying(false);
        setActiveLine(-1);
    };

    const startQuiz = () => { stopAudio(); setPhase('quiz'); setAnswers(new Array(selectedClip.questions.length).fill(-1)); };

    const selectAnswer = (qIdx, optIdx) => {
        const newAnswers = [...answers];
        newAnswers[qIdx] = optIdx;
        setAnswers(newAnswers);
    };

    const submitQuiz = async () => {
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        setPhase('results');
        try {
            const data = await practiceApi.listening.submit(selectedClip.id, answers, playCount, timeSpent);
            setResults(data);
        } catch (err) {
            const questions = selectedClip.questions;
            let correct = 0;
            const localResults = questions.map((q, i) => {
                const isCorrect = answers[i] === q.answer;
                if (isCorrect) correct++;
                return { question: q.q, options: q.options, correct_answer: q.answer, user_answer: answers[i], is_correct: isCorrect };
            });
            setResults({ score: Math.round((correct / questions.length) * 100), correct, total: questions.length, results: localResults });
        }
    };

    const goBack = () => {
        stopAudio();
        if (phase === 'select') router.push('/practice');
        else { setPhase('select'); setSelectedClip(null); }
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
                    }}>
                        🎧 Listening Practice
                    </h1>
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

                {/* ── SELECT PHASE ── */}
                {phase === 'select' && (
                    <div style={{ display: 'grid', gap: 14 }}>
                        {loading ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>Loading clips...</div>
                        ) : clips.length === 0 ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>No clips available for this level</div>
                        ) : clips.map((clip, i) => (
                            <div key={clip.id} onClick={() => selectClip(clip)} style={{
                                ...cardStyle, cursor: 'pointer', borderLeft: `4px solid ${c.skill}`,
                                transition: 'all 0.2s', animation: `fadeIn 0.4s ease ${i * 0.08}s both`,
                            }}
                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = c.cardHoverShadow; }}
                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = c.cardShadow; }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h3 style={{ color: c.text, fontSize: '1.05rem', fontWeight: 700, marginBottom: 4 }}>
                                            {clip.title}
                                        </h3>
                                        <p style={{ color: c.muted, fontSize: '0.85rem' }}>{clip.context}</p>
                                        <div style={{ color: c.textLight, fontSize: '0.75rem', marginTop: 6 }}>
                                            👥 {(clip.speakers || []).join(' & ')} · 📝 {(clip.questions || []).length} questions
                                        </div>
                                    </div>
                                    <div style={{
                                        width: 42, height: 42, borderRadius: '50%',
                                        background: c.skillLight, display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        color: c.skill, fontSize: '1.2rem',
                                    }}>▶</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* ── LISTEN PHASE ── */}
                {phase === 'listen' && selectedClip && (
                    <div style={{ display: 'grid', gap: 16 }}>
                        <div style={cardStyle}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                <h2 style={{ color: c.text, fontSize: '1.2rem', fontWeight: 700 }}>
                                    {selectedClip.title}
                                </h2>
                                <span style={{
                                    background: '#F9FAFB', border: `1px solid ${c.cardBorder}`,
                                    padding: '4px 12px', borderRadius: 8,
                                    color: c.muted, fontSize: '0.8rem', fontWeight: 600,
                                }}>
                                    Plays: {playCount}/3
                                </span>
                            </div>

                            <p style={{ color: c.muted, fontSize: '0.85rem', marginBottom: 16 }}>
                                📌 {selectedClip.context}
                            </p>

                            {/* Play Controls */}
                            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                                {!playing ? (
                                    <button onClick={speakDialogue} disabled={playCount >= 3}
                                        style={{
                                            ...btn(playCount >= 3 ? '#E5E7EB' : c.skill),
                                            opacity: playCount >= 3 ? 0.5 : 1,
                                            boxShadow: playCount >= 3 ? 'none' : `0 2px 8px ${c.skill}40`,
                                        }}>
                                        ▶ {playCount === 0 ? 'Play Audio' : `Play Again (${3 - playCount} left)`}
                                    </button>
                                ) : (
                                    <button onClick={stopAudio} style={{ ...btn(c.red), boxShadow: `0 2px 8px ${c.red}40` }}>
                                        ⏹ Stop
                                    </button>
                                )}
                                <button onClick={startQuiz} style={{ ...btn(c.green), boxShadow: `0 2px 8px ${c.green}40` }}>
                                    📝 Take Quiz
                                </button>
                            </div>

                            {/* Transcript */}
                            <div style={{ display: 'grid', gap: 8 }}>
                                {selectedClip.dialogue.map((line, i) => (
                                    <div key={i} style={{
                                        display: 'flex', gap: 12, padding: '10px 14px', borderRadius: 10,
                                        background: activeLine === i ? c.skillLight : '#FAFAFA',
                                        border: activeLine === i ? `2px solid ${c.skill}40` : '2px solid transparent',
                                        transition: 'all 0.3s',
                                    }}>
                                        <span style={{
                                            color: c.skill, fontWeight: 700, fontSize: '0.8rem', minWidth: 90, flexShrink: 0,
                                        }}>
                                            {line.speaker}:
                                        </span>
                                        <span style={{ color: activeLine === i ? c.text : c.muted, fontSize: '0.9rem', lineHeight: 1.5 }}>
                                            {line.text}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── QUIZ PHASE ── */}
                {phase === 'quiz' && selectedClip && (
                    <div style={{ display: 'grid', gap: 16 }}>
                        <div style={{ ...cardStyle, borderLeft: `4px solid ${c.skill}` }}>
                            <h2 style={{ color: c.text, fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>
                                📝 {selectedClip.title} — Quiz
                            </h2>
                            <p style={{ color: c.muted, fontSize: '0.8rem' }}>
                                Answer all questions based on the dialogue you heard
                            </p>
                        </div>

                        {selectedClip.questions.map((q, qi) => (
                            <div key={qi} style={{ ...cardStyle, animation: `fadeIn 0.4s ease ${qi * 0.08}s both` }}>
                                <p style={{ color: c.text, fontWeight: 600, fontSize: '0.95rem', marginBottom: 12 }}>
                                    {qi + 1}. {q.q}
                                </p>
                                <div style={{ display: 'grid', gap: 8 }}>
                                    {q.options.map((opt, oi) => {
                                        const selected = answers[qi] === oi;
                                        return (
                                            <button key={oi} onClick={() => selectAnswer(qi, oi)} style={{
                                                padding: '10px 16px', borderRadius: 10,
                                                border: `2px solid ${selected ? c.skill : '#E5E7EB'}`,
                                                background: selected ? c.skillLight : '#FAFAFA',
                                                color: selected ? '#5B21B6' : c.textMedium, textAlign: 'left',
                                                cursor: 'pointer', fontWeight: selected ? 700 : 400,
                                                fontSize: '0.88rem', fontFamily: "'DM Sans', sans-serif",
                                                transition: 'all 0.2s',
                                            }}>
                                                {String.fromCharCode(65 + oi)}. {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        <button onClick={submitQuiz} disabled={answers.includes(-1)}
                            style={{
                                ...btn(answers.includes(-1) ? '#E5E7EB' : c.green),
                                padding: '14px 24px', fontSize: '1rem',
                                opacity: answers.includes(-1) ? 0.5 : 1,
                                color: answers.includes(-1) ? c.muted : '#fff',
                                boxShadow: answers.includes(-1) ? 'none' : `0 2px 8px ${c.green}40`,
                            }}>
                            ✓ Submit Answers ({answers.filter(a => a !== -1).length}/{selectedClip.questions.length})
                        </button>
                    </div>
                )}

                {/* ── RESULTS PHASE ── */}
                {phase === 'results' && results && (
                    <div style={{ display: 'grid', gap: 16 }}>
                        {/* Score Card */}
                        <div style={{ ...cardStyle, textAlign: 'center', padding: 0, overflow: 'hidden' }}>
                            <div style={{ padding: '32px 20px 20px' }}>
                                <div style={{ fontSize: '3rem', fontWeight: 900, color: results.score >= 70 ? c.green : results.score >= 50 ? c.amber : c.red }}>
                                    {results.score}%
                                </div>
                                <p style={{ color: c.muted, fontSize: '0.9rem', marginTop: 4 }}>
                                    {results.correct}/{results.total} correct
                                </p>
                            </div>
                            <div style={{
                                padding: '12px 20px',
                                background: results.score >= 70 ? c.green : results.score >= 50 ? c.amber : c.red,
                                color: '#fff', fontWeight: 700, fontSize: '0.85rem',
                            }}>
                                {results.score >= 80 ? '⭐ Excellent!' : results.score >= 60 ? '👍 Good job!' : results.score >= 40 ? '📚 Keep practicing!' : '💪 Don\'t give up!'}
                            </div>
                        </div>

                        {/* Detailed Results */}
                        {results.results?.map((r, i) => (
                            <div key={i} style={{
                                ...cardStyle, borderLeft: `4px solid ${r.is_correct ? c.green : c.red}`,
                            }}>
                                <p style={{ color: c.text, fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
                                    {r.is_correct ? '✅' : '❌'} {r.question}
                                </p>
                                {!r.is_correct && (
                                    <div style={{ fontSize: '0.85rem', display: 'grid', gap: 4 }}>
                                        <div style={{ color: c.red, fontWeight: 600 }}>
                                            Your answer: {r.options[r.user_answer] || 'Not answered'}
                                        </div>
                                        <div style={{ color: c.green, fontWeight: 600 }}>
                                            Correct answer: {r.options[r.correct_answer]}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        <div style={{ display: 'flex', gap: 10 }}>
                            <button onClick={() => { setPhase('select'); setSelectedClip(null); }}
                                style={{ ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40` }}>
                                ← Try Another Clip
                            </button>
                            <button onClick={() => selectClip(selectedClip)}
                                style={{ ...btn('#fff', c.text), boxShadow: c.cardShadow }}>
                                🔄 Retry This Clip
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
                @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
            `}</style>
        </div>
    );
}