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
    accentLight: '#9B78FF',
    skill: '#22C55E',
    skillLight: '#F0FDF4',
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

const LEVEL_LABELS = { beginner: '🟢 Beginner', intermediate: '🟡 Intermediate', advanced: '🔴 Advanced' };
const LEVEL_BADGE = {
    beginner:     { bg: '#DCFCE7', color: '#16A34A' },
    intermediate: { bg: '#E0E7FF', color: '#4F46E5' },
    advanced:     { bg: '#FEE2E2', color: '#DC2626' },
};

const TASK_ICONS = {
    essay: '📝', letter: '✉️', report: '📊', argument: '⚖️', descriptive: '🎨',
};

export default function WritingPracticePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const urlLevel = searchParams.get('level');
    const [level, setLevel] = useState(urlLevel || 'beginner');
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);

    const [selectedTopic, setSelectedTopic] = useState(null);
    // NEW: 5-phase flow → select | learn | samples | write | results
    const [phase, setPhase] = useState('select');
    const [essay, setEssay] = useState('');
    const [aiResult, setAiResult] = useState(null);
    const [startTime, setStartTime] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // NEW: For sample essays comparison
    const [activeSample, setActiveSample] = useState(0);
    const [showPhrases, setShowPhrases] = useState(false);

    useEffect(() => {
        if (!urlLevel) { router.replace('/practice'); return; }
    }, []);

    useEffect(() => { if (urlLevel) loadTopics(); }, [level]);

    const loadTopics = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.writing.getTopics(level);
            setTopics(data.topics || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    // Phase transitions
    const selectAndLearn = (topic) => {
        setSelectedTopic(topic);
        setPhase('learn');
    };

    const goToSamples = () => setPhase('samples');

    const startWriting = () => {
        setPhase('write');
        setEssay('');
        setStartTime(Date.now());
    };

    const submitEssay = async () => {
        if (!essay.trim() || essay.split(/\s+/).length < 30) return;
        setSubmitting(true);
        const timeSpent = Math.round((Date.now() - startTime) / 1000);
        try {
            const data = await practiceApi.writing.submitEssay(selectedTopic.id, essay, timeSpent);
            if (data.success) { setAiResult(data); setPhase('results'); }
        } catch (err) { console.error(err); }
        finally { setSubmitting(false); }
    };

    const resetPractice = () => {
        setSelectedTopic(null);
        setPhase('select');
        setEssay('');
        setAiResult(null);
    };

    const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;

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
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                        ✍️ Writing Practice
                    </h1>
                </div>

                {/* Level Badge + Phase Indicator */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
                    <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 10,
                        padding: '8px 16px', borderRadius: 10,
                        background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                    }}>
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.75)' }}>Level:</span>
                        <span style={{ background: lb.bg, color: lb.color, padding: '4px 12px', borderRadius: 6, fontSize: '0.78rem', fontWeight: 700 }}>
                            {level.charAt(0).toUpperCase() + level.slice(1)}
                        </span>
                    </div>

                    {phase !== 'select' && (
                        <div style={{
                            display: 'flex', alignItems: 'center', gap: 6,
                            padding: '8px 16px', borderRadius: 10,
                            background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)',
                        }}>
                            {['learn', 'samples', 'write', 'results'].map((p, i) => (
                                <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <div style={{
                                        width: 22, height: 22, borderRadius: '50%',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '0.6rem', fontWeight: 800,
                                        background: phase === p ? '#fff' : 'rgba(255,255,255,0.3)',
                                        color: phase === p ? c.accent : 'rgba(255,255,255,0.7)',
                                    }}>
                                        {phase === p ? ['📘', '📄', '✍️', '✅'][i] : i + 1}
                                    </div>
                                    <span style={{
                                        fontSize: '0.65rem', fontWeight: 600,
                                        color: phase === p ? '#fff' : 'rgba(255,255,255,0.5)',
                                    }}>{p === 'learn' ? 'Learn' : p === 'samples' ? 'Samples' : p === 'write' ? 'Write' : 'Review'}</span>
                                    {i < 3 && <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.65rem' }}>→</span>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ═══ SELECT PHASE ═══ */}
                {phase === 'select' && (
                    <>
                        {loading ? (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 40 }}>
                                <div style={{ fontSize: '2rem', animation: 'pulse 1.5s infinite' }}>✍️</div>
                                <p style={{ color: c.muted, fontWeight: 600, marginTop: 10 }}>Loading topics...</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gap: 12 }}>
                                {topics.map((topic, i) => (
                                    <div key={topic.id}
                                        onClick={() => selectAndLearn(topic)}
                                        style={{
                                            ...cardStyle, cursor: 'pointer',
                                            animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
                                            transition: 'all 0.2s',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = c.cardHoverShadow; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = c.cardShadow; }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                                    <span style={{ fontSize: '1.3rem' }}>{TASK_ICONS[topic.task_type] || '📝'}</span>
                                                    <span style={{ background: `${c.skill}15`, color: c.skill, padding: '3px 10px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700 }}>
                                                        {topic.task_type?.toUpperCase()}
                                                    </span>
                                                    <span style={{ color: c.muted, fontSize: '0.72rem' }}>
                                                        {topic.min_words}-{topic.max_words} words
                                                    </span>
                                                </div>
                                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>{topic.title}</h3>
                                                <p style={{ color: c.muted, fontSize: '0.82rem', marginTop: 4, lineHeight: 1.4 }}>
                                                    {topic.prompt?.substring(0, 120)}...
                                                </p>
                                            </div>
                                            <span style={{
                                                background: c.skill, color: '#fff', padding: '8px 14px',
                                                borderRadius: 10, fontWeight: 700, fontSize: '0.78rem', whiteSpace: 'nowrap',
                                            }}>📘 Learn & Write →</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* ═══ LEARN FORMAT PHASE ═══ */}
                {phase === 'learn' && selectedTopic && (
                    <div>
                        {/* Topic & Prompt */}
                        <div style={{ ...cardStyle, marginBottom: 14, borderLeft: `5px solid ${c.skill}`, background: c.skillLight }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                <span style={{ fontSize: '1.3rem' }}>{TASK_ICONS[selectedTopic.task_type] || '📝'}</span>
                                <span style={{ background: `${c.skill}20`, color: c.skill, padding: '3px 10px', borderRadius: 6, fontSize: '0.7rem', fontWeight: 700 }}>
                                    {selectedTopic.task_type?.toUpperCase()}
                                </span>
                            </div>
                            <h2 style={{ color: c.text, fontSize: '1.15rem', fontWeight: 800, marginBottom: 8 }}>
                                {selectedTopic.title}
                            </h2>
                            <p style={{ color: c.textMedium, fontSize: '0.88rem', lineHeight: 1.6, padding: '10px 14px', background: '#fff', borderRadius: 10 }}>
                                {selectedTopic.prompt}
                            </p>
                            <div style={{ marginTop: 8, display: 'flex', gap: 12 }}>
                                <span style={{ color: c.muted, fontSize: '0.78rem' }}>📏 {selectedTopic.min_words}-{selectedTopic.max_words} words</span>
                            </div>
                        </div>

                        {/* Format Guide */}
                        {selectedTopic.format_guide && Object.keys(selectedTopic.format_guide).length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 14 }}>
                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>
                                    📋 Structure Guide — How to Write This
                                </h3>
                                <div style={{ display: 'grid', gap: 10 }}>
                                    {Object.entries(selectedTopic.format_guide).map(([section, guide], i) => (
                                        <div key={section} style={{
                                            padding: '14px 16px', borderRadius: 10,
                                            background: i === 0 ? c.blueLight : i === 1 ? c.skillLight : c.purpleLight,
                                            borderLeft: `4px solid ${i === 0 ? c.blue : i === 1 ? c.skill : c.purple}`,
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                                <span style={{ fontSize: '0.9rem' }}>{i === 0 ? '🔵' : i === 1 ? '🟢' : '🟣'}</span>
                                                <span style={{ color: c.text, fontSize: '0.88rem', fontWeight: 700, textTransform: 'capitalize' }}>
                                                    {section}
                                                </span>
                                            </div>
                                            <p style={{ color: c.textMedium, fontSize: '0.82rem', lineHeight: 1.6 }}>{guide}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Scoring Criteria */}
                        {selectedTopic.scoring_criteria?.length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 14 }}>
                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>
                                    ⭐ What Will Be Scored
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
                                    {selectedTopic.scoring_criteria.map((sc, i) => (
                                        <div key={i} style={{
                                            padding: '12px 14px', borderRadius: 10,
                                            background: '#F8FAFC', border: '1px solid #E2E8F0',
                                        }}>
                                            <div style={{ color: c.text, fontSize: '0.85rem', fontWeight: 700, marginBottom: 4 }}>
                                                {sc.criterion}
                                            </div>
                                            <div style={{ color: c.muted, fontSize: '0.75rem', lineHeight: 1.4 }}>
                                                {sc.description}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tips */}
                        {selectedTopic.tips?.length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 14 }}>
                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>
                                    💡 Writing Tips
                                </h3>
                                <div style={{ display: 'grid', gap: 6 }}>
                                    {selectedTopic.tips.map((tip, i) => (
                                        <div key={i} style={{
                                            display: 'flex', alignItems: 'flex-start', gap: 8,
                                            padding: '10px 14px', borderRadius: 8, background: '#FFFBEB',
                                        }}>
                                            <span style={{ color: c.amber, flexShrink: 0 }}>💡</span>
                                            <span style={{ color: '#78350F', fontSize: '0.82rem', lineHeight: 1.5 }}>{tip}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button onClick={resetPractice} style={{
                                ...btn('rgba(255,255,255,0.2)', '#fff'), border: '2px solid rgba(255,255,255,0.3)',
                            }}>← Back</button>

                            {selectedTopic.sample_essays?.length > 0 ? (
                                <button onClick={goToSamples} style={{
                                    ...btn(c.blue), flex: 1, boxShadow: `0 4px 16px ${c.blue}40`,
                                    fontSize: '1rem', padding: '14px 24px',
                                }}>📄 See Sample Essays →</button>
                            ) : (
                                <button onClick={startWriting} style={{
                                    ...btn(c.green), flex: 1, boxShadow: `0 4px 16px ${c.green}40`,
                                    fontSize: '1rem', padding: '14px 24px',
                                }}>✍️ Start Writing →</button>
                            )}
                        </div>
                    </div>
                )}

                {/* ═══ SAMPLE ESSAYS PHASE ═══ */}
                {phase === 'samples' && selectedTopic?.sample_essays?.length > 0 && (
                    <div>
                        <div style={{ ...cardStyle, marginBottom: 14, borderLeft: `5px solid ${c.blue}`, background: c.blueLight }}>
                            <h2 style={{ color: c.text, fontSize: '1.15rem', fontWeight: 800 }}>
                                📄 Study Sample Essays
                            </h2>
                            <p style={{ color: c.textMedium, fontSize: '0.82rem', marginTop: 4 }}>
                                Compare weak and strong essays to understand what makes a great response
                            </p>
                        </div>

                        {/* Sample Toggle Tabs */}
                        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                            {selectedTopic.sample_essays.map((s, i) => (
                                <button key={i} onClick={() => setActiveSample(i)}
                                    style={{
                                        ...btn(activeSample === i ? (s.band >= 7 ? c.green : c.amber) : 'rgba(255,255,255,0.2)',
                                            activeSample === i ? '#fff' : 'rgba(255,255,255,0.8)'),
                                        flex: 1, textAlign: 'center',
                                    }}>
                                    {s.band >= 7 ? '⭐' : '📝'} Band {s.band} Sample
                                </button>
                            ))}
                        </div>

                        {/* Active Sample Essay */}
                        {(() => {
                            const sample = selectedTopic.sample_essays[activeSample];
                            return (
                                <div style={{ ...cardStyle, marginBottom: 14 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                        <span style={{
                                            background: sample.band >= 7 ? c.greenLight : '#FEF3C7',
                                            color: sample.band >= 7 ? c.green : '#92400E',
                                            padding: '4px 12px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 800,
                                        }}>Band {sample.band}</span>
                                        <span style={{ color: c.muted, fontSize: '0.78rem' }}>
                                            {sample.band >= 7 ? '✅ Strong Example' : '⚠️ Needs Improvement'}
                                        </span>
                                    </div>
                                    <div style={{
                                        padding: '16px', borderRadius: 10, background: '#F8FAFC',
                                        border: '1px solid #E2E8F0', fontSize: '0.88rem', lineHeight: 1.8,
                                        color: c.text, whiteSpace: 'pre-wrap',
                                    }}>
                                        {sample.essay}
                                    </div>
                                    {sample.feedback && (
                                        <div style={{
                                            marginTop: 12, padding: '14px', borderRadius: 10,
                                            background: sample.band >= 7 ? c.greenLight : '#FEF3C7',
                                            border: `1px solid ${sample.band >= 7 ? '#BBF7D0' : '#FDE68A'}`,
                                        }}>
                                            <p style={{ color: c.text, fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                                                {sample.band >= 7 ? '✅ Why this is strong:' : '⚠️ Why this needs improvement:'}
                                            </p>
                                            <p style={{ color: c.textMedium, fontSize: '0.8rem', lineHeight: 1.6 }}>
                                                {sample.feedback}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Useful Phrases */}
                        {selectedTopic.useful_phrases?.length > 0 && (
                            <div style={{ ...cardStyle, marginBottom: 14 }}>
                                <button onClick={() => setShowPhrases(!showPhrases)} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    width: '100%', background: 'none', border: 'none', cursor: 'pointer',
                                    padding: 0, fontFamily: "'DM Sans', sans-serif",
                                }}>
                                    <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700 }}>
                                        🗣️ Useful Phrases You Can Use
                                    </h3>
                                    <span style={{ color: c.muted }}>{showPhrases ? '▼' : '▶'}</span>
                                </button>
                                {showPhrases && (
                                    <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                                        {selectedTopic.useful_phrases.map((cat, i) => (
                                            <div key={i}>
                                                <div style={{ color: c.accent, fontSize: '0.82rem', fontWeight: 700, marginBottom: 6 }}>
                                                    📌 {cat.category}
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                                    {cat.phrases.map((phrase, j) => (
                                                        <span key={j} style={{
                                                            padding: '6px 12px', borderRadius: 8,
                                                            background: '#F8FAFC', border: '1px solid #E2E8F0',
                                                            fontSize: '0.78rem', color: c.text, fontWeight: 500,
                                                        }}>"{phrase}"</span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <button onClick={startWriting} style={{
                            ...btn(c.green), width: '100%', boxShadow: `0 4px 16px ${c.green}40`,
                            fontSize: '1rem', padding: '14px 24px',
                        }}>✍️ I'm Ready — Start Writing →</button>
                    </div>
                )}

                {/* ═══ WRITE PHASE ═══ */}
                {phase === 'write' && selectedTopic && (
                    <div>
                        {/* Prompt Reminder */}
                        <div style={{ ...cardStyle, marginBottom: 14, padding: '14px 18px', borderLeft: `4px solid ${c.skill}` }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ color: c.text, fontSize: '0.95rem', fontWeight: 700 }}>{selectedTopic.title}</h3>
                                    <p style={{ color: c.muted, fontSize: '0.8rem', marginTop: 4 }}>{selectedTopic.prompt}</p>
                                </div>
                                <button onClick={() => setPhase('learn')} style={{
                                    ...btn(`${c.blue}15`, c.blue), padding: '6px 12px', fontSize: '0.72rem',
                                }}>📘 Review Guide</button>
                            </div>
                        </div>

                        {/* Writing Area */}
                        <div style={{ ...cardStyle, marginBottom: 14 }}>
                            <textarea
                                value={essay}
                                onChange={(e) => setEssay(e.target.value)}
                                placeholder={`Start writing your ${selectedTopic.task_type || 'essay'} here...\n\nTip: Plan your structure first — Introduction, Body paragraphs, Conclusion.`}
                                style={{
                                    width: '100%', minHeight: 350, padding: 16, borderRadius: 10,
                                    border: `2px solid ${c.cardBorder}`, fontSize: '0.9rem', lineHeight: 1.8,
                                    fontFamily: "'DM Sans', sans-serif", resize: 'vertical',
                                    color: c.text, background: '#FAFAFA',
                                }}
                            />
                            {/* Word count bar */}
                            <div style={{
                                marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <span style={{
                                        color: wordCount >= selectedTopic.min_words ? c.green :
                                               wordCount >= selectedTopic.min_words * 0.5 ? c.amber : c.red,
                                        fontSize: '0.85rem', fontWeight: 700,
                                    }}>
                                        📝 {wordCount} words
                                    </span>
                                    <span style={{ color: c.muted, fontSize: '0.75rem' }}>
                                        (Target: {selectedTopic.min_words}-{selectedTopic.max_words})
                                    </span>
                                </div>
                                <div style={{
                                    width: 120, height: 6, borderRadius: 3, background: '#F3F4F6',
                                }}>
                                    <div style={{
                                        width: `${Math.min(100, (wordCount / selectedTopic.min_words) * 100)}%`,
                                        height: '100%', borderRadius: 3, transition: 'width 0.3s',
                                        background: wordCount >= selectedTopic.min_words ? c.green : c.amber,
                                    }} />
                                </div>
                            </div>
                        </div>

                        {/* Submit */}
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button onClick={() => setPhase('learn')} style={{
                                ...btn('rgba(255,255,255,0.2)', '#fff'), border: '2px solid rgba(255,255,255,0.3)',
                            }}>📘 Review Guide</button>
                            <button onClick={submitEssay}
                                disabled={wordCount < 30 || submitting}
                                style={{
                                    ...btn(c.green), flex: 1,
                                    opacity: (wordCount < 30 || submitting) ? 0.5 : 1,
                                    boxShadow: `0 2px 8px ${c.green}40`,
                                }}>
                                {submitting ? '⏳ AI is evaluating...' : '✅ Submit for AI Review'}
                            </button>
                        </div>
                    </div>
                )}

                {/* ═══ RESULTS PHASE ═══ */}
                {phase === 'results' && aiResult && (
                    <div>
                        {/* Score */}
                        <div style={{ ...cardStyle, textAlign: 'center', marginBottom: 16, overflow: 'hidden', padding: 0 }}>
                            <div style={{ padding: '24px 20px 16px' }}>
                                <div style={{ fontSize: '2.8rem', marginBottom: 6 }}>
                                    {aiResult.overall_score >= 7 ? '🏆' : aiResult.overall_score >= 5 ? '📚' : '💪'}
                                </div>
                                <div style={{ fontSize: '2.2rem', fontWeight: 900, color: aiResult.overall_score >= 7 ? c.green : aiResult.overall_score >= 5 ? c.amber : c.red }}>
                                    {aiResult.overall_score}/10
                                </div>
                                <p style={{ color: c.muted, fontSize: '0.85rem' }}>{wordCount} words written</p>
                            </div>

                            {/* Sub-scores */}
                            {(aiResult.task_score || aiResult.coherence_score || aiResult.grammar_score || aiResult.vocabulary_score) && (
                                <div style={{
                                    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0,
                                    borderTop: '1px solid #F3F4F6',
                                }}>
                                    {[
                                        { label: 'Task', score: aiResult.task_score },
                                        { label: 'Coherence', score: aiResult.coherence_score },
                                        { label: 'Grammar', score: aiResult.grammar_score },
                                        { label: 'Vocabulary', score: aiResult.vocabulary_score },
                                    ].map((s, i) => s.score && (
                                        <div key={i} style={{
                                            padding: '12px 8px', textAlign: 'center',
                                            borderRight: i < 3 ? '1px solid #F3F4F6' : 'none',
                                        }}>
                                            <div style={{ color: c.muted, fontSize: '0.68rem', fontWeight: 600 }}>{s.label}</div>
                                            <div style={{
                                                color: s.score >= 7 ? c.green : s.score >= 5 ? c.amber : c.red,
                                                fontSize: '1.1rem', fontWeight: 900,
                                            }}>{s.score}/10</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* AI Evaluation */}
                        {aiResult.ai_evaluation && (
                            <div style={{ ...cardStyle, marginBottom: 14 }}>
                                <h3 style={{ color: c.text, fontSize: '1rem', fontWeight: 700, marginBottom: 10 }}>
                                    🤖 AI Evaluation
                                </h3>
                                <div style={{
                                    color: c.textMedium, fontSize: '0.85rem', lineHeight: 1.8,
                                    whiteSpace: 'pre-wrap',
                                }} dangerouslySetInnerHTML={{
                                    __html: aiResult.ai_evaluation
                                        .replace(/##\s*(.*)/g, '<h4 style="color:#1F2937;margin:14px 0 6px;">$1</h4>')
                                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                                        .replace(/❌(.*?)→\s*✅(.*)/g, '<span style="color:#EF4444">❌$1</span> → <span style="color:#22C55E">✅$2</span>')
                                        .replace(/- (.*)/g, '<div style="padding:2px 0;padding-left:12px;">• $1</div>')
                                }} />
                            </div>
                        )}

                        {/* Improved Version */}
                        {aiResult.improved_version && (
                            <div style={{ ...cardStyle, marginBottom: 14, borderLeft: `4px solid ${c.green}`, background: c.greenLight }}>
                                <h3 style={{ color: '#166534', fontSize: '0.95rem', fontWeight: 700, marginBottom: 8 }}>
                                    ✨ Improved Version
                                </h3>
                                <div style={{
                                    color: '#166534', fontSize: '0.85rem', lineHeight: 1.8, whiteSpace: 'pre-wrap',
                                }}>
                                    {aiResult.improved_version}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                            <button onClick={() => { setPhase('write'); setEssay(''); setStartTime(Date.now()); }} style={{
                                ...btn(c.skill), boxShadow: `0 2px 8px ${c.skill}40`,
                            }}>✍️ Write Again</button>
                            <button onClick={resetPractice} style={{ ...btn(c.accent) }}>📝 New Topic</button>
                            <button onClick={() => router.push('/practice')} style={{ ...btn('#fff', c.text), boxShadow: c.cardShadow }}>
                                ← Practice Hub
                            </button>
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
