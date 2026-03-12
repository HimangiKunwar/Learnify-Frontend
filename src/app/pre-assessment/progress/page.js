'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Headphones, PenTool, Mic, FileText, BookMarked, Clock, ChevronRight, Home, Trophy, TrendingUp, BarChart3, Loader2, AlertCircle, Award, CheckCircle2, GraduationCap, Flame, Target, Star, Medal } from 'lucide-react';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "") + "/api/learning-path";
const SKILL_CONFIG = {
  vocabulary: { emoji: '📚', color: '#8B5CF6', name: 'Vocabulary' },
  grammar: { emoji: '📝', color: '#3B82F6', name: 'Grammar' },
  tenses: { emoji: '⏰', color: '#06B6D4', name: 'Tenses' },
  reading: { emoji: '📖', color: '#10B981', name: 'Reading' },
  listening: { emoji: '🎧', color: '#F59E0B', name: 'Listening' },
  writing: { emoji: '✍️', color: '#EF4444', name: 'Writing' },
  speaking: { emoji: '🎤', color: '#EC4899', name: 'Speaking' },
};

export default function ProgressPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [xpData, setXpData] = useState(null);
  const [badgeData, setBadgeData] = useState(null);
  const [error, setError] = useState(null);

  const getHeaders = () => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('access_token') || localStorage.getItem('token')) : '';
    return { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' };
  };

  useEffect(() => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('access_token') || localStorage.getItem('token')) : null;
    if (!token) { router.push('/login'); return; }
    Promise.all([
      fetch(`${API_BASE_URL}/comparison/`, { headers: getHeaders() }).then(r => r.json()),
      fetch(`${API_BASE_URL}/xp/`, { headers: getHeaders() }).then(r => r.json()),
      fetch(`${API_BASE_URL}/badges/`, { headers: getHeaders() }).then(r => r.json()),
    ]).then(([comp, xp, badge]) => {
      if (comp.success) setData(comp);
      if (xp.success) setXpData(xp);
      if (badge.success) setBadgeData(badge);
    }).catch(() => setError('Could not load progress')).finally(() => setLoading(false));
  }, []);

  const getScoreColor = (s) => s >= 80 ? '#10B981' : s >= 65 ? '#3B82F6' : s >= 50 ? '#F59E0B' : s >= 30 ? '#F97316' : '#EF4444';

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', color: 'white' }}><Loader2 size={48} style={{ animation: 'spin 1s linear infinite' }} /><p>Loading progress...</p><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>
    </div>
  );

  const overall = data?.overall || {}, comparisons = data?.comparisons || [], xp = xpData?.xp || {}, allLevels = xpData?.all_levels || [], badges = badgeData?.badges || [], closeToBadge = badgeData?.close_to_badge || [];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
      <nav style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #10B981, #059669)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><TrendingUp size={28} color="white" /></div>
            <div><div style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>Progress & Scores</div><div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>Track your improvement</div></div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button onClick={() => router.push('/pre-assessment/today')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 10, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}><Target size={18} />Today</button>
            <button onClick={() => router.push('/pre-assessment/learning-path')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 10, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}><BookOpen size={18} />Learning Path</button>
            <button onClick={() => router.push('/dashboard')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 10, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}><Home size={18} />Dashboard</button>
          </div>
        </div>
      </nav>

      <div style={{ padding: '32px 24px' }}><div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {error && <div style={{ background: '#FEE2E2', border: '1px solid #EF4444', borderRadius: 12, padding: '16px 20px', marginBottom: 24, color: '#991B1B', display: 'flex', alignItems: 'center', gap: 12 }}><AlertCircle size={20} />{error}</div>}

        {/* Overall Summary */}
        <div style={{ background: 'white', borderRadius: 24, padding: 40, marginBottom: 28, textAlign: 'center' }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>📊</div>
          <h1 style={{ fontSize: 32, fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea, #764ba2)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>Your English Progress</h1>
          <p style={{ fontSize: 16, color: '#6B7280', marginBottom: 32 }}>Pre-assessment vs estimated current performance</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ padding: '24px 32px', background: '#FEE2E2', borderRadius: 16, textAlign: 'center', minWidth: 140 }}>
              <div style={{ fontSize: 14, color: '#991B1B', marginBottom: 4 }}>Pre-Assessment</div>
              <div style={{ fontSize: 40, fontWeight: 'bold', color: '#EF4444' }}>{overall.pre_score || 0}%</div>
              <div style={{ fontSize: 13, color: '#6B7280' }}>CEFR: {overall.pre_cefr || 'A1'} · IELTS: {overall.pre_ielts || '4.0'}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}><ChevronRight size={32} color="#D1D5DB" /></div>
            <div style={{ padding: '24px 32px', background: '#D1FAE5', borderRadius: 16, textAlign: 'center', minWidth: 140 }}>
              <div style={{ fontSize: 14, color: '#065F46', marginBottom: 4 }}>Estimated Now</div>
              <div style={{ fontSize: 40, fontWeight: 'bold', color: '#10B981' }}>{overall.estimated_current || 0}%</div>
              <div style={{ fontSize: 13, color: '#6B7280' }}>CEFR: {overall.current_cefr || 'A1'} · IELTS: {overall.current_ielts || '4.0'}</div>
            </div>
            {(overall.improvement || 0) > 0 && <div style={{ padding: '24px 32px', background: '#EDE9FE', borderRadius: 16, textAlign: 'center', minWidth: 140 }}>
              <div style={{ fontSize: 14, color: '#5B21B6', marginBottom: 4 }}>Improvement</div>
              <div style={{ fontSize: 40, fontWeight: 'bold', color: '#8B5CF6' }}>+{Math.round(overall.improvement)}%</div>
              <div style={{ fontSize: 13, color: '#6B7280' }}>Keep going! 🚀</div>
            </div>}
          </div>
        </div>

        {/* Skill Breakdown */}
        <div style={{ background: 'white', borderRadius: 24, padding: 32, marginBottom: 28 }}>
          <h2 style={{ fontSize: 22, fontWeight: 'bold', color: '#1F2937', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}><BarChart3 size={24} color="#3B82F6" /> Skill-by-Skill Breakdown</h2>
          {comparisons.map(comp => { const cfg = SKILL_CONFIG[comp.skill] || {}; const impColor = comp.improvement > 10 ? '#10B981' : comp.improvement > 0 ? '#3B82F6' : '#9CA3AF'; return (
            <div key={comp.skill} style={{ padding: '20px 24px', borderRadius: 16, background: `${cfg.color}06`, border: `1px solid ${cfg.color}12`, marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: `${cfg.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{cfg.emoji}</div>
                  <div><div style={{ fontWeight: 700, color: '#1F2937', fontSize: 16 }}>{cfg.name}</div><div style={{ fontSize: 12, color: '#6B7280' }}>{comp.completed_lessons}/{comp.total_lessons} lessons · Quiz avg: {comp.avg_quiz_score}%</div></div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {comp.badge && <span style={{ fontSize: 22 }}>{comp.badge.emoji}</span>}
                  <div style={{ padding: '4px 12px', borderRadius: 20, background: `${impColor}15`, color: impColor, fontWeight: 700, fontSize: 14 }}>
                    {comp.improvement > 0 ? '+' : ''}{Math.round(comp.improvement)}%
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 20 }}>
                <div style={{ flex: 1 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontSize: 12, color: '#9CA3AF' }}>Pre</span><span style={{ fontSize: 12, fontWeight: 600, color: getScoreColor(comp.pre_score) }}>{Math.round(comp.pre_score)}%</span></div><div style={{ height: 8, background: '#F3F4F6', borderRadius: 4, overflow: 'hidden' }}><div style={{ height: '100%', width: `${comp.pre_score}%`, background: `${getScoreColor(comp.pre_score)}80`, borderRadius: 4 }} /></div></div>
                <div style={{ flex: 1 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontSize: 12, color: '#9CA3AF' }}>Now</span><span style={{ fontSize: 12, fontWeight: 600, color: getScoreColor(comp.estimated_current) }}>{Math.round(comp.estimated_current)}%</span></div><div style={{ height: 8, background: '#F3F4F6', borderRadius: 4, overflow: 'hidden' }}><div style={{ height: '100%', width: `${comp.estimated_current}%`, background: getScoreColor(comp.estimated_current), borderRadius: 4, transition: 'width 0.8s' }} /></div></div>
              </div>
              <div style={{ marginTop: 10 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}><span style={{ fontSize: 12, color: '#9CA3AF' }}>Path Progress</span><span style={{ fontSize: 12, fontWeight: 600, color: cfg.color }}>{comp.progress_percent}%</span></div><div style={{ height: 5, background: '#F3F4F6', borderRadius: 3, overflow: 'hidden' }}><div style={{ height: '100%', width: `${comp.progress_percent}%`, background: cfg.color, borderRadius: 3, transition: 'width 0.8s' }} /></div></div>
            </div>
          ); })}
        </div>

        {/* XP Levels & Badges */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
          <div style={{ background: 'white', borderRadius: 24, padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}><Star size={22} color="#F59E0B" /> XP Level Journey</h2>
            {allLevels.map(lvl => { const isCur = xp.level === lvl.level; const isPast = (xp.current_xp || 0) >= lvl.min_xp; return (
              <div key={lvl.level} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 10, background: isCur ? '#EDE9FE' : isPast ? '#F0FDF4' : '#F9FAFB', border: isCur ? '2px solid #8B5CF6' : '1px solid transparent', marginBottom: 4 }}>
                <span style={{ fontSize: 20 }}>{lvl.emoji}</span>
                <span style={{ flex: 1, fontWeight: isCur ? 700 : 500, color: isCur ? '#5B21B6' : isPast ? '#065F46' : '#6B7280', fontSize: 14 }}>Lv.{lvl.level} {lvl.name}</span>
                <span style={{ fontSize: 12, color: '#9CA3AF' }}>{lvl.min_xp} XP</span>
                {isPast && !isCur && <CheckCircle2 size={16} color="#10B981" />}
                {isCur && <span style={{ fontSize: 12, fontWeight: 600, color: '#8B5CF6' }}>← You</span>}
              </div>
            ); })}
          </div>

          <div style={{ background: 'white', borderRadius: 24, padding: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}><Medal size={22} color="#EC4899" /> Mastery Badges</h2>
            {badges.length > 0 ? badges.map(b => { const cfg = SKILL_CONFIG[b.skill] || {}; return (
              <div key={b.skill} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 12, background: `${cfg.color}08`, border: `1px solid ${cfg.color}20`, marginBottom: 8 }}>
                <span style={{ fontSize: 26 }}>{{ bronze: '🥉', silver: '🥈', gold: '🥇', platinum: '💎' }[b.badge_level] || '🏅'}</span>
                <div style={{ flex: 1 }}><div style={{ fontWeight: 600 }}>{cfg.name} {b.badge_level.charAt(0).toUpperCase() + b.badge_level.slice(1)}</div><div style={{ fontSize: 12, color: '#6B7280' }}>Quiz avg: {b.avg_score}%</div></div>
                <CheckCircle2 size={20} color="#10B981" />
              </div>
            ); }) : <div style={{ textAlign: 'center', padding: 24, color: '#9CA3AF' }}><Award size={36} style={{ opacity: 0.4, marginBottom: 8 }} /><p style={{ fontSize: 14 }}>Complete all modules in a skill to earn badges!</p></div>}

            {closeToBadge.length > 0 && <>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: '#1F2937', margin: '20px 0 10px' }}>🔜 Almost There!</h3>
              {closeToBadge.map(item => { const cfg = SKILL_CONFIG[item.skill] || {}; return (
                <div key={item.skill} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: '#FEF3C7', border: '1px solid #FCD34D', marginBottom: 6 }}>
                  <span>{cfg.emoji}</span><div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 13, color: '#92400E' }}>{cfg.name} — {item.progress}%</div><div style={{ fontSize: 11, color: '#B45309' }}>{item.remaining} lessons left</div></div>
                  <button onClick={() => router.push('/pre-assessment/learning-path')} style={{ padding: '4px 12px', background: '#F59E0B', color: 'white', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 11 }}>Continue →</button>
                </div>
              ); })}
            </>}

            {badgeData?.has_champion_badge && <div style={{ marginTop: 20, padding: 24, borderRadius: 16, background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)', textAlign: 'center', border: '2px solid #F59E0B' }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>👑</div>
              <div style={{ fontSize: 20, fontWeight: 'bold', color: '#92400E' }}>English Champion!</div>
              <div style={{ fontSize: 14, color: '#B45309' }}>All skill badges earned!</div>
            </div>}
          </div>
        </div>
      </div></div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @media(max-width:900px){div[style*="grid-template-columns: 1fr 1fr"]{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
