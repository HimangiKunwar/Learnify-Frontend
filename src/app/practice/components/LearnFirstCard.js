'use client';

/**
 * LearnFirstCard — Shared component for all practice modules
 * Shows pre-learning content before practice: vocabulary, tips, rules, examples, model answers, etc.
 * 
 * Usage:
 *   <LearnFirstCard
 *       type="listening"          // listening | speaking | writing | grammar | reading | vocabulary
 *       data={selectedItem}       // The clip/topic/exercise/passage object
 *       onStart={() => ...}       // Called when "Start Practice" is clicked
 *       onBack={() => ...}        // Called when "Back" is clicked
 *       skillColor="#8B5CF6"      // Module accent color
 *       skillColorLight="#F3F0FF" // Module light accent
 *   />
 */

import { useState } from 'react';

const c = {
    card: '#FFFFFF', cardShadow: '0 4px 20px rgba(0,0,0,0.08)', cardBorder: '#E5E7EB',
    text: '#1F2937', textMedium: '#4B5563', muted: '#6B7280',
    green: '#22C55E', greenLight: '#F0FDF4', red: '#EF4444', redLight: '#FEF2F2',
    blue: '#3B82F6', blueLight: '#EFF6FF', purple: '#8B5CF6', purpleLight: '#F5F3FF',
    amber: '#F59E0B',
};

const cardStyle = {
    background: c.card, borderRadius: 14, padding: 20,
    boxShadow: c.cardShadow, border: `1px solid ${c.cardBorder}`,
};

const SectionToggle = ({ title, emoji, isOpen, onToggle, count, children }) => (
    <div style={{ ...cardStyle, marginBottom: 12 }}>
        <button onClick={onToggle} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            width: '100%', background: 'none', border: 'none', cursor: 'pointer',
            padding: 0, fontFamily: "'DM Sans', sans-serif",
        }}>
            <h3 style={{ color: c.text, fontSize: '0.95rem', fontWeight: 700 }}>
                {emoji} {title} {count ? `(${count})` : ''}
            </h3>
            <span style={{ color: c.muted, fontSize: '1.1rem' }}>{isOpen ? '▼' : '▶'}</span>
        </button>
        {isOpen && <div style={{ marginTop: 12 }}>{children}</div>}
    </div>
);

