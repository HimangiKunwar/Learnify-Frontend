'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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
    green: '#22C55E',
    red: '#EF4444',
    amber: '#F59E0B',
    blue: '#3B82F6',
    white: '#FFFFFF',
};

const LEVEL_BADGE = {
    beginner:     { label: 'Beginner', bg: '#DCFCE7', color: '#16A34A' },
    intermediate: { label: 'Intermediate', bg: '#E0E7FF', color: '#4F46E5' },
    advanced:     { label: 'Advanced', bg: '#FEE2E2', color: '#DC2626' },
};

export default function LearningPathPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => { loadPath(); }, []);

    const loadPath = async () => {
        setLoading(true);
        try {
            const res = await practiceApi.getLearningPath();
            if (res.success) setData(res);
            else setError(res.error || 'Failed to load');
        } catch (err) {
            console.error(err);
            setError('Failed to load learning path. Please try again.');
        } finally {
            setLoading(false);
        }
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

    const getScoreColor = (score) => score >= 65 ? c.green : score >= 50 ? c.amber : score >= 30 ? '#F97316' : c.red;
    const getScoreLabel = (score) => score >= 80 ? '⭐ Very Good' : score >= 65 ? '✅ Good' : score >= 50 ? '💪 Needs Work' : '💪 Needs Work';

    const getProgressBar = (score, color) => (
        <div style={{ width: '100%', height: 8, borderRadius: 4, background: '#F3F4F6', overflow: 'hidden' }}>
            <div style={{
                width: `${Math.max(5, score)}%`, height: '100%', borderRadius: 4,
                background: `linear-gradient(90deg, ${color}, ${color}AA)`,
                transition: 'width 1s ease',
            }} />
        </div>
    );

    const getLevelBadge = (level) => {
        const m = LEVEL_BADGE[level] || LEVEL_BADGE.beginner;
        return (
            <span style={{
                background: m.bg, color: m.color, padding: '3px 10px',
                borderRadius: 6, fontSize: '0.7rem', fontWeight: 700,
            }}>{m.label}</span>
        );
    };

    return (
        <div style={{
            minHeight: '100vh', fontFamily: "'DM Sans', sans-serif", padding: 24,
            background: c.bgGradient,
        }}>
            <div style={{ maxWidth: 900, margin: '0 auto' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
                    <button onClick={() => router.push('/practice')} style={{
                        padding: '8px 16px', borderRadius: 10, border: '2px solid rgba(255,255,255,0.3)',
                        background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                        color: '#fff', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem',
                        fontFamily: "'DM Sans', sans-serif",
                    }}>← Back</button>
                    <h1 style={{
                        fontSize: '1.8rem', fontWeight: 900, color: '#fff',
                        textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    }}>
                        🎯 Your Learning Path
                    </h1>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', marginBottom: 24, paddingLeft: 4 }}>
                    Personalized practice plan based on your pre-assessment results
                </p>

                {/* Loading */}
                {loading && (
                    <div style={{ ...cardStyle, textAlign: 'center', padding: 60 }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: 12, animation: 'pulse 1.5s infinite' }}>🎯</div>
                        <p style={{ color: c.textMedium, fontWeight: 600 }}>Analyzing your assessment results...</p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div style={{ ...cardStyle, textAlign: 'center', padding: 40, borderLeft: `4px solid ${c.red}` }}>
                        <p style={{ color: c.red, fontWeight: 600, marginBottom: 8 }}>⚠️ {error}</p>
                        <button onClick={loadPath} style={btn(c.accent)}>Retry</button>
                    </div>
                )}

                {/* No Assessment */}
                {!loading && data && !data.has_assessment && (
                    <div style={{ ...cardStyle, textAlign: 'center', padding: 50 }}>
                        <div style={{
                            width: 80, height: 80, borderRadius: 20, margin: '0 auto 20px',
                            background: 'linear-gradient(135deg, #E0E7FF, #C7D2FE)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem',
                        }}>📋</div>
                        <h2 style={{ color: c.text, fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>
                            No Assessment Results Found
                        </h2>
                        <p style={{ color: c.muted, fontSize: '0.9rem', marginBottom: 20, maxWidth: 400, margin: '0 auto 20px' }}>
                            Complete your pre-assessment first to get a personalized learning path based on your strengths and weaknesses.
                        </p>
                        <button onClick={() => router.push('/pre-assessment')} style={{
                            ...btn('linear-gradient(135deg, #7C5CFC, #5B4ACC)'),
                            boxShadow: '0 4px 14px rgba(124,92,252,0.4)',
                        }}>
                            📝 Take Pre-Assessment
                        </button>
                    </div>
                )}

                {/* Main Content */}
                {!loading && data && data.has_assessment && (
                    <div style={{ display: 'grid', gap: 20 }}>

                        {/* Summary Card */}
                        <div style={{
                            ...cardStyle, padding: 24,
                            background: '#fff',
                            border: `2px solid ${c.accent}30`,
                        }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16 }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 900, color: c.accent }}>
                                        {data.summary.average_score}%
                                    </div>
                                    <p style={{ color: c.muted, fontSize: '0.75rem', marginTop: 2 }}>Avg Score</p>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 900, color: c.red }}>
                                        {data.summary.weak_count}
                                    </div>
                                    <p style={{ color: c.muted, fontSize: '0.75rem', marginTop: 2 }}>Skills to Improve</p>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 900, color: c.green }}>
                                        {data.summary.strong_count}
                                    </div>
                                    <p style={{ color: c.muted, fontSize: '0.75rem', marginTop: 2 }}>Strong Skills</p>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 900, color: c.amber }}>
                                        {data.summary.total_skills_assessed}
                                    </div>
                                    <p style={{ color: c.muted, fontSize: '0.75rem', marginTop: 2 }}>Total Assessed</p>
                                </div>
                            </div>
                        </div>

                        {/* ── WEAK SKILLS SECTION ── */}
                        {data.weak_skills.length > 0 && (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                                    <h2 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
                                        🔴 Skills to Improve
                                    </h2>
                                    <span style={{
                                        background: 'rgba(255,255,255,0.2)', color: '#FFE4E4',
                                        padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                                    }}>
                                        {data.weak_skills.length} skills need practice
                                    </span>
                                </div>

                                {data.weak_skills.map((skill, i) => (
                                    <div
                                        key={skill.skill}
                                        onClick={() => router.push(skill.route)}
                                        style={{
                                            ...cardStyle,
                                            cursor: 'pointer',
                                            borderLeft: `4px solid ${skill.color}`,
                                            animation: `fadeIn 0.4s ease ${i * 0.1}s both`,
                                            transition: 'all 0.2s ease',
                                            overflow: 'hidden',
                                        }}
                                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = c.cardHoverShadow; }}
                                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = c.cardShadow; }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                                <div style={{
                                                    width: 48, height: 48, borderRadius: 12,
                                                    background: `${skill.color}15`, display: 'flex',
                                                    alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem',
                                                }}>
                                                    {skill.emoji}
                                                </div>
                                                <div>
                                                    <h3 style={{ color: c.text, fontSize: '1.05rem', fontWeight: 700, marginBottom: 2 }}>
                                                        {skill.name}
                                                    </h3>
                                                    <p style={{ color: c.muted, fontSize: '0.8rem' }}>{skill.description}</p>
                                                </div>
                                            </div>
                                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                                <span style={{
                                                    background: `${skill.urgency.color}15`, color: skill.urgency.color,
                                                    padding: '3px 8px', borderRadius: 6, fontSize: '0.65rem',
                                                    fontWeight: 800, letterSpacing: '0.5px',
                                                    border: `1px solid ${skill.urgency.color}30`,
                                                }}>
                                                    {skill.urgency.text}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Score + Level Row */}
                                        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
                                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                                                <span style={{ fontSize: '1.6rem', fontWeight: 900, color: getScoreColor(skill.assessment_score) }}>
                                                    {skill.assessment_score}%
                                                </span>
                                                <span style={{ color: c.muted, fontSize: '0.7rem' }}>score</span>
                                            </div>
                                            {skill.ielts_band && (
                                                <div style={{
                                                    background: '#F9FAFB', padding: '4px 10px', borderRadius: 8,
                                                    color: c.muted, fontSize: '0.75rem', fontWeight: 600,
                                                    border: `1px solid ${c.cardBorder}`,
                                                }}>
                                                    IELTS {skill.ielts_band}
                                                </div>
                                            )}
                                            {getLevelBadge(skill.recommended_level)}
                                        </div>

                                        {/* Progress Bar */}
                                        {getProgressBar(skill.assessment_score, skill.color)}

                                        {/* Practice Stats */}
                                        {skill.practice_stats && skill.practice_stats.total_attempts > 0 && (
                                            <div style={{
                                                display: 'flex', gap: 16, marginTop: 10,
                                                padding: '8px 12px', borderRadius: 8,
                                                background: '#F9FAFB', border: `1px solid ${c.cardBorder}`,
                                            }}>
                                                <span style={{ color: c.muted, fontSize: '0.75rem' }}>
                                                    📊 {skill.practice_stats.total_attempts} attempts
                                                </span>
                                                <span style={{ color: c.muted, fontSize: '0.75rem' }}>
                                                    ⭐ Avg: {skill.practice_stats.average_score}/10
                                                </span>
                                                <span style={{ color: c.muted, fontSize: '0.75rem' }}>
                                                    🏆 Best: {skill.practice_stats.best_score}/10
                                                </span>
                                            </div>
                                        )}

                                        {/* CTA */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                                            <span style={{ color: c.textLight, fontSize: '0.75rem' }}>
                                                {skill.content_available > 0 ? `${skill.content_available} exercises available` : ''}
                                            </span>
                                            <div style={{
                                                background: skill.color, color: '#fff',
                                                padding: '6px 14px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 700,
                                            }}>
                                                {skill.practice_stats?.total_attempts > 0 ? 'Continue Practice →' : 'Start Practice →'}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </>
                        )}

                        {/* ── STRONG SKILLS SECTION ── */}
                        {data.strong_skills.length > 0 && (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
                                    <h2 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
                                        🟢 Strong Skills
                                    </h2>
                                    <span style={{
                                        background: 'rgba(255,255,255,0.2)', color: '#D1FAE5',
                                        padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                                    }}>
                                        {data.strong_skills.length} skills on track
                                    </span>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
                                    {data.strong_skills.map((skill, i) => (
                                        <div
                                            key={skill.skill}
                                            onClick={() => router.push(skill.route)}
                                            style={{
                                                ...cardStyle,
                                                cursor: 'pointer',
                                                padding: 16,
                                                borderLeft: `3px solid ${c.green}`,
                                                animation: `fadeIn 0.4s ease ${(data.weak_skills.length + i) * 0.1}s both`,
                                                overflow: 'hidden',
                                            }}
                                            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = c.cardHoverShadow; }}
                                            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = c.cardShadow; }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                                <span style={{ fontSize: '1.3rem' }}>{skill.emoji}</span>
                                                <div>
                                                    <h3 style={{ color: c.text, fontSize: '0.95rem', fontWeight: 700 }}>{skill.name}</h3>
                                                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 }}>
                                                        <span style={{ color: c.green, fontSize: '1rem', fontWeight: 900 }}>{skill.assessment_score}%</span>
                                                        {skill.ielts_band && (
                                                            <span style={{ color: c.muted, fontSize: '0.7rem' }}>IELTS {skill.ielts_band}</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <span style={{
                                                    marginLeft: 'auto',
                                                    background: '#DCFCE7', color: '#16A34A',
                                                    padding: '2px 8px', borderRadius: 6, fontSize: '0.65rem', fontWeight: 700,
                                                }}>
                                                    ✓ GOOD
                                                </span>
                                            </div>
                                            {getProgressBar(skill.assessment_score, c.green)}
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {/* All Skills Good */}
                        {data.weak_skills.length === 0 && (
                            <div style={{ ...cardStyle, textAlign: 'center', padding: 50 }}>
                                <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎉</div>
                                <h2 style={{ color: c.green, fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>
                                    Excellent! All Skills are Strong
                                </h2>
                                <p style={{ color: c.muted, fontSize: '0.9rem', marginBottom: 20 }}>
                                    You scored above 65% in all skills. Keep practicing to maintain your level!
                                </p>
                                <button onClick={() => router.push('/practice')} style={{
                                    ...btn('linear-gradient(135deg, #7C5CFC, #5B4ACC)'),
                                    boxShadow: '0 4px 14px rgba(124,92,252,0.4)',
                                }}>
                                    🏋️ Free Practice Mode
                                </button>
                            </div>
                        )}

                        {/* Retake Assessment */}
                        <div style={{ textAlign: 'center', marginTop: 16, marginBottom: 40 }}>
                            <button onClick={() => router.push('/pre-assessment')} style={{
                                padding: '10px 22px', borderRadius: 10,
                                border: '2px solid rgba(255,255,255,0.3)',
                                background: 'rgba(255,255,255,0.15)',
                                backdropFilter: 'blur(8px)',
                                color: '#fff', cursor: 'pointer', fontWeight: 600,
                                fontSize: '0.82rem', fontFamily: "'DM Sans', sans-serif",
                            }}>
                                🔄 Retake Pre-Assessment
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