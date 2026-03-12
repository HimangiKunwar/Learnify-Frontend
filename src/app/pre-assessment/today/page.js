'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Headphones, PenTool, Mic, FileText, BookMarked, Clock, ChevronRight, Play, CheckCircle2, Trophy, Target, Home, Star, Zap, BarChart3, Award, Sparkles, GraduationCap, Loader2, AlertCircle, Flame, Calendar, Gift, RefreshCw, TrendingUp, Medal, Timer } from 'lucide-react';

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api").replace(/\/$/, "") + "/api/learning-path";

const SKILL_CONFIG = {
  vocabulary: { emoji: '📚', color: '#8B5CF6', icon: BookMarked, name: 'Vocabulary' },
  grammar: { emoji: '📝', color: '#3B82F6', icon: PenTool, name: 'Grammar' },
  tenses: { emoji: '⏰', color: '#06B6D4', icon: Clock, name: 'Tenses' },
  reading: { emoji: '📖', color: '#10B981', icon: FileText, name: 'Reading' },
  listening: { emoji: '🎧', color: '#F59E0B', icon: Headphones, name: 'Listening' },
  writing: { emoji: '✍️', color: '#EF4444', icon: PenTool, name: 'Writing' },
  speaking: { emoji: '🎤', color: '#EC4899', icon: Mic, name: 'Speaking' },
};

