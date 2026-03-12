'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { practiceApi } from '@/services/practiceApi';

/* ─── Learnify Theme Colors (matching main site) ─── */
const colors = {
    bgGradient: 'linear-gradient(135deg, #7B5EFC 0%, #9B78FF 50%, #B088FF 100%)',
    cardBg: '#FFFFFF',
    cardShadow: '0 4px 20px rgba(0,0,0,0.08)',
    cardHoverShadow: '0 8px 32px rgba(0,0,0,0.15)',
    cardBorder: '#E5E7EB',
    textDark: '#1F2937',
    textMedium: '#4B5563',
    textMuted: '#6B7280',
    textLight: '#9CA3AF',
    accent: '#7C5CFC',
    green: '#22C55E',
    red: '#EF4444',
    amber: '#F59E0B',
    orange: '#F97316',
    white: '#FFFFFF',
};

const SKILL_META = {
    listening:   { icon: '🎧', title: 'Listening Practice', desc: 'Test your listening skills with real AI-generated audio', color: '#8B5CF6', bgLight: '#F3F0FF', path: '/practice/listening' },
    speaking:    { icon: '🎤', title: 'Speaking Practice', desc: 'Record your spoken responses with AI evaluation', color: '#EF4444', bgLight: '#FEF2F2', path: '/practice/speaking' },
    writing:     { icon: '✍️', title: 'Writing Practice', desc: 'Demonstrate your writing abilities with AI grading', color: '#22C55E', bgLight: '#F0FDF4', path: '/practice/writing' },
    vocabulary:  { icon: '📚', title: 'Vocabulary Builder', desc: 'Assess your vocabulary range and usage', color: '#0EA5E9', bgLight: '#F0F9FF', path: '/practice/vocabulary' },
    grammar:     { icon: '📝', title: 'Grammar Practice', desc: 'Test grammar rules and verb tenses with AI questions', color: '#F59E0B', bgLight: '#FFFBEB', path: '/practice/grammar' },
    reading:     { icon: '📖', title: 'Reading Practice', desc: 'Test your reading and comprehension skills with diverse passages', color: '#3B82F6', bgLight: '#EFF6FF', path: '/practice/reading' },
    tenses:      { icon: '⏰', title: 'Tenses Practice', desc: 'Master all 12 English tenses with exercises', color: '#EC4899', bgLight: '#FDF2F8', path: '/practice/grammar' },
};

