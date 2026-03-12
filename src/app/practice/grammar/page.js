'use client';

import { useState, useEffect } from 'react';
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
    skill: '#F59E0B',
    skillLight: '#FFFBEB',
    green: '#22C55E',
    greenLight: '#F0FDF4',
    red: '#EF4444',
    redLight: '#FEF2F2',
    amber: '#F59E0B',
    blue: '#3B82F6',
    blueLight: '#EFF6FF',
    purple: '#8B5CF6',
    purpleLight: '#F5F3FF',
    white: '#FFFFFF',
};

const LEVELS = ['beginner', 'intermediate', 'advanced'];
const LEVEL_LABELS = { beginner: '🟢 Beginner', intermediate: '🟡 Intermediate', advanced: '🔴 Advanced' };
const LEVEL_BADGE = {
    beginner:     { bg: '#DCFCE7', color: '#16A34A' },
    intermediate: { bg: '#E0E7FF', color: '#4F46E5' },
    advanced:     { bg: '#FEE2E2', color: '#DC2626' },
};

const TOPIC_LABELS = {
    articles: '📌 Articles', prepositions: '📍 Prepositions', tenses: '⏰ Tenses',
    subject_verb: '🔗 Subject-Verb', conditionals: '🔀 Conditionals', passive_voice: '🔄 Passive Voice',
    reported_speech: '💬 Reported Speech', relative_clauses: '🔗 Relative Clauses', modals: '💪 Modals',
    conjunctions: '🧩 Conjunctions', sentence_structure: '🏗️ Sentence Structure', error_correction: '🔧 Error Correction',
};

