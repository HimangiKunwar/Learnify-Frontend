'use client';

import { useState, useEffect, useCallback } from 'react';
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
    skill: '#3B82F6',
    skillLight: '#EFF6FF',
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

export default function VocabularyPracticePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlLevel = searchParams.get('level');
    const [level, setLevel] = useState(urlLevel || 'beginner');
    const [words, setWords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [tab, setTab] = useState('cards');
    const [stats, setStats] = useState(null);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [showMeaning, setShowMeaning] = useState(false);
    const [filter, setFilter] = useState('all');

    const [quiz, setQuiz] = useState(null);
    const [quizAnswers, setQuizAnswers] = useState({});
    const [quizPhase, setQuizPhase] = useState('idle');
    const [quizResult, setQuizResult] = useState(null);

    useEffect(() => {
        if (!urlLevel) { router.replace('/practice'); return; }
    }, []);

    useEffect(() => { if (urlLevel) loadWords(); }, [level]);
    useEffect(() => { if (tab === 'stats') loadStats(); }, [tab]);

    const loadWords = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.vocabulary.getWords(level);
            setWords(data.words || []); setCurrentIndex(0); setShowMeaning(false);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const loadStats = async () => {
        try { const data = await practiceApi.vocabulary.getStats(); setStats(data); }
        catch (err) { console.error(err); }
    };

    const toggleLearned = async (wordId) => {
        try {
            const data = await practiceApi.vocabulary.toggleLearned(wordId);
            setWords(prev => prev.map(w => w.id === wordId ? { ...w, is_learned: data.is_learned } : w));
        } catch (err) { console.error(err); }
    };

    const toggleFavorite = async (wordId) => {
        try {
            const data = await practiceApi.vocabulary.toggleFavorite(wordId);
            setWords(prev => prev.map(w => w.id === wordId ? { ...w, is_favorite: data.is_favorite } : w));
        } catch (err) { console.error(err); }
    };

    const startQuiz = async () => {
        try {
            setQuizPhase('loading');
            const data = await practiceApi.vocabulary.getQuiz(level, 8);
            setQuiz(data.questions || []); setQuizAnswers({}); setQuizResult(null); setQuizPhase('active');
        } catch (err) { console.error(err); setQuizPhase('idle'); }
    };

    const selectAnswer = (qIndex, answer) => {
        if (quizPhase !== 'active') return;
        setQuizAnswers(prev => ({ ...prev, [qIndex]: answer }));
    };

    const submitQuiz = async () => {
        const answersArr = quiz.map((q, i) => {
            const userSelected = quizAnswers[i];
            return userSelected !== undefined ? q.options.indexOf(userSelected) : -1;
        });
        try {
            setQuizPhase('submitting');
            const data = await practiceApi.vocabulary.submitQuiz(level, quiz, answersArr, 0);
            setQuizResult(data); setQuizPhase('results');
        } catch (err) {
            let correct = 0;
            quiz.forEach((q, i) => {
                const userIdx = quizAnswers[i] !== undefined ? q.options.indexOf(quizAnswers[i]) : -1;
                if (userIdx === q.answer) correct++;
            });
            setQuizResult({ score: correct, total: quiz.length, percentage: Math.round((correct / quiz.length) * 100) });
            setQuizPhase('results');
        }
    };

    const filteredWords = words.filter(w => {
        if (filter === 'learned') return w.is_learned;
        if (filter === 'learning') return !w.is_learned;
        if (filter === 'favorites') return w.is_favorite;
        return true;
    });

    const currentWord = filteredWords[currentIndex];

    const goBack = () => {
        if (tab !== 'cards' || quizPhase !== 'idle') { setTab('cards'); setQuizPhase('idle'); }
        else { router.push('/practice'); }
    };

    const navigateCard = (dir) => {
        setShowMeaning(false);
        setCurrentIndex(prev => {
            const next = prev + dir;
            if (next < 0) return filteredWords.length - 1;
            if (next >= filteredWords.length) return 0;
            return next;
        });
    };

    const speakWord = (text) => {
        if (!text) return;
        const synth = window.speechSynthesis; synth.cancel();
        const u = new SpeechSynthesisUtterance(text); u.rate = 0.8; synth.speak(u);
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
                    }}>📚 Vocabulary Builder</h1>
                </div>

                {/* Level Badge */}
                <div style={{
                    display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 16,
                    padding: '8px 16px', borderRadius: 10,
                    background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                }}>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Your Level:</span>
                    <span style={{
                        background: lb.bg, color: lb.color,
                        padding: '4px 12px', borderRadius: 6, fontSize: '0.78rem', fontWeight: 700,
                    }}>{LEVEL_LABELS[level]}</span>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
                    {[
                        { key: 'cards', label: '🃏 Flashcards' },
                        { key: 'quiz', label: '🧠 Quiz' },
                        { key: 'stats', label: '📊 Progress' },
                    ].map(t => (
                        <button key={t.key} onClick={() => setTab(t.key)} style={{
                            padding: '8px 16px', borderRadius: 10, fontSize: '0.85rem', fontWeight: 600,
                            border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                            background: tab === t.key ? '#fff' : 'rgba(255,255,255,0.15)',
                            color: tab === t.key ? c.accent : 'rgba(255,255,255,0.85)',
                            boxShadow: tab === t.key ? c.cardShadow : 'none',
                        }}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* ─── FLASHCARDS TAB ─── */}
                {tab === 'cards' && (
                    <>
                        {/* Filter */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                            {[
                                { key: 'all', label: `All (${words.length})` },
                                { key: 'learning', label: `Learning (${words.filter(w => !w.is_learned).length})` },
                                { key: 'learned', label: `Learned (${words.filter(w => w.is_learned).length})` },
                                { key: 'favorites', label: `★ Favorites (${words.filter(w => w.is_favorite).length})` },
                            ].map(f => (
                                <button key={f.key} onClick={() => { setFilter(f.key); setCurrentIndex(0); setShowMeaning(false); }}
                                    style={{
                                        padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600,
                                        border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
                                        background: filter === f.key ? c.skill : '#fff',
                                        color: filter === f.key ? '#fff' : c.text,
                                        boxShadow: filter === f.key ? `0 2px 8px ${c.skill}40` : c.cardShadow,
                                    }}>
                                    {f.label}
                                </button>
                            ))}
                        </div>

                        {loading ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>Loading words...</div>
                        ) : filteredWords.length === 0 ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>No words in this category yet.</div>
                        ) : currentWord && (
                            <div style={{ animation: 'fadeIn 0.3s ease' }}>
                                {/* Progress */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem' }}>
                                    <span>{currentIndex + 1} / {filteredWords.length}</span>
                                    <span>{currentWord.pos}</span>
                                </div>

                                {/* Main Card */}
                                <div onClick={() => setShowMeaning(!showMeaning)}
                                    style={{
                                        ...cardStyle, cursor: 'pointer', padding: 32, textAlign: 'center',
                                        minHeight: 280, display: 'flex', flexDirection: 'column', justifyContent: 'center',
                                        borderLeft: `4px solid ${currentWord.is_learned ? c.green : c.skill}`,
                                        transition: 'all 0.3s ease',
                                    }}>
                                    <div style={{ marginBottom: 8 }}>
                                        <h2 style={{ color: c.text, fontSize: '2rem', fontWeight: 900 }}>
                                            {currentWord.word}
                                        </h2>
                                        {currentWord.pronunciation && (
                                            <p style={{ color: c.muted, fontSize: '0.9rem', marginTop: 4 }}>{currentWord.pronunciation}</p>
                                        )}
                                    </div>

                                    <button onClick={(e) => { e.stopPropagation(); speakWord(currentWord.word); }}
                                        style={{ ...btn(c.accent), padding: '6px 16px', fontSize: '0.8rem', margin: '8px auto', boxShadow: `0 2px 8px ${c.accent}40` }}>
                                        🔊 Listen
                                    </button>

                                    {showMeaning ? (
                                        <div style={{ marginTop: 20, animation: 'fadeIn 0.3s ease' }}>
                                            <p style={{ color: c.text, fontSize: '1.05rem', lineHeight: 1.6, marginBottom: 12 }}>
                                                {currentWord.meaning}
                                            </p>
                                            {currentWord.example && (
                                                <div style={{
                                                    background: '#F9FAFB', borderRadius: 10, padding: 14, marginTop: 8,
                                                    borderLeft: `3px solid ${c.accent}`,
                                                }}>
                                                    <p style={{ color: c.muted, fontSize: '0.85rem', fontStyle: 'italic', lineHeight: 1.6 }}>
                                                        "{currentWord.example}"
                                                    </p>
                                                </div>
                                            )}
                                            {(currentWord.synonyms?.length > 0 || currentWord.antonyms?.length > 0) && (
                                                <div style={{ display: 'flex', gap: 20, marginTop: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                                                    {currentWord.synonyms?.length > 0 && (
                                                        <div>
                                                            <span style={{ color: c.green, fontSize: '0.75rem', fontWeight: 600 }}>Synonyms: </span>
                                                            <span style={{ color: c.muted, fontSize: '0.8rem' }}>{currentWord.synonyms.join(', ')}</span>
                                                        </div>
                                                    )}
                                                    {currentWord.antonyms?.length > 0 && (
                                                        <div>
                                                            <span style={{ color: c.red, fontSize: '0.75rem', fontWeight: 600 }}>Antonyms: </span>
                                                            <span style={{ color: c.muted, fontSize: '0.8rem' }}>{currentWord.antonyms.join(', ')}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            {currentWord.usage && (
                                                <p style={{ color: '#92400E', fontSize: '0.8rem', marginTop: 10, background: '#FFFBEB', padding: '6px 12px', borderRadius: 8, display: 'inline-block' }}>
                                                    💡 {currentWord.usage}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <p style={{ color: c.textLight, fontSize: '0.85rem', marginTop: 16 }}>
                                            Tap card to reveal meaning
                                        </p>
                                    )}
                                </div>

                                {/* Navigation + Actions */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, gap: 10, flexWrap: 'wrap' }}>
                                    <button onClick={() => navigateCard(-1)}
                                        style={{ ...btn('#fff', c.text), padding: '10px 20px', boxShadow: c.cardShadow }}>
                                        ← Previous
                                    </button>

                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button onClick={() => toggleFavorite(currentWord.id)}
                                            style={{
                                                ...btn(currentWord.is_favorite ? c.amber : '#fff', currentWord.is_favorite ? '#fff' : c.text),
                                                padding: '10px 14px',
                                                boxShadow: currentWord.is_favorite ? `0 2px 8px ${c.amber}40` : c.cardShadow,
                                            }}>
                                            {currentWord.is_favorite ? '★' : '☆'}
                                        </button>
                                        <button onClick={() => toggleLearned(currentWord.id)}
                                            style={{
                                                ...btn(currentWord.is_learned ? c.green : '#fff', currentWord.is_learned ? '#fff' : c.text),
                                                padding: '10px 14px',
                                                boxShadow: currentWord.is_learned ? `0 2px 8px ${c.green}40` : c.cardShadow,
                                            }}>
                                            {currentWord.is_learned ? '✅ Learned' : '📖 Mark Learned'}
                                        </button>
                                    </div>

                                    <button onClick={() => navigateCard(1)}
                                        style={{ ...btn('#fff', c.text), padding: '10px 20px', boxShadow: c.cardShadow }}>
                                        Next →
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* ─── QUIZ TAB ─── */}
                {tab === 'quiz' && (
                    <>
                        {quizPhase === 'idle' && (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40 }}>
                                <div style={{
                                    width: 80, height: 80, borderRadius: 20, margin: '0 auto 20px',
                                    background: c.skillLight, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem',
                                }}>🧠</div>
                                <h2 style={{ color: c.text, fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>Vocabulary Quiz</h2>
                                <p style={{ color: c.muted, fontSize: '0.9rem', marginBottom: 20 }}>
                                    Test your knowledge with 8 multiple-choice questions from {level} level words.
                                </p>
                                <button onClick={startQuiz} style={{ ...btn(c.skill), padding: '14px 32px', fontSize: '1rem', boxShadow: `0 2px 8px ${c.skill}40` }}>
                                    🚀 Start Quiz
                                </button>
                            </div>
                        )}

                        {quizPhase === 'loading' && (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>
                                <div style={{ animation: 'pulse 1.5s infinite', fontSize: '2rem', marginBottom: 12 }}>🧠</div>
                                Generating quiz...
                            </div>
                        )}

                        {quizPhase === 'active' && quiz && (
                            <div style={{ display: 'grid', gap: 16 }}>
                                <div style={{
                                    display: 'flex', justifyContent: 'space-between',
                                    color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem',
                                }}>
                                    <span>{Object.keys(quizAnswers).length} / {quiz.length} answered</span>
                                    <span>{level} level</span>
                                </div>

                                {quiz.map((q, qIdx) => (
                                    <div key={qIdx} style={{
                                        ...cardStyle,
                                        borderLeft: `4px solid ${quizAnswers[qIdx] ? c.green : c.cardBorder}`,
                                        animation: `fadeIn 0.4s ease ${qIdx * 0.06}s both`,
                                    }}>
                                        <p style={{ color: c.text, fontSize: '0.95rem', fontWeight: 600, marginBottom: 6 }}>
                                            {qIdx + 1}. What does "<span style={{ color: c.accent }}>{q.word}</span>" mean?
                                        </p>
                                        {q.example && (
                                            <p style={{ color: c.muted, fontSize: '0.8rem', fontStyle: 'italic', marginBottom: 10 }}>
                                                Example: "{q.example}"
                                            </p>
                                        )}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                            {q.options.map((opt, oIdx) => {
                                                const selected = quizAnswers[qIdx] === opt;
                                                return (
                                                    <button key={oIdx} onClick={() => selectAnswer(qIdx, opt)}
                                                        style={{
                                                            padding: '10px 14px', borderRadius: 10,
                                                            border: `2px solid ${selected ? c.skill : '#E5E7EB'}`,
                                                            background: selected ? c.skillLight : '#FAFAFA',
                                                            color: selected ? '#1E40AF' : c.textMedium,
                                                            fontSize: '0.85rem', cursor: 'pointer', textAlign: 'left',
                                                            fontFamily: "'DM Sans', sans-serif", transition: 'all 0.2s',
                                                            fontWeight: selected ? 700 : 400,
                                                        }}>
                                                        {String.fromCharCode(65 + oIdx)}. {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}

                                <button onClick={submitQuiz}
                                    disabled={Object.keys(quizAnswers).length < quiz.length}
                                    style={{
                                        ...btn(Object.keys(quizAnswers).length < quiz.length ? '#E5E7EB' : c.green),
                                        width: '100%', padding: '14px',
                                        opacity: Object.keys(quizAnswers).length < quiz.length ? 0.5 : 1,
                                        color: Object.keys(quizAnswers).length < quiz.length ? c.muted : '#fff',
                                        boxShadow: Object.keys(quizAnswers).length >= quiz.length ? `0 2px 8px ${c.green}40` : 'none',
                                    }}>
                                    {Object.keys(quizAnswers).length < quiz.length
                                        ? `Answer all questions (${quiz.length - Object.keys(quizAnswers).length} remaining)`
                                        : '✅ Submit Quiz'}
                                </button>
                            </div>
                        )}

                        {quizPhase === 'submitting' && (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>
                                <div style={{ animation: 'pulse 1.5s infinite', fontSize: '2rem', marginBottom: 12 }}>📝</div>
                                Grading quiz...
                            </div>
                        )}

                        {quizPhase === 'results' && quizResult && (
                            <div style={{ display: 'grid', gap: 16 }}>
                                <div style={{ ...cardStyle, textAlign: 'center', padding: 0, overflow: 'hidden' }}>
                                    <div style={{ padding: '28px 24px 18px' }}>
                                        <div style={{
                                            fontSize: '3rem', fontWeight: 900,
                                            color: quizResult.percentage >= 70 ? c.green : quizResult.percentage >= 50 ? c.amber : c.red,
                                        }}>
                                            {quizResult.score}/{quizResult.total}
                                        </div>
                                        <p style={{ color: c.muted, fontSize: '0.9rem', marginTop: 4 }}>{quizResult.percentage}%</p>
                                    </div>
                                    <div style={{
                                        padding: '12px 20px',
                                        background: quizResult.percentage >= 70 ? c.green : quizResult.percentage >= 50 ? c.amber : c.red,
                                        color: '#fff', fontWeight: 700, fontSize: '0.85rem',
                                    }}>
                                        {quizResult.percentage >= 80 ? '⭐ Excellent!' : quizResult.percentage >= 60 ? '👍 Good job!' : '📚 Keep studying!'}
                                    </div>
                                </div>

                                {quiz && quiz.map((q, qIdx) => {
                                    const userAns = quizAnswers[qIdx] || '';
                                    const correctMeaning = q.options[q.answer];
                                    const isCorrect = userAns === correctMeaning;
                                    return (
                                        <div key={qIdx} style={{ ...cardStyle, borderLeft: `4px solid ${isCorrect ? c.green : c.red}` }}>
                                            <p style={{ color: c.text, fontSize: '0.9rem', fontWeight: 600, marginBottom: 8 }}>
                                                {isCorrect ? '✅' : '❌'} {qIdx + 1}. {q.word}
                                            </p>
                                            {!isCorrect && (
                                                <div style={{ fontSize: '0.8rem', marginBottom: 4 }}>
                                                    <span style={{ color: c.red, fontWeight: 600 }}>Your answer: {userAns || '(none)'}</span>
                                                    <span style={{ color: c.green, fontWeight: 600, marginLeft: 16 }}>Correct: {correctMeaning}</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                <div style={{ display: 'flex', gap: 10 }}>
                                    <button onClick={startQuiz} style={{ ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40` }}>🔄 New Quiz</button>
                                    <button onClick={() => { setTab('cards'); setQuizPhase('idle'); }}
                                        style={{ ...btn('#fff', c.text), boxShadow: c.cardShadow }}>🃏 Back to Cards</button>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* ─── STATS TAB ─── */}
                {tab === 'stats' && (
                    <div style={{ display: 'grid', gap: 16 }}>
                        {!stats ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40, color: c.muted }}>Loading stats...</div>
                        ) : (
                            <>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12 }}>
                                    {[
                                        { label: 'Total Words', value: stats.total_words || 0, color: c.skill },
                                        { label: 'Learned', value: stats.learned_words || 0, color: c.green },
                                        { label: 'Progress', value: stats.progress_percentage ? `${stats.progress_percentage}%` : '0%', color: c.amber },
                                        { label: 'Quizzes Taken', value: stats.quiz_history?.length || 0, color: c.accent },
                                    ].map((s, i) => (
                                        <div key={i} style={{ ...cardStyle, textAlign: 'center', padding: 16 }}>
                                            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                                            <p style={{ color: c.muted, fontSize: '0.75rem', marginTop: 4 }}>{s.label}</p>
                                        </div>
                                    ))}
                                </div>

                                <div style={cardStyle}>
                                    <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>📈 Learning Progress</h3>
                                    {stats.total_words > 0 && (
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.8rem' }}>
                                                <span style={{ color: c.muted }}>Words Mastered</span>
                                                <span style={{ color: c.green, fontWeight: 700 }}>
                                                    {stats.learned_words || 0} / {stats.total_words}
                                                </span>
                                            </div>
                                            <div style={{ height: 8, borderRadius: 4, background: '#F3F4F6' }}>
                                                <div style={{
                                                    height: '100%', borderRadius: 4, background: c.green,
                                                    width: `${stats.progress_percentage || 0}%`, transition: 'width 0.8s ease',
                                                }} />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {stats.quiz_history?.length > 0 && (
                                    <div style={cardStyle}>
                                        <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>📝 Recent Quiz Results</h3>
                                        {stats.quiz_history.map((q, i) => (
                                            <div key={i} style={{
                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                padding: '8px 0', borderBottom: `1px solid ${c.cardBorder}`,
                                            }}>
                                                <span style={{ color: c.muted, fontSize: '0.8rem' }}>
                                                    {q.level} — {q.correct}/{q.total}
                                                </span>
                                                <span style={{
                                                    color: q.score >= 70 ? c.green : q.score >= 50 ? c.amber : c.red,
                                                    fontSize: '0.85rem', fontWeight: 700,
                                                }}>{q.score}%</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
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