export default function TodayPlanPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [claimingId, setClaimingId] = useState(null);

  const getHeaders = () => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('access_token') || localStorage.getItem('token')) : '';
    return { 'Content-Type': 'application/json', 'Authorization': token ? `Bearer ${token}` : '' };
  };

  useEffect(() => {
    const token = typeof window !== 'undefined' ? (localStorage.getItem('access_token') || localStorage.getItem('token')) : null;
    if (!token) { router.push('/login'); return; }
    fetch(`${API_BASE_URL}/today/`, { headers: getHeaders() })
      .then(r => r.json()).then(json => { if (json.success) setData(json); else setError(json.error); })
      .catch(() => setError('Could not connect')).finally(() => setLoading(false));
  }, []);

  const claimChallenge = async (id) => {
    setClaimingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/challenges/${id}/claim/`, { method: 'POST', headers: getHeaders() });
      const json = await res.json();
      if (json.success) { setNotification({ msg: `🎉 ${json.message}`, type: 'success' }); setTimeout(() => setNotification(null), 3000); }
    } catch {} finally { setClaimingId(null); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', color: 'white' }}><Loader2 size={48} style={{ animation: 'spin 1s linear infinite' }} /><p>Loading plan...</p><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>
    </div>
  );

  const xp = data?.xp || {}, today = data?.today || {}, reviews = data?.reviews || {}, challenges = data?.challenges || {}, stats = data?.stats || {}, badges = data?.badges || [], skillOrder = data?.skill_order || [];

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
      {notification && <div style={{ position: 'fixed', top: 20, right: 20, padding: '16px 24px', background: '#10B981', color: 'white', borderRadius: 12, zIndex: 1000, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>{notification.msg}</div>}

      <nav style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, #f093fb, #f5576c)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Calendar size={28} color="white" /></div>
            <div><div style={{ fontSize: 24, fontWeight: 'bold', color: 'white' }}>Today's Plan</div><div style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)' }}>{today.day_name}, {today.date}</div></div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            {xp.emoji && <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: 10, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}><span>{xp.emoji}</span><span style={{ fontWeight: 'bold' }}>Lv.{xp.level}</span><span style={{ fontSize: 12, opacity: 0.8 }}>{xp.name}</span></div>}
            <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: 10, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}><Trophy size={18} /><b>{stats.total_points || 0}</b><span style={{ fontSize: 12, opacity: 0.8 }}>XP</span></div>
            {stats.current_streak > 0 && <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.2)', borderRadius: 10, color: 'white', display: 'flex', alignItems: 'center', gap: 8 }}><Flame size={18} /><b>{stats.current_streak}</b></div>}
            <button onClick={() => router.push('/pre-assessment/learning-path')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 10, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}><BookOpen size={18} />Learning Path</button>
            <button onClick={() => router.push('/dashboard')} style={{ padding: '10px 20px', background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 10, color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}><Home size={18} />Dashboard</button>
          </div>
        </div>
      </nav>

      <div style={{ padding: '32px 24px' }}><div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {error && <div style={{ background: '#FEE2E2', border: '1px solid #EF4444', borderRadius: 12, padding: '16px 20px', marginBottom: 24, color: '#991B1B', display: 'flex', alignItems: 'center', gap: 12 }}><AlertCircle size={20} />{error}</div>}

        {!data?.has_plan ? (
          <div style={{ background: 'white', borderRadius: 24, padding: '60px 40px', textAlign: 'center' }}>
            <div style={{ fontSize: 80, marginBottom: 24 }}>🎉</div><h2 style={{ fontSize: 28, color: '#1F2937', marginBottom: 16 }}>All Caught Up!</h2>
            <p style={{ fontSize: 16, color: '#6B7280', marginBottom: 32 }}>Complete the pre-assessment or keep practicing.</p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => router.push('/pre-assessment')} style={{ padding: '16px 32px', background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: 12, fontWeight: 'bold', cursor: 'pointer' }}>Take Assessment</button>
              <button onClick={() => router.push('/pre-assessment/learning-path')} style={{ padding: '16px 32px', background: 'white', color: '#667eea', border: '2px solid #667eea', borderRadius: 12, fontWeight: 'bold', cursor: 'pointer' }}>Learning Path</button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
            {/* LEFT */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* XP Bar */}
              {xp.level && <div style={{ background: 'white', borderRadius: 20, padding: '24px 28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ fontSize: 32 }}>{xp.emoji}</span><div><div style={{ fontSize: 18, fontWeight: 'bold', color: '#1F2937' }}>Level {xp.level} — {xp.name}</div><div style={{ fontSize: 13, color: '#6B7280' }}>{xp.current_xp} XP</div></div></div>
                  {xp.next_level && <div style={{ textAlign: 'right' }}><div style={{ fontSize: 12, color: '#6B7280' }}>Next: {xp.next_level.emoji} {xp.next_level.name}</div><div style={{ fontSize: 12, color: '#8B5CF6', fontWeight: 600 }}>{xp.xp_to_next} XP to go</div></div>}
                </div>
                <div style={{ height: 12, background: '#F3F4F6', borderRadius: 6, overflow: 'hidden' }}><div style={{ height: '100%', width: `${xp.progress_to_next || 0}%`, background: 'linear-gradient(90deg, #667eea, #764ba2)', borderRadius: 6, transition: 'width 0.5s' }} /></div>
              </div>}

              {/* Due Reviews */}
              {reviews.due_count > 0 && <div style={{ background: 'white', borderRadius: 20, padding: '24px 28px', border: '2px solid #FCD34D' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}><RefreshCw size={20} color="#D97706" /><div><h3 style={{ margin: 0, fontSize: 17, color: '#1F2937' }}>📅 Daily Reviews</h3><p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>{reviews.due_count} due · ~{reviews.estimated_minutes} min</p></div></div>
                {reviews.reviews.map(r => { const cfg = SKILL_CONFIG[r.skill] || {}; return (
                  <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: `${cfg.color || '#6B7280'}08`, borderRadius: 10, marginBottom: 8, border: `1px solid ${cfg.color || '#6B7280'}20` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 18 }}>{cfg.emoji}</span><div><div style={{ fontWeight: 600, fontSize: 14 }}>{r.module_title || r.module_id}</div><div style={{ fontSize: 11, color: '#6B7280' }}>Review #{r.review_number}</div></div></div>
                    <button onClick={() => router.push(`/pre-assessment/learning-path`)} style={{ padding: '6px 16px', background: cfg.color, color: 'white', border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer', fontSize: 12 }}><Play size={12} /> Review</button>
                  </div>
                ); })}
              </div>}

              {/* Today's Lessons */}
              <div style={{ background: 'white', borderRadius: 20, padding: '24px 28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}><Target size={20} color="#3B82F6" /><div><h3 style={{ margin: 0, fontSize: 17, color: '#1F2937' }}>🎯 Today's Lessons</h3><p style={{ margin: 0, fontSize: 13, color: '#6B7280' }}>{today.next_lessons?.length || 0} lessons · ~{today.estimated_minutes || 0} min</p></div></div>
                {today.next_lessons?.map((lesson, idx) => { const cfg = SKILL_CONFIG[lesson.skill] || {}; const Icon = cfg.icon || BookOpen; return (
                  <div key={idx} onClick={() => router.push('/pre-assessment/learning-path')} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px', background: `${cfg.color}06`, borderRadius: 12, cursor: 'pointer', border: `1px solid ${cfg.color}12`, marginBottom: 10 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: `${cfg.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon size={22} style={{ color: cfg.color }} /></div>
                    <div style={{ flex: 1 }}><div style={{ fontWeight: 600, color: '#1F2937', fontSize: 15 }}>{lesson.lesson_title}</div><div style={{ fontSize: 12, color: '#6B7280' }}>{cfg.emoji} {cfg.name} · {lesson.duration} · ⭐ {lesson.points} pts</div></div>
                    <ChevronRight size={18} color="#9CA3AF" />
                  </div>
                ); })}
                {(!today.next_lessons || today.next_lessons.length === 0) && <div style={{ textAlign: 'center', padding: 24, color: '#6B7280' }}><CheckCircle2 size={28} style={{ color: '#10B981', marginBottom: 8 }} /><p>All caught up! 🎉</p></div>}
              </div>

              {/* Skill Order */}
              {skillOrder.length > 1 && <div style={{ background: 'white', borderRadius: 20, padding: '24px 28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}><TrendingUp size={20} color="#8B5CF6" /><h3 style={{ margin: 0, fontSize: 17, color: '#1F2937' }}>📋 Recommended Order</h3></div>
                {skillOrder.map((item, idx) => { const cfg = SKILL_CONFIG[item.skill] || {}; const scoreColor = item.score < 30 ? '#EF4444' : item.score < 50 ? '#F59E0B' : '#3B82F6'; return (
                  <div key={item.skill} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 10, background: idx === 0 ? `${cfg.color}08` : 'transparent' }}>
                    <div style={{ width: 26, height: 26, borderRadius: '50%', background: idx === 0 ? cfg.color : '#E5E7EB', color: idx === 0 ? 'white' : '#6B7280', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: 12 }}>{idx+1}</div>
                    <span style={{ fontSize: 16 }}>{cfg.emoji}</span><span style={{ flex: 1, fontWeight: idx === 0 ? 700 : 500, color: '#1F2937', fontSize: 14 }}>{cfg.name}</span>
                    <span style={{ fontWeight: 700, color: scoreColor, fontSize: 13 }}>{Math.round(item.score)}%</span>
                  </div>
                ); })}
              </div>}
            </div>

            {/* RIGHT */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {/* Stats */}
              <div style={{ background: 'white', borderRadius: 20, padding: 24 }}>
                <h3 style={{ margin: '0 0 16px', fontSize: 16, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 8 }}><BarChart3 size={18} color="#8B5CF6" /> Quick Stats</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ padding: 12, background: '#F0FDF4', borderRadius: 10, textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 'bold', color: '#10B981' }}>{stats.total_lessons || 0}</div><div style={{ fontSize: 11, color: '#6B7280' }}>Lessons</div></div>
                  <div style={{ padding: 12, background: '#FEF3C7', borderRadius: 10, textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 'bold', color: '#D97706' }}>{stats.total_points || 0}</div><div style={{ fontSize: 11, color: '#6B7280' }}>XP</div></div>
                  <div style={{ padding: 12, background: '#FEE2E2', borderRadius: 10, textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 'bold', color: '#EF4444' }}>{stats.current_streak || 0}</div><div style={{ fontSize: 11, color: '#6B7280' }}>Streak</div></div>
                  <div style={{ padding: 12, background: '#EDE9FE', borderRadius: 10, textAlign: 'center' }}><div style={{ fontSize: 22, fontWeight: 'bold', color: '#8B5CF6' }}>{stats.longest_streak || 0}</div><div style={{ fontSize: 11, color: '#6B7280' }}>Best</div></div>
                </div>
                <button onClick={() => router.push('/pre-assessment/progress')} style={{ width: '100%', marginTop: 14, padding: 12, background: 'linear-gradient(135deg, #667eea, #764ba2)', color: 'white', border: 'none', borderRadius: 10, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><TrendingUp size={16} /> View Progress</button>
              </div>

              {/* Challenges */}
              <div style={{ background: 'white', borderRadius: 20, padding: 24 }}>
                <h3 style={{ margin: '0 0 16px', fontSize: 16, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 8 }}><Zap size={18} color="#F59E0B" /> Weekly Challenges</h3>
                {challenges.challenges?.map(ch => { const done = ch.status === 'completed'; const claimed = ch.status === 'claimed'; return (
                  <div key={ch.id} style={{ padding: 14, borderRadius: 12, background: claimed ? '#F0FDF4' : done ? '#FEF3C7' : '#F9FAFB', border: `1px solid ${claimed ? '#86EFAC' : done ? '#FCD34D' : '#E5E7EB'}`, marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span style={{ fontWeight: 600, fontSize: 13 }}>{ch.emoji} {ch.title}</span><span style={{ fontSize: 11, fontWeight: 600, color: '#F59E0B' }}>+{ch.reward_points}</span></div>
                    <p style={{ margin: '0 0 8px', fontSize: 11, color: '#6B7280' }}>{ch.description}</p>
                    <div style={{ height: 6, background: '#E5E7EB', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}><div style={{ height: '100%', width: `${Math.min(ch.progress, 100)}%`, background: claimed ? '#10B981' : done ? '#F59E0B' : '#3B82F6', borderRadius: 3 }} /></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: '#6B7280' }}>{ch.current}/{ch.target}</span>
                      {done && <button onClick={() => claimChallenge(ch.id)} disabled={claimingId === ch.id} style={{ padding: '4px 12px', background: '#F59E0B', color: 'white', border: 'none', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 11 }}>{claimingId === ch.id ? '...' : '🎁 Claim'}</button>}
                    </div>
                  </div>
                ); })}
              </div>

              {/* Badges */}
              {badges.length > 0 && <div style={{ background: 'white', borderRadius: 20, padding: 24 }}>
                <h3 style={{ margin: '0 0 12px', fontSize: 16, color: '#1F2937', display: 'flex', alignItems: 'center', gap: 8 }}><Medal size={18} color="#EC4899" /> Badges</h3>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{badges.map(b => <div key={b.skill} style={{ padding: '8px 12px', borderRadius: 10, background: '#F9FAFB', textAlign: 'center' }}><div style={{ fontSize: 22 }}>{{ bronze: '🥉', silver: '🥈', gold: '🥇', platinum: '💎' }[b.level] || '🏅'}</div><div style={{ fontSize: 11, fontWeight: 600 }}>{SKILL_CONFIG[b.skill]?.name}</div></div>)}</div>
              </div>}
            </div>
          </div>
        )}
      </div></div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}} @media(max-width:900px){div[style*="grid-template-columns: 1fr 360px"]{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