export default function GrammarPracticePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlLevel = searchParams.get('level');
    const [level] = useState(urlLevel || 'beginner');
    const [exercises, setExercises] = useState([]);
    const [topics, setTopics] = useState([]);
    const [selectedTopic, setSelectedTopic] = useState(null);
    const [loading, setLoading] = useState(false);

    const [selectedExercise, setSelectedExercise] = useState(null);
    // NEW: 4-phase flow → select | learn | practice | results
    const [phase, setPhase] = useState('select');
    const [answers, setAnswers] = useState([]);
    const [results, setResults] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const [currentQ, setCurrentQ] = useState(0);

    // NEW: Learn phase state
    const [learnSections, setLearnSections] = useState({
        rules: true,
        examples: true,
        mistakes: false,
        tips: false,
    });

    // NEW: Instant feedback mode
    const [showFeedback, setShowFeedback] = useState(false);
    const [feedbackData, setFeedbackData] = useState(null);
    const [instantMode, setInstantMode] = useState(true); // Show answer immediately after selection

    useEffect(() => {
        if (!urlLevel) { router.replace('/practice'); return; }
    }, []);

    useEffect(() => { if (urlLevel) loadExercises(); }, [level, selectedTopic]);

    const loadExercises = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.grammar.getExercises(level, selectedTopic);
            setExercises(data.exercises || []);
            setTopics(data.topics || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    // NEW: Start Learn phase first
    const startLearning = (ex) => {
        setSelectedExercise(ex);
        setPhase('learn');
        setLearnSections({ rules: true, examples: true, mistakes: false, tips: false });
    };

    // Move from Learn to Practice
    const startPractice = () => {
        setPhase('practice');
        setCurrentQ(0);
        setAnswers(new Array(selectedExercise.questions.length).fill(-1));
        setStartTime(Date.now());
        setShowFeedback(false);
        setFeedbackData(null);
    };

    // NEW: Instant feedback on answer selection
    const selectAnswer = (qIdx, optIdx) => {
        if (showFeedback) return; // Don't allow change during feedback

        const newAnswers = [...answers];
        newAnswers[qIdx] = optIdx;
        setAnswers(newAnswers);

        if (instantMode) {
            const q = selectedExercise.questions[qIdx];
            const isCorrect = optIdx === q.answer;
            setFeedbackData({
                isCorrect,
                correctAnswer: q.answer,
                explanation: q.explanation || '',
                selectedAnswer: optIdx,
            });
            setShowFeedback(true);
        }
    };

    // NEW: Move to next question after viewing feedback
    const nextAfterFeedback = () => {
        setShowFeedback(false);
        setFeedbackData(null);
        if (currentQ < selectedExercise.questions.length - 1) {
            setCurrentQ(currentQ + 1);
        }
    };

    const submitAnswers = async () => {
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        try {
            const data = await practiceApi.grammar.submitAnswers(selectedExercise.id, answers, timeSpent);
            if (data.success) { setResults(data); setPhase('results'); }
        } catch (err) { console.error(err); }
    };

    const resetPractice = () => {
        setSelectedExercise(null);
        setPhase('select');
        setAnswers([]);
        setResults(null);
        setCurrentQ(0);
        setShowFeedback(false);
        setFeedbackData(null);
        loadExercises();
    };

    // Go back to learn phase from practice
    const backToLearn = () => {
        setPhase('learn');
        setShowFeedback(false);
        setFeedbackData(null);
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

    // ── Toggle learn section ──
    const toggleSection = (section) => {
        setLearnSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    return (
        <div style={{
            minHeight: '100vh', fontFamily: "'DM Sans', sans-serif", padding: 24,
            background: c.bgGradient,
        }}>
            <div style={{ maxWidth: 800, margin: '0 auto' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
                    <button onClick={() => phase === 'select' ? router.push('/practice') : resetPractice()}
                        style={{
                            padding: '8px 14px', borderRadius: 10, border: '2px solid rgba(255,255,255,0.3)',
                            background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                            color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                            fontFamily: "'DM Sans', sans-serif",
                        }}>← Back</button>
                    <h1 style={{
                        fontSize: '1.8rem', fontWeight: 900, color: '#fff',
                        textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}>
                        📝 Grammar Practice
                    </h1>
                </div>

                {/* Level Badge + Phase Indicator */}
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20,
                    flexWrap: 'wrap',
                }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 10,
                        padding: '8px 16px', borderRadius: 10,
                        background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                    }}>
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Your Level:</span>
                        <span style={{
                            background: lb.bg, color: lb.color,
                            padding: '4px 12px', borderRadius: 6, fontSize: '0.78rem', fontWeight: 700,
                        }}>{level.charAt(0).toUpperCase() + level.slice(1)}</span>
                    </div>

                    {/* NEW: Phase Progress Indicator */}
                    {phase !== 'select' && (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: '8px 16px', borderRadius: 10,
                            background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                        }}>
                            {['learn', 'practice', 'results'].map((p, i) => (
                                <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <div style={{
                                        width: 24, height: 24, borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '0.65rem', fontWeight: 800,
                                        background: phase === p ? '#fff' : 'rgba(255,255,255,0.3)',
                                        color: phase === p ? c.accent : 'rgba(255,255,255,0.7)',
                                        transition: 'all 0.3s',
                                    }}>
                                        {phase === p ? ['📘', '💡', '✅'][i] : i + 1}
                                    </div>
                                    <span style={{
                                        fontSize: '0.7rem', fontWeight: 600,
                                        color: phase === p ? '#fff' : 'rgba(255,255,255,0.5)',
                                    }}>{p === 'learn' ? 'Learn' : p === 'practice' ? 'Practice' : 'Review'}</span>
                                    {i < 2 && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.7rem' }}>→</span>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ═══════════════════════════════════════════
                    📋 SELECT PHASE - Choose Exercise
                ═══════════════════════════════════════════ */}
                {phase === 'select' && (
                    <>
                        {/* Topic Filter Pills */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                            <button onClick={() => setSelectedTopic(null)} style={{
                                ...btn(selectedTopic === null ? '#fff' : 'rgba(255,255,255,0.2)',
                                    selectedTopic === null ? c.accent : '#fff'),
                                padding: '6px 14px', fontSize: '0.78rem', borderRadius: 20,
                            }}>All Topics</button>
                            {topics.map(t => (
                                <button key={t} onClick={() => setSelectedTopic(t)} style={{
                                    ...btn(selectedTopic === t ? '#fff' : 'rgba(255,255,255,0.2)',
                                        selectedTopic === t ? c.accent : '#fff'),
                                    padding: '6px 14px', fontSize: '0.78rem', borderRadius: 20,
                                }}>{TOPIC_LABELS[t] || t}</button>
                            ))}
                        </div>

                        {loading ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40 }}>
                                <div style={{ fontSize: '2rem', animation: 'pulse 1.5s infinite' }}>📝</div>
                                <p style={{ color: c.muted, fontWeight: 600, marginTop: 10 }}>Loading exercises...</p>
                            </div>
                        ) : exercises.length === 0 ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40 }}>
                                <p style={{ color: c.muted }}>No exercises found for this level/topic.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: 12 }}>
                                {exercises.map((ex, i) => (
                                    <div key={ex.id}
                                        onClick={() => startLearning(ex)}
                                        style={{
                                            ...cardStyle, cursor: 'pointer',
                                            animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
                                            transition: 'all 0.2s',
                                        }}
                                        onMouseEnter={e => {
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = c.cardHoverShadow;
                                        }}
                                        onMouseLeave={e => {
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = c.cardShadow;
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                    <span style={{
                                                        background: `${c.skill}20`, color: c.skill,
                                                        padding: '3px 10px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700,
                                                    }}>{TOPIC_LABELS[ex.topic] || ex.topic}</span>
                                                    <span style={{ color: c.muted, fontSize: '0.72rem' }}>
                                                        {ex.questions?.length || 0} questions
                                                    </span>
                                                </div>
                                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>{ex.title}</h3>
                                                <p style={{ color: c.muted, fontSize: '0.8rem', marginTop: 4, lineHeight: 1.4 }}>
                                                    {ex.explanation?.substring(0, 100)}...
                                                </p>
                                            </div>
                                            {/* NEW: "Learn & Practice" button instead of just "Start" */}
                                            <span style={{
                                                background: c.skill, color: '#fff',
                                                padding: '8px 16px', borderRadius: 10, fontWeight: 700, fontSize: '0.8rem',
                                                whiteSpace: 'nowrap',
                                            }}>📘 Learn & Practice →</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* ═══════════════════════════════════════════
                    📘 LEARN PHASE - Study Before Practice
                ═══════════════════════════════════════════ */}
                {phase === 'learn' && selectedExercise && (
                    <div>
                        {/* Exercise Title */}
                        <div style={{
                            ...cardStyle, marginBottom: 16, padding: '18px 22px',
                            borderLeft: `5px solid ${c.skill}`,
                            background: c.skillLight,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                <span style={{ fontSize: '1.3rem' }}>📘</span>
                                <span style={{
                                    background: `${c.skill}20`, color: c.skill,
                                    padding: '3px 10px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700,
                                }}>{TOPIC_LABELS[selectedExercise.topic] || selectedExercise.topic}</span>
                            </div>
                            <h2 style={{ color: c.text, fontSize: '1.2rem', fontWeight: 800 }}>
                                Learn First: {selectedExercise.title}
                            </h2>
                            <p style={{ color: c.textMedium, fontSize: '0.82rem', marginTop: 4 }}>
                                Study the rules and examples below before practicing
                            </p>
                        </div>

                        {/* ── Section 1: Rules & Explanation ── */}
                        <div style={{ ...cardStyle, marginBottom: 12 }}>
                            <button onClick={() => toggleSection('rules')} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                                padding: 0, fontFamily: "'DM Sans', sans-serif",
                            }}>
                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>
                                    📖 Rule & Explanation
                                </h3>
                                <span style={{ color: c.muted, fontSize: '1.2rem' }}>
                                    {learnSections.rules ? '▼' : '▶'}
                                </span>
                            </button>
                            {learnSections.rules && (
                                <div style={{ marginTop: 12 }}>
                                    <p style={{
                                        color: c.textMedium, fontSize: '0.9rem', lineHeight: 1.7,
                                        padding: '12px 16px', background: '#F8FAFC', borderRadius: 10,
                                    }}>
                                        {selectedExercise.explanation}
                                    </p>

                                    {/* NEW: Detailed Rules (if available from backend) */}
                                    {selectedExercise.detailed_rules && (
                                        <div style={{
                                            marginTop: 12, padding: '14px 16px',
                                            background: c.blueLight, borderRadius: 10,
                                            borderLeft: `4px solid ${c.blue}`,
                                        }}>
                                            <p style={{ color: c.text, fontSize: '0.85rem', fontWeight: 600, marginBottom: 6 }}>
                                                📌 Detailed Rules:
                                            </p>
                                            <div style={{ color: c.textMedium, fontSize: '0.84rem', lineHeight: 1.8 }}
                                                dangerouslySetInnerHTML={{
                                                    __html: selectedExercise.detailed_rules?.replace(/\n/g, '<br/>') || ''
                                                }}
                                            />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* ── Section 2: Examples (Correct vs Incorrect) ── */}
                        <div style={{ ...cardStyle, marginBottom: 12 }}>
                            <button onClick={() => toggleSection('examples')} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                                padding: 0, fontFamily: "'DM Sans', sans-serif",
                            }}>
                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>
                                    ✅ Examples ({selectedExercise.examples?.length || 0} samples)
                                </h3>
                                <span style={{ color: c.muted, fontSize: '1.2rem' }}>
                                    {learnSections.examples ? '▼' : '▶'}
                                </span>
                            </button>
                            {learnSections.examples && selectedExercise.examples?.length > 0 && (
                                <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                                    {selectedExercise.examples.map((ex, i) => (
                                        <div key={i} style={{
                                            padding: '14px 16px', borderRadius: 10,
                                            background: '#FAFAFA', border: '1px solid #F0F0F0',
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <span style={{
                                                    background: c.greenLight, color: c.green,
                                                    padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700,
                                                }}>Example {i + 1}</span>
                                            </div>
                                            <div style={{ display: 'grid', gap: 6 }}>
                                                <div style={{
                                                    display: 'flex', alignItems: 'flex-start', gap: 8,
                                                    padding: '8px 12px', borderRadius: 8,
                                                    background: c.greenLight,
                                                }}>
                                                    <span style={{ color: c.green, fontWeight: 800, fontSize: '0.9rem', flexShrink: 0 }}>✅</span>
                                                    <span style={{ color: '#166534', fontSize: '0.88rem', fontWeight: 600 }}>{ex.correct}</span>
                                                </div>
                                                <div style={{
                                                    display: 'flex', alignItems: 'flex-start', gap: 8,
                                                    padding: '8px 12px', borderRadius: 8,
                                                    background: c.redLight,
                                                }}>
                                                    <span style={{ color: c.red, fontWeight: 800, fontSize: '0.9rem', flexShrink: 0 }}>❌</span>
                                                    <span style={{ color: '#991B1B', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'line-through' }}>{ex.incorrect}</span>
                                                </div>
                                                {ex.rule && (
                                                    <div style={{
                                                        display: 'flex', alignItems: 'flex-start', gap: 8,
                                                        padding: '8px 12px', borderRadius: 8,
                                                        background: c.blueLight,
                                                    }}>
                                                        <span style={{ color: c.blue, fontWeight: 800, fontSize: '0.9rem', flexShrink: 0 }}>💡</span>
                                                        <span style={{ color: '#1E40AF', fontSize: '0.82rem', fontWeight: 500, fontStyle: 'italic' }}>{ex.rule}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* ── Section 3: Common Mistakes ── */}
                        {selectedExercise.common_mistakes?.length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 12 }}>
                                <button onClick={() => toggleSection('mistakes')} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                                    padding: 0, fontFamily: "'DM Sans', sans-serif",
                                }}>
                                    <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>
                                        ⚠️ Common Mistakes ({selectedExercise.common_mistakes.length})
                                    </h3>
                                    <span style={{ color: c.muted, fontSize: '1.2rem' }}>
                                        {learnSections.mistakes ? '▼' : '▶'}
                                    </span>
                                </button>
                                {learnSections.mistakes && (
                                    <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                                        {selectedExercise.common_mistakes.map((m, i) => (
                                            <div key={i} style={{
                                                padding: '12px 16px', borderRadius: 10,
                                                background: '#FFF7ED', border: '1px solid #FED7AA',
                                            }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                                    <span style={{ color: c.red, fontSize: '0.85rem', fontWeight: 700 }}>
                                                        ❌ {m.mistake}
                                                    </span>
                                                    <span style={{ color: c.muted, fontSize: '0.8rem' }}>→</span>
                                                    <span style={{ color: c.green, fontSize: '0.85rem', fontWeight: 700 }}>
                                                        ✅ {m.correction}
                                                    </span>
                                                </div>
                                                {m.why && (
                                                    <p style={{ color: '#92400E', fontSize: '0.78rem', fontStyle: 'italic' }}>
                                                        💡 {m.why}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Section 4: Memory Tips ── */}
                        {selectedExercise.memory_tips?.length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 12 }}>
                                <button onClick={() => toggleSection('tips')} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                                    padding: 0, fontFamily: "'DM Sans', sans-serif",
                                }}>
                                    <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>
                                        🧠 Memory Tips & Tricks
                                    </h3>
                                    <span style={{ color: c.muted, fontSize: '1.2rem' }}>
                                        {learnSections.tips ? '▼' : '▶'}
                                    </span>
                                </button>
                                {learnSections.tips && (
                                    <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
                                        {selectedExercise.memory_tips.map((tip, i) => (
                                            <div key={i} style={{
                                                display: 'flex', alignItems: 'flex-start', gap: 10,
                                                padding: '12px 16px', borderRadius: 10,
                                                background: c.purpleLight, border: '1px solid #E9D5FF',
                                            }}>
                                                <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>🧠</span>
                                                <span style={{ color: '#581C87', fontSize: '0.85rem', fontWeight: 500, lineHeight: 1.5 }}>
                                                    {tip}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Quick Summary Box ── */}
                        <div style={{
                            ...cardStyle, marginBottom: 16,
                            background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
                            border: `2px solid ${c.skill}30`,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <span style={{ fontSize: '1.2rem' }}>📋</span>
                                <h3 style={{ color: '#92400E', fontSize: '0.95rem', fontWeight: 700 }}>Quick Summary</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                                <div style={{ padding: '8px 12px', background: '#fff', borderRadius: 8, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.3rem' }}>📖</div>
                                    <div style={{ color: c.text, fontSize: '0.75rem', fontWeight: 700 }}>
                                        {selectedExercise.examples?.length || 0} Examples
                                    </div>
                                </div>
                                <div style={{ padding: '8px 12px', background: '#fff', borderRadius: 8, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.3rem' }}>❓</div>
                                    <div style={{ color: c.text, fontSize: '0.75rem', fontWeight: 700 }}>
                                        {selectedExercise.questions?.length || 0} Questions
                                    </div>
                                </div>
                                <div style={{ padding: '8px 12px', background: '#fff', borderRadius: 8, textAlign: 'center' }}>
                                    <div style={{ fontSize: '1.3rem' }}>⚠️</div>
                                    <div style={{ color: c.text, fontSize: '0.75rem', fontWeight: 700 }}>
                                        {selectedExercise.common_mistakes?.length || 0} Pitfalls
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Start Practice Button ── */}
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button onClick={resetPractice} style={{
                                ...btn('rgba(255,255,255,0.2)', '#fff'),
                                border: '2px solid rgba(255,255,255,0.3)',
                            }}>← Choose Different</button>
                            <button onClick={startPractice} style={{
                                ...btn(c.green), flex: 1,
                                boxShadow: `0 4px 16px ${c.green}40`,
                                fontSize: '1rem', padding: '14px 24px',
                            }}>
                                ✅ I've Learned This — Start Practice →
                            </button>
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════
                    💡 PRACTICE PHASE - Answer Questions
                ═══════════════════════════════════════════ */}
                {phase === 'practice' && selectedExercise && (
                    <div>
                        <div style={{ ...cardStyle, marginBottom: 16, padding: '16px 20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h2 style={{ color: c.text, fontSize: '1.1rem', fontWeight: 700 }}>{selectedExercise.title}</h2>
                                {/* Quick reference button */}
                                <button onClick={backToLearn} style={{
                                    ...btn(`${c.skill}15`, c.skill),
                                    padding: '6px 12px', fontSize: '0.75rem', borderRadius: 8,
                                }}>📘 Review Rules</button>
                            </div>
                        </div>

                        {/* Instant Feedback Toggle */}
                        <div style={{
                            ...cardStyle, marginBottom: 12, padding: '10px 16px',
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        }}>
                            <span style={{ color: c.muted, fontSize: '0.8rem', fontWeight: 600 }}>
                                💡 Show answer immediately after selection
                            </span>
                            <button onClick={() => setInstantMode(!instantMode)} style={{
                                width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer',
                                background: instantMode ? c.green : '#D1D5DB',
                                position: 'relative', transition: 'all 0.2s',
                            }}>
                                <div style={{
                                    width: 18, height: 18, borderRadius: '50%', background: '#fff',
                                    position: 'absolute', top: 3,
                                    left: instantMode ? 23 : 3,
                                    transition: 'left 0.2s',
                                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                                }} />
                            </button>
                        </div>

                        {/* Progress */}
                        <div style={{
                            ...cardStyle, padding: '10px 16px', marginBottom: 16,
                            display: 'flex', alignItems: 'center', gap: 10,
                        }}>
                            <span style={{ color: c.muted, fontSize: '0.8rem', fontWeight: 600 }}>
                                Question {currentQ + 1} of {selectedExercise.questions.length}
                            </span>
                            <div style={{ flex: 1, height: 8, borderRadius: 4, background: '#F3F4F6' }}>
                                <div style={{
                                    width: `${((currentQ + 1) / selectedExercise.questions.length) * 100}%`,
                                    height: '100%', borderRadius: 4, background: c.skill, transition: 'width 0.3s',
                                }} />
                            </div>
                            <span style={{ color: c.muted, fontSize: '0.75rem' }}>
                                {answers.filter(a => a !== -1).length}/{selectedExercise.questions.length} answered
                            </span>
                        </div>

                        {/* Current Question */}
                        {(() => {
                            const q = selectedExercise.questions[currentQ];
                            return (
                                <div style={{ ...cardStyle, marginBottom: 16 }}>
                                    <p style={{ color: c.text, fontSize: '0.95rem', fontWeight: 600, marginBottom: 14, lineHeight: 1.5 }}>
                                        {q.q}
                                    </p>
                                    <div style={{ display: 'grid', gap: 8 }}>
                                        {q.options.map((opt, oi) => {
                                            const selected = answers[currentQ] === oi;
                                            const isCorrect = showFeedback && oi === feedbackData?.correctAnswer;
                                            const isWrong = showFeedback && selected && !feedbackData?.isCorrect;

                                            let borderColor = selected ? c.skill : '#E5E7EB';
                                            let bg = selected ? c.skillLight : '#FAFAFA';
                                            let textColor = selected ? '#92400E' : c.text;

                                            if (showFeedback) {
                                                if (isCorrect) {
                                                    borderColor = c.green;
                                                    bg = c.greenLight;
                                                    textColor = '#166534';
                                                } else if (isWrong) {
                                                    borderColor = c.red;
                                                    bg = c.redLight;
                                                    textColor = '#991B1B';
                                                } else {
                                                    borderColor = '#E5E7EB';
                                                    bg = '#FAFAFA';
                                                    textColor = c.textLight;
                                                }
                                            }

                                            return (
                                                <button key={oi}
                                                    onClick={() => !showFeedback && selectAnswer(currentQ, oi)}
                                                    style={{
                                                        padding: '12px 16px', borderRadius: 10,
                                                        border: `2px solid ${borderColor}`,
                                                        background: bg, color: textColor, textAlign: 'left',
                                                        cursor: showFeedback ? 'default' : 'pointer',
                                                        fontWeight: selected || isCorrect ? 700 : 400,
                                                        fontSize: '0.88rem', fontFamily: "'DM Sans', sans-serif",
                                                        transition: 'all 0.2s',
                                                        display: 'flex', alignItems: 'center', gap: 8,
                                                    }}>
                                                    {showFeedback && isCorrect && <span>✅</span>}
                                                    {showFeedback && isWrong && <span>❌</span>}
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* NEW: Instant Feedback Box */}
                                    {showFeedback && feedbackData && (
                                        <div style={{
                                            marginTop: 14, padding: '14px 16px', borderRadius: 10,
                                            background: feedbackData.isCorrect ? c.greenLight : c.redLight,
                                            border: `2px solid ${feedbackData.isCorrect ? c.green : c.red}20`,
                                            animation: 'fadeIn 0.3s ease',
                                        }}>
                                            <div style={{
                                                display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6,
                                            }}>
                                                <span style={{ fontSize: '1.3rem' }}>
                                                    {feedbackData.isCorrect ? '🎉' : '💡'}
                                                </span>
                                                <span style={{
                                                    color: feedbackData.isCorrect ? '#166534' : '#991B1B',
                                                    fontSize: '0.95rem', fontWeight: 700,
                                                }}>
                                                    {feedbackData.isCorrect ? 'Correct! Well done!' : 'Not quite right'}
                                                </span>
                                            </div>
                                            {feedbackData.explanation && (
                                                <p style={{
                                                    color: feedbackData.isCorrect ? '#166534' : '#991B1B',
                                                    fontSize: '0.84rem', lineHeight: 1.5,
                                                    padding: '8px 12px', borderRadius: 8,
                                                    background: feedbackData.isCorrect ? '#BBF7D0' : '#FECACA',
                                                }}>
                                                    📖 <strong>Explanation:</strong> {feedbackData.explanation}
                                                </p>
                                            )}
                                            {!feedbackData.isCorrect && (
                                                <p style={{
                                                    color: '#166534', fontSize: '0.82rem', fontWeight: 600,
                                                    marginTop: 6,
                                                }}>
                                                    ✅ Correct answer: {q.options[feedbackData.correctAnswer]}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Navigation */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                            <button onClick={() => { setShowFeedback(false); setFeedbackData(null); setCurrentQ(Math.max(0, currentQ - 1)); }}
                                disabled={currentQ === 0}
                                style={{
                                    ...btn('#fff', c.text), boxShadow: c.cardShadow,
                                    opacity: currentQ === 0 ? 0.4 : 1,
                                }}>← Previous</button>

                            {showFeedback ? (
                                /* After feedback, show Next or Submit */
                                currentQ < selectedExercise.questions.length - 1 ? (
                                    <button onClick={nextAfterFeedback}
                                        style={{ ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40` }}>
                                        Next Question →
                                    </button>
                                ) : (
                                    <button onClick={submitAnswers}
                                        style={{ ...btn(c.green), boxShadow: `0 2px 8px ${c.green}40` }}>
                                        ✓ See Final Results
                                    </button>
                                )
                            ) : (
                                /* Before feedback */
                                currentQ < selectedExercise.questions.length - 1 ? (
                                    <button onClick={() => setCurrentQ(currentQ + 1)} disabled={answers[currentQ] === -1}
                                        style={{ ...btn(c.skill), opacity: answers[currentQ] === -1 ? 0.5 : 1, boxShadow: `0 2px 8px ${c.skill}40` }}>Next →</button>
                                ) : (
                                    <button onClick={submitAnswers} disabled={answers.includes(-1)}
                                        style={{ ...btn(c.green), opacity: answers.includes(-1) ? 0.5 : 1, boxShadow: `0 2px 8px ${c.green}40` }}>✓ Submit Answers</button>
                                )
                            )}
                        </div>
                    </div>
                )}

                {/* ═══════════════════════════════════════════
                    ✅ RESULTS PHASE - Review & Understand
                ═══════════════════════════════════════════ */}
                {phase === 'results' && results && (
                    <div>
                        {/* Score Card */}
                        <div style={{
                            ...cardStyle, textAlign: 'center', marginBottom: 20, overflow: 'hidden', padding: 0,
                        }}>
                            <div style={{ padding: '30px 20px 20px' }}>
                                <div style={{ fontSize: '3rem', marginBottom: 8 }}>
                                    {results.score >= 80 ? '🏆' : results.score >= 60 ? '📚' : '💪'}
                                </div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: results.score >= 70 ? c.green : results.score >= 50 ? c.amber : c.red }}>
                                    {results.score}%
                                </div>
                                <p style={{ color: c.muted, fontSize: '0.85rem' }}>{results.correct}/{results.total} correct</p>
                            </div>
                            <div style={{
                                padding: '12px 20px',
                                background: results.score >= 80 ? c.green : results.score >= 60 ? c.amber : c.red,
                                color: '#fff', fontWeight: 700, fontSize: '0.85rem',
                            }}>
                                {results.score >= 90 ? '🌟 Excellent! You\'ve mastered this!' :
                                 results.score >= 80 ? '⭐ Very Good! Almost perfect!' :
                                 results.score >= 70 ? '✅ Good Job! Keep it up!' :
                                 results.score >= 50 ? '💪 Needs More Practice' :
                                 '🔥 Review the rules and try again'}
                            </div>
                        </div>

                        {/* NEW: Learning Suggestion based on score */}
                        {results.score < 70 && (
                            <div style={{
                                ...cardStyle, marginBottom: 16,
                                background: c.skillLight, borderLeft: `4px solid ${c.skill}`,
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                    <span style={{ fontSize: '1.2rem' }}>📘</span>
                                    <h3 style={{ color: '#92400E', fontSize: '0.95rem', fontWeight: 700 }}>Suggestion</h3>
                                </div>
                                <p style={{ color: '#78350F', fontSize: '0.85rem', lineHeight: 1.6 }}>
                                    You scored below 70%. We recommend going back to the <strong>Learn First</strong> section
                                    to review the rules and examples, then try again. Focus especially on the questions you got wrong below.
                                </p>
                                <button onClick={backToLearn} style={{
                                    ...btn(c.skill), marginTop: 10,
                                    padding: '8px 16px', fontSize: '0.82rem',
                                }}>📘 Go Back to Learn First</button>
                            </div>
                        )}

                        {/* Detailed Results with Explanations */}
                        <h3 style={{ color: '#fff', fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>
                            📋 Detailed Review
                        </h3>
                        <div style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
                            {results.results.map((r, i) => (
                                <div key={i} style={{
                                    ...cardStyle,
                                    borderLeft: `4px solid ${r.is_correct ? c.green : c.red}`,
                                    background: r.is_correct ? '#FAFFFE' : '#FFFAFA',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: 8 }}>
                                        <span style={{
                                            background: r.is_correct ? c.greenLight : c.redLight,
                                            color: r.is_correct ? c.green : c.red,
                                            padding: '2px 8px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 800,
                                            flexShrink: 0,
                                        }}>
                                            Q{i + 1}
                                        </span>
                                        <p style={{ color: c.text, fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.4 }}>
                                            {r.question}
                                        </p>
                                    </div>

                                    {/* Answer display */}
                                    <div style={{ marginLeft: 32, marginBottom: 8 }}>
                                        {r.is_correct ? (
                                            <div style={{
                                                display: 'flex', alignItems: 'center', gap: 6,
                                                padding: '6px 12px', borderRadius: 8, background: c.greenLight,
                                            }}>
                                                <span style={{ color: c.green, fontWeight: 700, fontSize: '0.82rem' }}>
                                                    ✅ Your answer: {r.options[r.user_answer]}
                                                </span>
                                            </div>
                                        ) : (
                                            <div style={{ display: 'grid', gap: 4 }}>
                                                <div style={{
                                                    display: 'flex', alignItems: 'center', gap: 6,
                                                    padding: '6px 12px', borderRadius: 8, background: c.redLight,
                                                }}>
                                                    <span style={{ color: c.red, fontWeight: 700, fontSize: '0.82rem' }}>
                                                        ❌ Your answer: {r.options[r.user_answer] || 'Not answered'}
                                                    </span>
                                                </div>
                                                <div style={{
                                                    display: 'flex', alignItems: 'center', gap: 6,
                                                    padding: '6px 12px', borderRadius: 8, background: c.greenLight,
                                                }}>
                                                    <span style={{ color: c.green, fontWeight: 700, fontSize: '0.82rem' }}>
                                                        ✅ Correct: {r.options[r.correct_answer]}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Explanation - ALWAYS show */}
                                    {r.explanation && (
                                        <div style={{
                                            marginLeft: 32, padding: '10px 14px', borderRadius: 8,
                                            background: c.blueLight, border: '1px solid #BFDBFE',
                                        }}>
                                            <p style={{ color: '#1E40AF', fontSize: '0.8rem', lineHeight: 1.5 }}>
                                                💡 <strong>Why:</strong> {r.explanation}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            {results.score < 80 && (
                                <button onClick={backToLearn} style={{
                                    ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40`,
                                }}>📘 Review Rules & Retry</button>
                            )}
                            <button onClick={resetPractice} style={{
                                ...btn(c.accent), boxShadow: `0 2px 8px ${c.accent}40`,
                            }}>📝 More Exercises</button>
                            <button onClick={() => router.push('/practice')} style={{
                                ...btn('#fff', c.text), boxShadow: c.cardShadow,
                            }}>← Practice Hub</button>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
                @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
                @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
            `}</style>
        </div>
    );
}