export default function PracticePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [learningPath, setLearningPath] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await practiceApi.getLearningPath();
            if (data?.success) setLearningPath(data);
            else setError('Could not load your learning path.');
        } catch (err) {
            console.error(err);
            setError('Failed to load. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const hasAssessment = learningPath?.has_assessment;
    const weakSkills = (learningPath?.weak_skills || []).filter(s => SKILL_META[s.skill]);
    const otherWeakSkills = (learningPath?.weak_skills || []).filter(s => !SKILL_META[s.skill]);
    const summary = learningPath?.summary || {};

    const getScoreColor = (score) => score >= 65 ? colors.green : score >= 50 ? colors.amber : score >= 30 ? colors.orange : colors.red;
    const getScoreLabel = (score) => score >= 80 ? '⭐ Very Good' : score >= 65 ? '✅ Good' : score >= 50 ? '💪 Needs Work' : score >= 30 ? '💪 Needs Work' : '🔥 Critical';

    const getLevelBadge = (level) => {
        const map = {
            beginner:     { label: 'Beginner', bg: '#DCFCE7', color: '#16A34A' },
            intermediate: { label: 'Intermediate', bg: '#E0E7FF', color: '#4F46E5' },
            advanced:     { label: 'Advanced', bg: '#FEE2E2', color: '#DC2626' },
        };
        const m = map[level] || map.beginner;
        return (
            <span style={{
                background: m.bg, color: m.color, padding: '4px 12px',
                borderRadius: 6, fontSize: '0.72rem', fontWeight: 700,
            }}>{m.label}</span>
        );
    };

    const goToPractice = (skill, level) => {
        const mod = SKILL_META[skill];
        if (mod) router.push(`${mod.path}?level=${level || 'beginner'}`);
    };

    const card = {
        background: colors.cardBg,
        borderRadius: 16,
        padding: 24,
        boxShadow: colors.cardShadow,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: '2px solid transparent',
    };

    return (
        <div style={{
            minHeight: '100vh',
            fontFamily: "'DM Sans', sans-serif",
            background: colors.bgGradient,
            padding: '24px 16px',
        }}>
            <div style={{ maxWidth: 1100, margin: '0 auto' }}>

                {/* ── Header ── */}
                <h1 style={{
                    fontSize: '2rem', fontWeight: 900, color: colors.white,
                    marginBottom: 4, textShadow: '0 2px 8px rgba(0,0,0,0.15)',
                }}>
                    🎯 Interactive Practice
                </h1>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.95rem', marginBottom: 24 }}>
                    Sharpen your English skills with AI-powered practice modules
                </p>

                {/* ── LOADING ── */}
                {loading && (
                    <div style={{ ...card, cursor: 'default', textAlign: 'center', padding: 60 }}>
                        <div style={{ fontSize: '2.5rem', animation: 'pulse 1.5s infinite', marginBottom: 14 }}>📊</div>
                        <p style={{ color: colors.textMedium, fontWeight: 600 }}>Loading your assessment results...</p>
                    </div>
                )}

                {/* ── ERROR ── */}
                {!loading && error && (
                    <div style={{ ...card, cursor: 'default', textAlign: 'center', padding: 50, borderLeft: `4px solid ${colors.red}` }}>
                        <p style={{ color: colors.red, fontWeight: 600, marginBottom: 12 }}>⚠️ {error}</p>
                        <button onClick={loadData} style={{
                            padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer',
                            fontWeight: 700, fontSize: '0.9rem', background: colors.accent, color: '#fff',
                        }}>🔄 Retry</button>
                    </div>
                )}

                {/* ══════════════════════════════════════════
                    ❌ NO PRE-ASSESSMENT → BLOCK ACCESS
                ══════════════════════════════════════════ */}
                {!loading && !error && !hasAssessment && (
                    <div style={{ ...card, cursor: 'default', textAlign: 'center', padding: '50px 30px' }}>
                        <div style={{
                            width: 80, height: 80, borderRadius: 20, margin: '0 auto 20px',
                            background: 'linear-gradient(135deg, #E0E7FF, #C7D2FE)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem',
                        }}>📋</div>
                        <h2 style={{ color: colors.textDark, fontSize: '1.5rem', fontWeight: 800, marginBottom: 10 }}>
                            Pre-Assessment Required
                        </h2>
                        <p style={{ color: colors.textMuted, fontSize: '0.95rem', lineHeight: 1.6, maxWidth: 480, margin: '0 auto 24px' }}>
                            To give you the right practice content at your level, we first need to assess your English skills.
                            The pre-assessment takes about 15-20 minutes and covers all 7 skills.
                        </p>
                        <button onClick={() => router.push('/pre-assessment')} style={{
                            padding: '14px 36px', borderRadius: 12, border: 'none', cursor: 'pointer',
                            fontWeight: 700, fontSize: '1.05rem', color: '#fff',
                            background: 'linear-gradient(135deg, #7C5CFC, #5B4ACC)',
                            boxShadow: '0 4px 14px rgba(124,92,252,0.4)',
                        }}>
                            📝 Take Pre-Assessment Now
                        </button>
                        <p style={{ color: colors.textLight, fontSize: '0.75rem', marginTop: 12 }}>
                            Your practice content and difficulty will be personalized based on your scores
                        </p>

                        {/* Why needed */}
                        <div style={{
                            marginTop: 32, padding: '20px 24px', borderRadius: 12,
                            background: '#F9FAFB', border: `1px solid ${colors.cardBorder}`,
                            textAlign: 'left', maxWidth: 500, margin: '32px auto 0',
                        }}>
                            <h4 style={{ color: colors.textDark, fontSize: '0.85rem', fontWeight: 700, marginBottom: 10 }}>
                                Why is this required?
                            </h4>
                            {[
                                { icon: '🎯', text: 'Shows only the skills you need to improve' },
                                { icon: '📊', text: 'Sets the right difficulty level for your content' },
                                { icon: '🟢', text: 'Low score → Beginner content (easy, foundational)' },
                                { icon: '🟡', text: 'Medium score → Intermediate content (moderate difficulty)' },
                                { icon: '🔴', text: 'High score → You\'re strong! No extra practice needed' },
                            ].map((item, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                    <span style={{ fontSize: '1rem' }}>{item.icon}</span>
                                    <span style={{ color: colors.textMuted, fontSize: '0.82rem' }}>{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ══════════════════════════════════════════
                    ✅ HAS ASSESSMENT → SHOW WEAK SKILLS
                ══════════════════════════════════════════ */}
                {!loading && !error && hasAssessment && (
                    <>
                        {/* Summary Strip */}
                        <div style={{
                            display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap',
                            padding: '14px 24px', borderRadius: 14,
                            background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.82rem', fontWeight: 600 }}>Overall:</span>
                                <span style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 900 }}>
                                    {summary.average_score}%
                                </span>
                            </div>
                            <div style={{ width: 1, background: 'rgba(255,255,255,0.3)' }} />
                            <div style={{ color: '#FFE4E4', fontSize: '0.82rem', fontWeight: 700 }}>
                                🔴 {summary.weak_count || 0} skills need practice
                            </div>
                            <div style={{ width: 1, background: 'rgba(255,255,255,0.3)' }} />
                            <div style={{ color: '#D1FAE5', fontSize: '0.82rem', fontWeight: 700 }}>
                                🟢 {summary.strong_count || 0} skills strong
                            </div>
                        </div>

                        {/* ── WEAK PRACTICE MODULES ── */}
                        {weakSkills.length > 0 && (
                            <>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                                    <h2 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, textShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
                                        📌 Your Focus Areas
                                    </h2>
                                    <span style={{
                                        background: 'rgba(255,255,255,0.2)', color: '#FFE4E4',
                                        padding: '3px 12px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                                    }}>Practice these skills</span>
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                                    gap: 20, marginBottom: 32,
                                }}>
                                    {weakSkills.map((skill, i) => {
                                        const mod = SKILL_META[skill.skill];
                                        return (
                                            <div key={skill.skill}
                                                onClick={() => goToPractice(skill.skill, skill.recommended_level)}
                                                style={{
                                                    ...card,
                                                    borderColor: `${mod.color}40`,
                                                    animation: `fadeIn 0.5s ease ${i * 0.1}s both`,
                                                    overflow: 'hidden',
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.transform = 'translateY(-6px)';
                                                    e.currentTarget.style.boxShadow = colors.cardHoverShadow;
                                                    e.currentTarget.style.borderColor = mod.color;
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                    e.currentTarget.style.boxShadow = colors.cardShadow;
                                                    e.currentTarget.style.borderColor = `${mod.color}40`;
                                                }}
                                            >
                                                {/* Top: Icon + Check circle */}
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                                                    <div style={{
                                                        width: 52, height: 52, borderRadius: 14,
                                                        background: mod.bgLight,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '1.6rem',
                                                    }}>
                                                        {mod.icon}
                                                    </div>
                                                    <div style={{
                                                        width: 32, height: 32, borderRadius: '50%',
                                                        background: `${mod.color}15`, border: `2px solid ${mod.color}40`,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        fontSize: '0.8rem', color: mod.color,
                                                    }}>⚡</div>
                                                </div>

                                                {/* Title */}
                                                <h3 style={{ color: colors.textDark, fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
                                                    {mod.title}
                                                </h3>

                                                {/* Level Badge */}
                                                <div style={{ marginBottom: 10 }}>
                                                    {getLevelBadge(skill.recommended_level)}
                                                </div>

                                                {/* Description */}
                                                <p style={{ color: colors.textMuted, fontSize: '0.82rem', lineHeight: 1.5, marginBottom: 16 }}>
                                                    {mod.desc}
                                                </p>

                                                {/* Meta tags */}
                                                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                                                    {skill.ielts_band && (
                                                        <span style={{
                                                            background: '#F9FAFB', border: '1px solid #E5E7EB',
                                                            padding: '4px 10px', borderRadius: 8,
                                                            color: colors.textMuted, fontSize: '0.72rem', fontWeight: 600,
                                                        }}>IELTS {skill.ielts_band}</span>
                                                    )}
                                                    <span style={{
                                                        background: `${skill.urgency.color}12`, border: `1px solid ${skill.urgency.color}30`,
                                                        padding: '4px 10px', borderRadius: 8,
                                                        color: skill.urgency.color, fontSize: '0.72rem', fontWeight: 700,
                                                    }}>{skill.urgency.text}</span>
                                                </div>

                                                {/* Score Strip at bottom (matching Learnify main site) */}
                                                <div style={{
                                                    margin: '0 -24px -24px -24px',
                                                    padding: '14px 24px',
                                                    background: mod.color,
                                                    borderRadius: '0 0 14px 14px',
                                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                                }}>
                                                    <div>
                                                        <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.65rem', fontWeight: 600, marginBottom: 2, letterSpacing: '0.5px' }}>
                                                            ✓ ASSESSMENT SCORE
                                                        </div>
                                                        <div style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 900 }}>
                                                            {skill.assessment_score}%
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'right' }}>
                                                        <div style={{ color: '#fff', fontSize: '0.78rem', fontWeight: 600 }}>
                                                            {getScoreLabel(skill.assessment_score)}
                                                        </div>
                                                        <div style={{
                                                            marginTop: 6, background: 'rgba(255,255,255,0.25)',
                                                            color: '#fff', padding: '6px 14px', borderRadius: 8,
                                                            fontSize: '0.78rem', fontWeight: 700,
                                                        }}>
                                                            Start Practice →
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}

                        {/* ── OTHER WEAK SKILLS (non-interactive → learning-path) ── */}
                        {otherWeakSkills.length > 0 && (
                            <>
                                <h2 style={{ color: '#fff', fontSize: '1.05rem', fontWeight: 700, marginBottom: 14, textShadow: '0 1px 4px rgba(0,0,0,0.1)' }}>
                                    📚 Also Needs Improvement
                                </h2>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                                    gap: 16, marginBottom: 32,
                                }}>
                                    {otherWeakSkills.map((skill, i) => (
                                        <div key={skill.skill}
                                            onClick={() => router.push(skill.route || '/pre-assessment/learning-path')}
                                            style={{
                                                ...card, padding: 20,
                                                borderColor: `${skill.color}40`,
                                                animation: `fadeIn 0.4s ease ${i * 0.08}s both`,
                                                overflow: 'hidden',
                                            }}
                                            onMouseEnter={e => {
                                                e.currentTarget.style.transform = 'translateY(-4px)';
                                                e.currentTarget.style.boxShadow = colors.cardHoverShadow;
                                            }}
                                            onMouseLeave={e => {
                                                e.currentTarget.style.transform = 'translateY(0)';
                                                e.currentTarget.style.boxShadow = colors.cardShadow;
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                                                <div style={{
                                                    width: 42, height: 42, borderRadius: 12,
                                                    background: `${skill.color}15`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontSize: '1.3rem',
                                                }}>{skill.emoji}</div>
                                                <div style={{ flex: 1 }}>
                                                    <h3 style={{ color: colors.textDark, fontSize: '0.95rem', fontWeight: 700 }}>{skill.name}</h3>
                                                    <div style={{ marginTop: 4 }}>{getLevelBadge(skill.recommended_level)}</div>
                                                </div>
                                            </div>

                                            {/* Score strip */}
                                            <div style={{
                                                margin: '12px -20px -20px -20px',
                                                padding: '10px 20px',
                                                background: skill.color,
                                                borderRadius: '0 0 14px 14px',
                                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                            }}>
                                                <div style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 900 }}>
                                                    {skill.assessment_score}%
                                                </div>
                                                <div style={{ color: '#fff', fontSize: '0.75rem', fontWeight: 600 }}>
                                                    {getScoreLabel(skill.assessment_score)} · Learning Path →
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {/* ALL GOOD */}
                        {weakSkills.length === 0 && otherWeakSkills.length === 0 && (
                            <div style={{ ...card, cursor: 'default', textAlign: 'center', padding: 50 }}>
                                <div style={{ fontSize: '3rem', marginBottom: 12 }}>🎉</div>
                                <h2 style={{ color: colors.green, fontSize: '1.3rem', fontWeight: 700, marginBottom: 8 }}>
                                    Excellent! All Skills are Strong
                                </h2>
                                <p style={{ color: colors.textMuted, fontSize: '0.9rem' }}>
                                    You scored 65%+ in all skills. Great job!
                                </p>
                            </div>
                        )}

                        {/* Retake Button */}
                        <div style={{ textAlign: 'center', marginTop: 8, marginBottom: 40 }}>
                            <button onClick={() => router.push('/pre-assessment')} style={{
                                padding: '10px 22px', borderRadius: 10,
                                border: '2px solid rgba(255,255,255,0.3)',
                                background: 'rgba(255,255,255,0.15)',
                                backdropFilter: 'blur(8px)',
                                color: '#fff', cursor: 'pointer', fontWeight: 600,
                                fontSize: '0.82rem', fontFamily: "'DM Sans', sans-serif",
                                transition: 'all 0.2s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                            >🔄 Retake Pre-Assessment</button>
                        </div>
                    </>
                )}
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
                @keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
                @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
            `}</style>
        </div>
    );
}