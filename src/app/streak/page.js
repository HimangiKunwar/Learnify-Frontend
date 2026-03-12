'use client';
import React, { useState, useEffect } from 'react';
import { Flame, Calendar, Award, TrendingUp, Clock, Star, ArrowLeft } from 'lucide-react';

const StreakSystem = () => {
  const [streakData, setStreakData] = useState({
    currentStreak: 0,
    longestStreak: 0,
    totalDays: 0,
    lastActivityDate: null,
    streakHistory: []
  });

  const [todayCompleted, setTodayCompleted] = useState(false);

  // Initialize streak data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('learning_streak');
    if (saved) {
      const parsed = JSON.parse(saved);
      setStreakData(parsed);
      
      // Check if today is completed
      const today = new Date().toDateString();
      setTodayCompleted(parsed.lastActivityDate === today);
    }
  }, []);

  // Check and update streak on mount
  useEffect(() => {
    checkStreakStatus();
  }, []);

  const checkStreakStatus = () => {
    const saved = localStorage.getItem('learning_streak');
    if (!saved) return;

    const data = JSON.parse(saved);
    const today = new Date();
    const lastActivity = data.lastActivityDate ? new Date(data.lastActivityDate) : null;

    if (!lastActivity) return;

    const daysDiff = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));

    // If more than 1 day gap (no grace period used), reset streak
    if (daysDiff > 1) {
      const resetData = {
        ...data,
        currentStreak: 0
      };
      localStorage.setItem('learning_streak', JSON.stringify(resetData));
      setStreakData(resetData);
    }
  };

  const recordActivity = () => {
    const today = new Date().toDateString();
    
    // Prevent multiple records in same day
    if (streakData.lastActivityDate === today) {
      alert('✅ Activity already recorded for today!');
      return;
    }

    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const isConsecutive = streakData.lastActivityDate === yesterday || streakData.lastActivityDate === today;

    const newStreak = isConsecutive ? streakData.currentStreak + 1 : 1;
    const newLongest = Math.max(newStreak, streakData.longestStreak);

    const updatedData = {
      currentStreak: newStreak,
      longestStreak: newLongest,
      totalDays: streakData.totalDays + 1,
      lastActivityDate: today,
      streakHistory: [
        ...streakData.streakHistory,
        { date: today, activity: 'Learning Session' }
      ].slice(-30) // Keep last 30 days
    };

    localStorage.setItem('learning_streak', JSON.stringify(updatedData));
    setStreakData(updatedData);
    setTodayCompleted(true);

    // Show achievement if milestone reached
    if (newStreak === 3 || newStreak === 7 || newStreak === 30 || newStreak === 100) {
      setTimeout(() => {
        alert(`🎉 Achievement Unlocked!\n${getStreakBadge(newStreak).name}`);
      }, 500);
    }
  };

  const getStreakBadge = (streak) => {
    if (streak >= 100) return { name: '💎 Century Master', color: '#9333EA', desc: '100-day streak!' };
    if (streak >= 30) return { name: '🏆 Monthly Champion', color: '#EAB308', desc: '30-day streak!' };
    if (streak >= 7) return { name: '⚡ Week Warrior', color: '#3B82F6', desc: '7-day streak!' };
    if (streak >= 3) return { name: '🔥 Getting Hot', color: '#F97316', desc: '3-day streak!' };
    return { name: '🌱 Just Started', color: '#10B981', desc: 'Keep going!' };
  };

  const currentBadge = getStreakBadge(streakData.currentStreak);

  const getStreakColor = () => {
    if (streakData.currentStreak >= 30) return '#9333EA';
    if (streakData.currentStreak >= 7) return '#3B82F6';
    if (streakData.currentStreak >= 3) return '#F97316';
    return '#10B981';
  };

  const getMotivationalMessage = () => {
    const streak = streakData.currentStreak;
    if (streak === 0) return "Start your learning journey today! 🚀";
    if (streak < 3) return "Great start! Keep the momentum going! 💪";
    if (streak < 7) return "You're on fire! Don't break the chain! 🔥";
    if (streak < 30) return "Amazing consistency! You're unstoppable! ⚡";
    return "Legendary dedication! You're an inspiration! 💎";
  };

  const getLast7Days = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toDateString();
      
      const hasActivity = streakData.streakHistory.some(h => h.date === dateStr);
      
      days.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        date: date.getDate(),
        active: hasActivity
      });
    }
    
    return days;
  };

  const resetStreak = () => {
    if (confirm('⚠️ Are you sure you want to reset your streak? This cannot be undone!')) {
      const resetData = {
        currentStreak: 0,
        longestStreak: streakData.longestStreak,
        totalDays: streakData.totalDays,
        lastActivityDate: null,
        streakHistory: []
      };
      localStorage.setItem('learning_streak', JSON.stringify(resetData));
      setStreakData(resetData);
      setTodayCompleted(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '0 0 40px 0'
    }}>
      {/* Navbar */}
      <nav style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '20px 0'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{
              width: '50px',
              height: '50px',
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}>
              🔥
            </div>
            <div>
              <h1 style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: 'white',
                margin: 0
              }}>Learning Streak</h1>
              <p style={{
                fontSize: '12px',
                color: 'rgba(255,255,255,0.8)',
                margin: 0
              }}>Build Your Learning Habit</p>
            </div>
          </div>

          <button
            onClick={() => window.location.href = '/dashboard'}
            style={{
              padding: '12px 24px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
            }}
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
        </div>
      </nav>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '40px',
          color: 'white'
        }}>
          <h2 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '15px'
          }}>
            <Flame size={50} />
            Your Learning Journey
          </h2>
          <p style={{
            fontSize: '20px',
            opacity: 0.9
          }}>
            {getMotivationalMessage()}
          </p>
        </div>

        {/* Main Streak Card */}
        <div style={{
          background: 'white',
          borderRadius: '30px',
          padding: '50px',
          marginBottom: '30px',
          boxShadow: '0 30px 80px rgba(0,0,0,0.3)',
          textAlign: 'center'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: '30px'
          }}>
            <div style={{
              width: '200px',
              height: '200px',
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${getStreakColor()} 0%, ${getStreakColor()}dd 100%)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 20px 60px ${getStreakColor()}66`,
              color: 'white',
              position: 'relative'
            }}>
              <Flame size={60} style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '72px', fontWeight: 'bold', lineHeight: 1 }}>
                {streakData.currentStreak}
              </div>
              <div style={{ fontSize: '18px', opacity: 0.9 }}>
                day{streakData.currentStreak !== 1 ? 's' : ''}
              </div>
            </div>
          </div>

          <div style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: currentBadge.color,
            marginBottom: '10px'
          }}>
            {currentBadge.name}
          </div>
          <div style={{
            fontSize: '18px',
            color: '#64748B',
            marginBottom: '30px'
          }}>
            {currentBadge.desc}
          </div>

          {!todayCompleted ? (
            <button
              onClick={recordActivity}
              style={{
                background: `linear-gradient(135deg, ${getStreakColor()} 0%, ${getStreakColor()}dd 100%)`,
                border: 'none',
                borderRadius: '15px',
                padding: '20px 50px',
                fontSize: '20px',
                fontWeight: 'bold',
                color: 'white',
                cursor: 'pointer',
                boxShadow: `0 10px 30px ${getStreakColor()}44`,
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = `0 15px 40px ${getStreakColor()}66`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = `0 10px 30px ${getStreakColor()}44`;
              }}
            >
              ✅ Complete Today's Activity
            </button>
          ) : (
            <div style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              borderRadius: '15px',
              padding: '20px 50px',
              fontSize: '20px',
              fontWeight: 'bold',
              color: 'white',
              display: 'inline-block'
            }}>
              ✅ Today's Activity Completed!
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '25px',
          marginBottom: '30px'
        }}>
          {[
            { icon: TrendingUp, label: 'Current Streak', value: `${streakData.currentStreak} days`, color: '#10B981' },
            { icon: Award, label: 'Longest Streak', value: `${streakData.longestStreak} days`, color: '#F59E0B' },
            { icon: Calendar, label: 'Total Days', value: `${streakData.totalDays} days`, color: '#3B82F6' },
            { icon: Star, label: 'Last Activity', value: streakData.lastActivityDate || 'Never', color: '#8B5CF6' }
          ].map((stat, idx) => (
            <div key={idx} style={{
              background: 'white',
              borderRadius: '20px',
              padding: '30px',
              boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <stat.icon size={40} style={{ color: stat.color, marginBottom: '15px' }} />
              <div style={{ fontSize: '14px', color: '#64748B', marginBottom: '8px' }}>
                {stat.label}
              </div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E293B' }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Last 7 Days Calendar */}
        <div style={{
          background: 'white',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          marginBottom: '30px'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            marginBottom: '30px',
            color: '#1E293B',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Calendar size={32} />
            Last 7 Days
          </h2>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '15px'
          }}>
            {getLast7Days().map((day, idx) => (
              <div key={idx} style={{
                textAlign: 'center'
              }}>
                <div style={{
                  fontSize: '14px',
                  color: '#64748B',
                  marginBottom: '10px',
                  fontWeight: '600'
                }}>
                  {day.day}
                </div>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: day.active 
                    ? 'linear-gradient(135deg, #10B981 0%, #059669 100%)'
                    : '#F1F5F9',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: day.active ? 'white' : '#94A3B8',
                  margin: '0 auto',
                  boxShadow: day.active ? '0 5px 20px rgba(16, 185, 129, 0.4)' : 'none'
                }}>
                  {day.active ? '✓' : day.date}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Section */}
        <div style={{
          background: 'white',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
          marginBottom: '30px'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            marginBottom: '30px',
            color: '#1E293B',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Award size={32} />
            Streak Badges
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px'
          }}>
            {[
              { streak: 3, name: '🔥 Getting Hot', desc: '3-day streak', color: '#F97316' },
              { streak: 7, name: '⚡ Week Warrior', desc: '7-day streak', color: '#3B82F6' },
              { streak: 30, name: '🏆 Monthly Champion', desc: '30-day streak', color: '#EAB308' },
              { streak: 100, name: '💎 Century Master', desc: '100-day streak', color: '#9333EA' }
            ].map((badge, idx) => {
              const unlocked = streakData.longestStreak >= badge.streak;
              return (
                <div key={idx} style={{
                  background: unlocked 
                    ? `linear-gradient(135deg, ${badge.color}22 0%, ${badge.color}11 100%)`
                    : '#F8FAFC',
                  border: `2px solid ${unlocked ? badge.color : '#E2E8F0'}`,
                  borderRadius: '15px',
                  padding: '25px',
                  textAlign: 'center',
                  opacity: unlocked ? 1 : 0.5,
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  if (unlocked) e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  if (unlocked) e.currentTarget.style.transform = 'scale(1)';
                }}
                >
                  <div style={{ fontSize: '48px', marginBottom: '10px' }}>
                    {unlocked ? badge.name.split(' ')[0] : '🔒'}
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: unlocked ? badge.color : '#94A3B8',
                    marginBottom: '5px'
                  }}>
                    {badge.name.split(' ').slice(1).join(' ')}
                  </div>
                  <div style={{ fontSize: '14px', color: '#64748B' }}>
                    {badge.desc}
                  </div>
                  {unlocked && (
                    <div style={{
                      marginTop: '10px',
                      fontSize: '12px',
                      color: badge.color,
                      fontWeight: '600'
                    }}>
                      ✓ UNLOCKED
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Reset Button */}
        <div style={{ textAlign: 'center' }}>
          <button
            onClick={resetStreak}
            style={{
              background: 'white',
              border: '2px solid #EF4444',
              borderRadius: '12px',
              padding: '15px 30px',
              fontSize: '16px',
              color: '#EF4444',
              cursor: 'pointer',
              fontWeight: '600',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#EF4444';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.color = '#EF4444';
            }}
          >
            Reset Streak (For Testing)
          </button>
        </div>
      </div>
    </div>
  );
};

export default StreakSystem;