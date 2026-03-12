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
    skill: '#06B6D4',
    skillLight: '#F0F9FF',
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

const GENRE_LABELS = {
    article: '📰 Article', essay: '📝 Essay', story: '📖 Story', academic: '🎓 Academic',
    letter: '✉️ Letter', advertisement: '📢 Ad', report: '📊 Report', instruction: '📋 Instructions',
};

export default function ReadingPracticePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlLevel = searchParams.get('level');
    const [level] = useState(urlLevel || 'beginner');
    const [passages, setPassages] = useState([]);
    const [genres, setGenres] = useState([]);
    const [selectedGenre, setSelectedGenre] = useState(null);
    const [loading, setLoading] = useState(false);

    const [passage, setPassage] = useState(null);
    const [phase, setPhase] = useState('select');
    const [answers, setAnswers] = useState([]);
    const [results, setResults] = useState(null);
    const [readStartTime, setReadStartTime] = useState(null);
    const [readingTime, setReadingTime] = useState(0);
    const [quizStartTime, setQuizStartTime] = useState(null);
    const [currentQ, setCurrentQ] = useState(0);
    const [timer, setTimer] = useState(0);
    const timerRef = useRef(null);

    useEffect(() => {
        if (!urlLevel) { router.replace('/practice'); return; }
    }, []);

    useEffect(() => { if (urlLevel) loadPassages(); }, [level, selectedGenre]);

    useEffect(() => {
        if (phase === 'read') {
            timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [phase]);

    const loadPassages = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.reading.getPassages(level, selectedGenre);
            setPassages(data.passages || []);
            setGenres(data.genres || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const selectPassage = async (p) => {
        setLoading(true);
        try {
            const data = await practiceApi.reading.getPassageDetail(p.id);
            if (data.success) {
                setPassage(data.passage);
                setPhase('read');
                setReadStartTime(Date.now());
                setTimer(0);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const startQuiz = () => {
        setReadingTime(Math.round((Date.now() - readStartTime) / 1000));
        setPhase('quiz');
        setQuizStartTime(Date.now());
        setCurrentQ(0);
        setAnswers(new Array(passage.questions.length).fill(-1));
    };

    const selectAnswer = (qIdx, optIdx) => {
        const newA = [...answers];
        newA[qIdx] = optIdx;
        setAnswers(newA);
    };

    const submitAnswers = async () => {
        const quizTime = Math.round((Date.now() - quizStartTime) / 1000);
        const totalTime = readingTime + quizTime;
        try {
            const data = await practiceApi.reading.submitAnswers(passage.id, answers, readingTime, quizTime, totalTime);
            if (data.success) { setResults(data); setPhase('results'); }
        } catch (err) { console.error(err); }
    };

    const resetPractice = () => {
        setPassage(null); setPhase('select'); setAnswers([]); setResults(null); setTimer(0);
        loadPassages();
    };

    const formatTime = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${String(sec).padStart(2, '0')}`;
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
            <div style={{ maxWidth: 850, margin: '0 auto' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <button onClick={() => router.push('/practice')} style={{
                        padding: '8px 14px', borderRadius: 10, border: '2px solid rgba(255,255,255,0.3)',
                        background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                        color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                        fontFamily: "'DM Sans', sans-serif",
                    }}>← Back</button>
                    <h1 style={{
                        fontSize: '1.8rem', fontWeight: 900, color: '#fff',
                        textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}>📖 Reading Practice</h1>
                </div>

                {/* Level Badge */}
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

                {/* ── SELECT PHASE ── */}
                {phase === 'select' && (
                    <>
                        {genres.length > 0 && (
                            <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                                <button onClick={() => setSelectedGenre(null)} style={{
                                    padding: '6px 14px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600,
                                    border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                                    background: selectedGenre === null ? c.skill : '#fff',
                                    color: selectedGenre === null ? '#fff' : c.text,
                                    boxShadow: selectedGenre === null ? `0 2px 8px ${c.skill}40` : c.cardShadow,
                                }}>All Types</button>
                                {genres.map(g => (
                                    <button key={g} onClick={() => setSelectedGenre(g)} style={{
                                        padding: '6px 14px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600,
                                        border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                                        background: selectedGenre === g ? c.skill : '#fff',
                                        color: selectedGenre === g ? '#fff' : c.text,
                                        boxShadow: selectedGenre === g ? `0 2px 8px ${c.skill}40` : c.cardShadow,
                                    }}>{GENRE_LABELS[g] || g}</button>
                                ))}
                            </div>
                        )}

                        {loading ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>Loading passages...</div>
                        ) : passages.length === 0 ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>No passages available for this level yet.</div>
                        ) : (
                            <div style={{ display: 'grid', gap: 12 }}>
                                {passages.map((p, i) => (
                                    <div key={p.id} onClick={() => selectPassage(p)} style={{
                                        ...cardStyle, cursor: 'pointer', borderLeft: `4px solid ${c.skill}`,
                                        animation: `fadeIn 0.4s ease ${i * 0.08}s both`, transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = c.cardHoverShadow; }}
                                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = c.cardShadow; }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>{p.title}</h3>
                                                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                                                    <span style={{ background: c.skillLight, color: c.skill, padding: '2px 8px', borderRadius: 6, fontSize: '0.68rem', fontWeight: 700 }}>
                                                        {GENRE_LABELS[p.genre] || p.genre}
                                                    </span>
                                                    <span style={{ color: c.muted, fontSize: '0.75rem' }}>{p.word_count} words</span>
                                                    <span style={{ color: c.muted, fontSize: '0.75rem' }}>⏱ {p.suggested_time} min</span>
                                                    <span style={{ color: c.muted, fontSize: '0.75rem' }}>{p.question_count} questions</span>
                                                </div>
                                            </div>
                                            <span style={{
                                                background: c.skill, color: '#fff',
                                                padding: '6px 14px', borderRadius: 8, fontWeight: 700, fontSize: '0.8rem',
                                            }}>Read →</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* ── READ PHASE ── */}
                {phase === 'read' && passage && (
                    <div>
                        <div style={{ ...cardStyle, marginBottom: 16, padding: '16px 20px',
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ color: c.text, fontSize: '1.1rem', fontWeight: 700 }}>{passage.title}</h2>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <span style={{ background: c.skillLight, color: c.skill, padding: '4px 10px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 700 }}>
                                    ⏱ {formatTime(timer)}
                                </span>
                                <span style={{ color: c.muted, fontSize: '0.75rem' }}>{passage.word_count} words</span>
                            </div>
                        </div>

                        {/* Passage Text */}
                        <div style={{
                            ...cardStyle, padding: 28, marginBottom: 16,
                            maxHeight: '60vh', overflowY: 'auto',
                            lineHeight: 1.85, fontSize: '0.95rem', color: c.text,
                        }}>
                            {passage.passage.split('\n').map((para, i) => (
                                para.trim() ? <p key={i} style={{ marginBottom: 14 }}>{para}</p> : null
                            ))}
                        </div>

                        {/* Vocabulary */}
                        {passage.vocabulary_highlights?.length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 16, borderLeft: `4px solid ${c.amber}`, padding: 16 }}>
                                <h4 style={{ color: '#92400E', fontSize: '0.8rem', fontWeight: 700, marginBottom: 8 }}>📝 Key Vocabulary</h4>
                                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                                    {passage.vocabulary_highlights.map((v, i) => (
                                        <span key={i} style={{
                                            background: '#FFFBEB', border: '1px solid #FDE68A',
                                            padding: '4px 10px', borderRadius: 8, fontSize: '0.78rem',
                                        }}>
                                            <span style={{ color: c.skill, fontWeight: 700 }}>{v.word}</span>
                                            <span style={{ color: c.muted }}> — {v.meaning}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button onClick={startQuiz} style={{
                            ...btn(c.skill), width: '100%', padding: '14px', fontSize: '1rem',
                            boxShadow: `0 2px 8px ${c.skill}40`,
                        }}>
                            ✓ I've finished reading — Start Questions
                        </button>
                    </div>
                )}

                {/* ── QUIZ PHASE ── */}
                {phase === 'quiz' && passage && (
                    <div>
                        <div style={{ ...cardStyle, marginBottom: 16, padding: '14px 20px',
                            display: 'flex', alignItems: 'center', gap: 10 }}>
                            <h2 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>Comprehension Questions</h2>
                            <span style={{
                                background: '#F9FAFB', border: `1px solid ${c.cardBorder}`,
                                padding: '3px 10px', borderRadius: 6,
                                color: c.muted, fontSize: '0.75rem', fontWeight: 600,
                            }}>Read in {formatTime(readingTime)}</span>
                        </div>

                        {/* Progress */}
                        <div style={{ ...cardStyle, padding: '10px 16px', marginBottom: 16,
                            display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ color: c.muted, fontSize: '0.78rem', fontWeight: 600 }}>Q {currentQ + 1}/{passage.questions.length}</span>
                            <div style={{ flex: 1, height: 8, borderRadius: 4, background: '#F3F4F6' }}>
                                <div style={{ width: `${((currentQ + 1) / passage.questions.length) * 100}%`, height: '100%', borderRadius: 4, background: c.skill, transition: 'width 0.3s' }} />
                            </div>
                        </div>

                        {/* Current Question */}
                        {(() => {
                            const q = passage.questions[currentQ];
                            return (
                                <div style={{ ...cardStyle, marginBottom: 16 }}>
                                    <p style={{ color: c.text, fontSize: '0.95rem', fontWeight: 600, marginBottom: 14, lineHeight: 1.5 }}>{q.q}</p>
                                    <div style={{ display: 'grid', gap: 8 }}>
                                        {q.options.map((opt, oi) => {
                                            const selected = answers[currentQ] === oi;
                                            return (
                                                <button key={oi} onClick={() => selectAnswer(currentQ, oi)} style={{
                                                    padding: '12px 16px', borderRadius: 10,
                                                    border: `2px solid ${selected ? c.skill : '#E5E7EB'}`,
                                                    background: selected ? c.skillLight : '#FAFAFA',
                                                    color: selected ? '#0E7490' : c.text, textAlign: 'left',
                                                    cursor: 'pointer', fontWeight: selected ? 700 : 400,
                                                    fontSize: '0.88rem', fontFamily: "'DM Sans', sans-serif",
                                                    transition: 'all 0.2s',
                                                }}>{opt}</button>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Navigation */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                            <button onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}
                                style={{ ...btn('#fff', c.text), boxShadow: c.cardShadow, opacity: currentQ === 0 ? 0.4 : 1 }}>← Previous</button>
                            {currentQ < passage.questions.length - 1 ? (
                                <button onClick={() => setCurrentQ(currentQ + 1)} disabled={answers[currentQ] === -1}
                                    style={{ ...btn(c.skill), opacity: answers[currentQ] === -1 ? 0.5 : 1, boxShadow: `0 2px 8px ${c.skill}40` }}>Next →</button>
                            ) : (
                                <button onClick={submitAnswers} disabled={answers.includes(-1)}
                                    style={{ ...btn(c.green), opacity: answers.includes(-1) ? 0.5 : 1, boxShadow: `0 2px 8px ${c.green}40` }}>✓ Submit</button>
                            )}
                        </div>
                    </div>
                )}

                {/* ── RESULTS PHASE ── */}
                {phase === 'results' && results && (
                    <div>
                        <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 20, padding: 0, overflow: 'hidden' }}>
                            <div style={{ padding: '30px 20px 20px' }}>
                                <div style={{ fontSize: '3rem', marginBottom: 8 }}>{results.score >= 70 ? '🎉' : '📖'}</div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: results.score >= 70 ? c.green : c.red }}>{results.score}%</div>
                                <p style={{ color: c.muted, fontSize: '0.85rem' }}>{results.correct}/{results.total} correct</p>
                                <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 10 }}>
                                    <span style={{ color: c.muted, fontSize: '0.78rem' }}>📖 Read: {formatTime(readingTime)}</span>
                                    <span style={{ color: c.muted, fontSize: '0.78rem' }}>✍️ Quiz: {formatTime(results.reading_time ? 0 : Math.round((Date.now() - (quizStartTime || Date.now())) / 1000))}</span>
                                </div>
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
                        <div style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
                            {results.results.map((r, i) => (
                                <div key={i} style={{ ...cardStyle, borderLeft: `4px solid ${r.is_correct ? c.green : c.red}` }}>
                                    <p style={{ color: c.text, fontSize: '0.88rem', fontWeight: 600, marginBottom: 8 }}>Q{i + 1}: {r.question}</p>
                                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
                                        <span style={{ color: r.is_correct ? c.green : c.red, fontSize: '0.8rem', fontWeight: 700 }}>
                                            {r.is_correct ? '✓ Correct' : `✗ Your answer: ${r.options[r.user_answer] || 'None'}`}
                                        </span>
                                        {!r.is_correct && (
                                            <span style={{ color: c.green, fontSize: '0.8rem', fontWeight: 600 }}>→ {r.options[r.correct_answer]}</span>
                                        )}
                                    </div>
                                    {r.explanation && <p style={{ color: c.muted, fontSize: '0.78rem', fontStyle: 'italic' }}>{r.explanation}</p>}
                                </div>
                            ))}
                        </div>

                        <div style={{ display: 'flex', gap: 12 }}>
                            <button onClick={resetPractice} style={{ ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40` }}>📖 More Passages</button>
                            <button onClick={() => router.push('/practice')} style={{ ...btn('#fff', c.text), boxShadow: c.cardShadow }}>← Practice Hub</button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
                @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
            `}</style>
        </div>
    );
}