export default function LearnFirstCard({ type, data, onStart, onBack, skillColor = '#7C5CFC', skillColorLight = '#F3F0FF' }) {
    const [sections, setSections] = useState({
        vocabulary: true, tips: true, rules: false, examples: true,
        mistakes: false, memoryTips: false, structure: true, model: false,
        format: true, criteria: false, samples: false, phrases: false, strategy: true,
    });

    const toggle = (key) => setSections(prev => ({ ...prev, [key]: !prev[key] }));

    const btnStyle = (bg, color = '#fff') => ({
        padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
        fontWeight: 600, fontSize: '0.9rem', fontFamily: "'DM Sans', sans-serif",
        background: bg, color, transition: 'all 0.2s',
    });

    // ── Key Vocabulary Section (Listening, Speaking, Reading) ──
    const renderVocabulary = (vocab) => {
        if (!vocab?.length) return null;
        return (
            <SectionToggle title="Key Vocabulary" emoji="📚" isOpen={sections.vocabulary}
                onToggle={() => toggle('vocabulary')} count={vocab.length}>
                <div style={{ display: 'grid', gap: 8 }}>
                    {vocab.map((v, i) => (
                        <div key={i} style={{
                            padding: '12px 14px', borderRadius: 10,
                            background: '#F8FAFC', border: '1px solid #E2E8F0',
                            display: 'flex', alignItems: 'flex-start', gap: 10,
                        }}>
                            <span style={{
                                background: `${skillColor}15`, color: skillColor,
                                padding: '2px 10px', borderRadius: 6, fontSize: '0.78rem', fontWeight: 800,
                                whiteSpace: 'nowrap',
                            }}>{v.word}</span>
                            <div>
                                <span style={{ color: c.text, fontSize: '0.84rem', fontWeight: 600 }}>{v.meaning}</span>
                                {v.example && (
                                    <div style={{ color: c.muted, fontSize: '0.78rem', fontStyle: 'italic', marginTop: 2 }}>
                                        "{v.example}"
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Tips Section (Listening tips, Writing tips) ──
    const renderTips = (tips, title = 'Tips', emoji = '💡') => {
        if (!tips?.length) return null;
        return (
            <SectionToggle title={title} emoji={emoji} isOpen={sections.tips}
                onToggle={() => toggle('tips')} count={tips.length}>
                <div style={{ display: 'grid', gap: 6 }}>
                    {tips.map((tip, i) => (
                        <div key={i} style={{
                            display: 'flex', alignItems: 'flex-start', gap: 8,
                            padding: '10px 14px', borderRadius: 8, background: '#FFFBEB',
                        }}>
                            <span style={{ color: c.amber, flexShrink: 0 }}>💡</span>
                            <span style={{ color: '#78350F', fontSize: '0.84rem', lineHeight: 1.5 }}>{tip}</span>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Grammar: Rules ──
    const renderRules = (rules) => {
        if (!rules) return null;
        return (
            <SectionToggle title="Rules & Explanation" emoji="📖" isOpen={sections.rules}
                onToggle={() => toggle('rules')}>
                <div style={{
                    padding: '14px 16px', background: c.blueLight, borderRadius: 10,
                    borderLeft: `4px solid ${c.blue}`,
                }}>
                    <pre style={{
                        color: c.text, fontSize: '0.84rem', lineHeight: 1.7,
                        fontFamily: "'DM Sans', sans-serif", whiteSpace: 'pre-wrap', margin: 0,
                    }}>{rules}</pre>
                </div>
            </SectionToggle>
        );
    };

    // ── Grammar: Examples ──
    const renderExamples = (examples) => {
        if (!examples?.length) return null;
        return (
            <SectionToggle title="Examples" emoji="✅" isOpen={sections.examples}
                onToggle={() => toggle('examples')} count={examples.length}>
                <div style={{ display: 'grid', gap: 8 }}>
                    {examples.map((ex, i) => (
                        <div key={i} style={{
                            padding: '12px 14px', borderRadius: 10,
                            background: '#FAFAFA', border: '1px solid #F0F0F0',
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                <span style={{
                                    background: c.greenLight, color: c.green,
                                    padding: '2px 8px', borderRadius: 4, fontSize: '0.7rem', fontWeight: 700,
                                }}>#{i + 1}</span>
                            </div>
                            <div style={{ display: 'grid', gap: 4 }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '6px 10px', borderRadius: 6, background: c.greenLight }}>
                                    <span style={{ color: c.green, fontWeight: 800, flexShrink: 0 }}>OK</span>
                                    <span style={{ color: '#166534', fontSize: '0.84rem', fontWeight: 600 }}>{ex.correct}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '6px 10px', borderRadius: 6, background: c.redLight }}>
                                    <span style={{ color: c.red, fontWeight: 800, flexShrink: 0 }}>NO</span>
                                    <span style={{ color: '#991B1B', fontSize: '0.84rem', fontWeight: 600, textDecoration: 'line-through' }}>{ex.incorrect}</span>
                                </div>
                                {ex.rule && (
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '6px 10px', borderRadius: 6, background: c.blueLight }}>
                                        <span style={{ color: c.blue, fontWeight: 800, flexShrink: 0 }}>WHY</span>
                                        <span style={{ color: '#1E40AF', fontSize: '0.8rem', fontStyle: 'italic' }}>{ex.rule}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Grammar: Common Mistakes ──
    const renderMistakes = (mistakes) => {
        if (!mistakes?.length) return null;
        return (
            <SectionToggle title="Common Mistakes" emoji="Warning" isOpen={sections.mistakes}
                onToggle={() => toggle('mistakes')} count={mistakes.length}>
                <div style={{ display: 'grid', gap: 8 }}>
                    {mistakes.map((m, i) => (
                        <div key={i} style={{ padding: '10px 14px', borderRadius: 8, background: '#FFF7ED', border: '1px solid #FED7AA' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                                <span style={{ color: c.red, fontSize: '0.82rem', fontWeight: 700 }}>{m.mistake}</span>
                                <span style={{ color: c.muted, fontSize: '0.8rem' }}>--{'>'}</span>
                                <span style={{ color: c.green, fontSize: '0.82rem', fontWeight: 700 }}>{m.correction}</span>
                            </div>
                            {m.why && <p style={{ color: '#92400E', fontSize: '0.78rem', fontStyle: 'italic', margin: 0 }}>{m.why}</p>}
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Grammar: Memory Tips ──
    const renderMemoryTips = (tips) => {
        if (!tips?.length) return null;
        return (
            <SectionToggle title="Memory Tips & Tricks" emoji="Brain" isOpen={sections.memoryTips}
                onToggle={() => toggle('memoryTips')} count={tips.length}>
                <div style={{ display: 'grid', gap: 6 }}>
                    {tips.map((tip, i) => (
                        <div key={i} style={{
                            display: 'flex', alignItems: 'flex-start', gap: 8,
                            padding: '10px 14px', borderRadius: 8, background: c.purpleLight, border: '1px solid #E9D5FF',
                        }}>
                            <span style={{ fontSize: '1rem', flexShrink: 0 }}>*</span>
                            <span style={{ color: '#581C87', fontSize: '0.84rem', lineHeight: 1.5 }}>{tip}</span>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Speaking: Structure Guide ──
    const renderStructureGuide = (guide) => {
        if (!guide?.length) return null;
        return (
            <SectionToggle title="How to Structure Your Response" emoji="Steps" isOpen={sections.structure}
                onToggle={() => toggle('structure')} count={guide.length}>
                <div style={{ display: 'grid', gap: 10 }}>
                    {guide.map((step, i) => (
                        <div key={i} style={{
                            padding: '14px 16px', borderRadius: 10,
                            background: i % 2 === 0 ? c.blueLight : c.greenLight,
                            borderLeft: `4px solid ${i % 2 === 0 ? c.blue : c.green}`,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                <span style={{
                                    width: 24, height: 24, borderRadius: '50%',
                                    background: i % 2 === 0 ? c.blue : c.green, color: '#fff',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '0.7rem', fontWeight: 800,
                                }}>{step.step || i + 1}</span>
                                <span style={{ color: c.text, fontSize: '0.88rem', fontWeight: 700 }}>{step.instruction}</span>
                            </div>
                            {step.example && (
                                <p style={{ color: c.textMedium, fontSize: '0.82rem', lineHeight: 1.5, fontStyle: 'italic', margin: '4px 0 0 32px' }}>
                                    "{step.example}"
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Speaking: Sentence Starters ──
    const renderSentenceStarters = (starters) => {
        if (!starters?.length) return null;
        return (
            <SectionToggle title="Sentence Starters You Can Use" emoji="Speech" isOpen={sections.phrases}
                onToggle={() => toggle('phrases')} count={starters.length}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {starters.map((s, i) => (
                        <span key={i} style={{
                            padding: '8px 14px', borderRadius: 10,
                            background: '#F8FAFC', border: '1px solid #E2E8F0',
                            fontSize: '0.82rem', color: c.text, fontWeight: 500,
                        }}>"{s}"</span>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Speaking/Writing: Model Answer ──
    const renderModelAnswer = (answer, title = 'Model Answer') => {
        if (!answer) return null;
        return (
            <SectionToggle title={title} emoji="Star" isOpen={sections.model}
                onToggle={() => toggle('model')}>
                <div style={{
                    padding: '16px', borderRadius: 10, background: c.greenLight,
                    border: '1px solid #BBF7D0', fontSize: '0.86rem', lineHeight: 1.8,
                    color: '#166534', whiteSpace: 'pre-wrap',
                }}>{answer}</div>
            </SectionToggle>
        );
    };

    // ── Writing: Format Guide ──
    const renderFormatGuide = (guide) => {
        if (!guide || Object.keys(guide).length === 0) return null;
        const colors = [c.blueLight, c.greenLight, c.purpleLight, '#FFF7ED'];
        const borders = [c.blue, c.green, c.purple, c.amber];
        return (
            <SectionToggle title="Structure Guide" emoji="Clipboard" isOpen={sections.format}
                onToggle={() => toggle('format')} count={Object.keys(guide).length}>
                <div style={{ display: 'grid', gap: 10 }}>
                    {Object.entries(guide).map(([section, text], i) => (
                        <div key={section} style={{
                            padding: '14px 16px', borderRadius: 10,
                            background: colors[i % colors.length],
                            borderLeft: `4px solid ${borders[i % borders.length]}`,
                        }}>
                            <span style={{ color: c.text, fontSize: '0.88rem', fontWeight: 700, textTransform: 'capitalize' }}>
                                {section.replace(/_/g, ' ')}
                            </span>
                            <p style={{ color: c.textMedium, fontSize: '0.82rem', lineHeight: 1.6, margin: '4px 0 0' }}>{text}</p>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Writing: Scoring Criteria ──
    const renderScoringCriteria = (criteria) => {
        if (!criteria?.length) return null;
        return (
            <SectionToggle title="What Will Be Scored" emoji="Star" isOpen={sections.criteria}
                onToggle={() => toggle('criteria')} count={criteria.length}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                    {criteria.map((sc, i) => (
                        <div key={i} style={{ padding: '10px 12px', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                            <div style={{ color: c.text, fontSize: '0.82rem', fontWeight: 700, marginBottom: 2 }}>{sc.criterion}</div>
                            <div style={{ color: c.muted, fontSize: '0.74rem', lineHeight: 1.4 }}>{sc.description}</div>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Writing: Sample Essays ──
    const renderSampleEssays = (samples) => {
        if (!samples?.length) return null;
        const [active, setActive] = useState(0);
        const s = samples[active];
        return (
            <SectionToggle title="Sample Essays" emoji="Document" isOpen={sections.samples}
                onToggle={() => toggle('samples')} count={samples.length}>
                <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    {samples.map((sam, i) => (
                        <button key={i} onClick={(e) => { e.stopPropagation(); setActive(i); }} style={{
                            ...btnStyle(active === i ? (sam.band >= 7 ? c.green : c.amber) : '#F3F4F6',
                                active === i ? '#fff' : c.text),
                            padding: '6px 14px', fontSize: '0.78rem', flex: 1,
                        }}>Band {sam.band}</button>
                    ))}
                </div>
                <div style={{ padding: '14px', borderRadius: 10, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '0.84rem', lineHeight: 1.7, whiteSpace: 'pre-wrap', color: c.text }}>
                    {s.essay}
                </div>
                {s.feedback && (
                    <div style={{ marginTop: 8, padding: '10px 14px', borderRadius: 8, background: s.band >= 7 ? c.greenLight : '#FEF3C7', fontSize: '0.8rem', color: c.textMedium, lineHeight: 1.5 }}>
                        <strong>{s.band >= 7 ? 'Why this is strong:' : 'Why this needs improvement:'}</strong> {s.feedback}
                    </div>
                )}
            </SectionToggle>
        );
    };

    // ── Writing: Useful Phrases ──
    const renderUsefulPhrases = (phrases) => {
        if (!phrases?.length) return null;
        return (
            <SectionToggle title="Useful Phrases" emoji="Speaking" isOpen={sections.phrases}
                onToggle={() => toggle('phrases')} count={phrases.length}>
                <div style={{ display: 'grid', gap: 10 }}>
                    {phrases.map((cat, i) => (
                        <div key={i}>
                            <div style={{ color: skillColor, fontSize: '0.8rem', fontWeight: 700, marginBottom: 4 }}>{cat.category}</div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                {cat.phrases?.map((p, j) => (
                                    <span key={j} style={{ padding: '6px 12px', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0', fontSize: '0.78rem', color: c.text }}>
                                        "{p}"
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </SectionToggle>
        );
    };

    // ── Reading: Strategy ──
    const renderReadingStrategy = (strategy) => {
        if (!strategy) return null;
        return (
            <SectionToggle title="Reading Strategy" emoji="Target" isOpen={sections.strategy}
                onToggle={() => toggle('strategy')}>
                <div style={{
                    padding: '14px 16px', background: c.blueLight, borderRadius: 10,
                    borderLeft: `4px solid ${c.blue}`, fontSize: '0.86rem', lineHeight: 1.7, color: '#1E40AF',
                }}>{strategy}</div>
            </SectionToggle>
        );
    };

    // ═══════════════════════════
    // RENDER BY MODULE TYPE
    // ═══════════════════════════
    return (
        <div>
            {/* Header */}
            <div style={{
                ...cardStyle, marginBottom: 14, padding: '18px 22px',
                borderLeft: `5px solid ${skillColor}`, background: skillColorLight,
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: '1.2rem' }}>
                        {type === 'listening' ? '🎧' : type === 'speaking' ? '🎤' : type === 'writing' ? '✍️' : type === 'grammar' ? '📝' : type === 'reading' ? '📖' : '📚'}
                    </span>
                    <span style={{ fontSize: '0.95rem', fontWeight: 800, color: c.text }}>
                        Learn First: {data?.title}
                    </span>
                </div>
                <p style={{ color: c.textMedium, fontSize: '0.82rem', margin: 0 }}>
                    Study the material below before starting practice
                </p>
            </div>

            {/* MODULE-SPECIFIC SECTIONS */}

            {type === 'listening' && (
                <>
                    {renderVocabulary(data?.key_vocabulary)}
                    {renderTips(data?.listening_tips, 'Listening Tips', '🎧')}
                </>
            )}

            {type === 'speaking' && (
                <>
                    {renderVocabulary(data?.key_vocabulary)}
                    {renderStructureGuide(data?.structure_guide)}
                    {renderSentenceStarters(data?.sentence_starters)}
                    {renderModelAnswer(data?.model_answer)}
                    {renderTips(data?.tips, 'Speaking Tips', '🎤')}
                </>
            )}

            {type === 'writing' && (
                <>
                    {renderFormatGuide(data?.format_guide)}
                    {renderScoringCriteria(data?.scoring_criteria)}
                    {renderSampleEssays(data?.sample_essays)}
                    {renderUsefulPhrases(data?.useful_phrases)}
                    {renderTips(data?.tips, 'Writing Tips', '✍️')}
                </>
            )}

            {type === 'grammar' && (
                <>
                    {renderRules(data?.detailed_rules || data?.explanation)}
                    {renderExamples(data?.examples)}
                    {renderMistakes(data?.common_mistakes)}
                    {renderMemoryTips(data?.memory_tips)}
                </>
            )}

            {type === 'reading' && (
                <>
                    {renderReadingStrategy(data?.reading_strategy)}
                    {renderVocabulary(data?.pre_reading_vocab || data?.vocabulary_highlights)}
                </>
            )}

            {type === 'vocabulary' && (
                <>
                    {renderVocabulary(data?.extra_examples?.map((ex, i) => ({ word: `Example ${i+1}`, meaning: ex })) || [])}
                </>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
                <button onClick={onBack} style={{
                    ...btnStyle('rgba(255,255,255,0.2)', '#fff'),
                    border: '2px solid rgba(255,255,255,0.3)',
                }}>Back</button>
                <button onClick={onStart} style={{
                    ...btnStyle(c.green), flex: 1,
                    boxShadow: `0 4px 16px ${c.green}40`,
                    fontSize: '1rem', padding: '14px 24px',
                }}>
                    I am Ready - Start Practice
                </button>
            </div>
        </div>
    );
}
