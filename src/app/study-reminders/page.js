'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Clock, TrendingUp, Calendar, Zap, X, Check, Settings, Sun, Moon } from 'lucide-react';

const getUserId = () => '12345';
const getUserItem = (key, defaultValue) => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(`${getUserId()}_${key}`);
    return stored ? JSON.parse(stored) : defaultValue;
  }
  return defaultValue;
};

const setUserItem = (key, value) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(`${getUserId()}_${key}`, JSON.stringify(value));
  }
};

export default function StudyRemindersPage() {
  const router = useRouter();
  const [reminders, setReminders] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState('default');
  const [showAddModal, setShowAddModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [newReminder, setNewReminder] = useState({
    time: '09:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    message: 'Time to practice English! 📚',
    enabled: true
  });
  const [studyStats, setStudyStats] = useState({
    lastStudied: null,
    totalReminders: 0,
    completedToday: false
  });

  // Load reminders and check notification permission
  useEffect(() => {
    loadReminders();
    loadStudyStats();
    checkNotificationPermission();
    const savedMode = getUserItem('darkMode', false);
    setDarkMode(savedMode);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    setUserItem('darkMode', newMode);
  };

  const loadReminders = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('study_reminders');
      if (saved) {
        setReminders(JSON.parse(saved));
      } else {
        // Default reminders
        const defaultReminders = [
          {
            id: '1',
            time: '09:00',
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
            message: 'Good morning! Start your day with vocabulary practice 🌅',
            enabled: true,
            type: 'morning'
          },
          {
            id: '2',
            time: '18:00',
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            message: 'Evening practice time! Review today\'s learning 🌙',
            enabled: true,
            type: 'evening'
          }
        ];
        setReminders(defaultReminders);
        localStorage.setItem('study_reminders', JSON.stringify(defaultReminders));
      }
    }
  };

  const loadStudyStats = () => {
    if (typeof window !== 'undefined') {
      const stats = localStorage.getItem('study_stats');
      if (stats) {
        setStudyStats(JSON.parse(stats));
      }
    }
  };

  const checkNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = Notification.permission;
      setPermissionStatus(permission);
      setNotificationsEnabled(permission === 'granted');
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      setNotificationsEnabled(permission === 'granted');
      
      if (permission === 'granted') {
        showTestNotification();
      }
    } else {
      alert('Your browser doesn\'t support notifications');
    }
  };

  const showTestNotification = () => {
    if (Notification.permission === 'granted') {
      new Notification('🎉 Reminders Enabled!', {
        body: 'You\'ll now receive study reminders',
        icon: '/icon-192.png',
        badge: '/icon-192.png'
      });
    }
  };

  const scheduleReminder = (reminder) => {
    // This would typically use a service worker for background notifications
    // For now, we'll use browser's Notification API
    const [hours, minutes] = reminder.time.split(':');
    const now = new Date();
    const reminderTime = new Date(now);
    reminderTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    const timeUntilReminder = reminderTime.getTime() - now.getTime();

    if (timeUntilReminder > 0 && reminder.enabled) {
      setTimeout(() => {
        if (Notification.permission === 'granted') {
          new Notification('📚 Learnify Reminder', {
            body: reminder.message,
            icon: '/icon-192.png',
            badge: '/icon-192.png',
            tag: reminder.id
          });
        }
      }, timeUntilReminder);
    }
  };

  const addReminder = () => {
    const reminder = {
      id: Date.now().toString(),
      ...newReminder,
      type: 'custom'
    };

    const updatedReminders = [...reminders, reminder];
    setReminders(updatedReminders);
    localStorage.setItem('study_reminders', JSON.stringify(updatedReminders));

    if (notificationsEnabled) {
      scheduleReminder(reminder);
    }

    setShowAddModal(false);
    setNewReminder({
      time: '09:00',
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      message: 'Time to practice English! 📚',
      enabled: true
    });
  };

  const toggleReminder = (id) => {
    const updatedReminders = reminders.map(r => 
      r.id === id ? { ...r, enabled: !r.enabled } : r
    );
    setReminders(updatedReminders);
    localStorage.setItem('study_reminders', JSON.stringify(updatedReminders));
  };

  const deleteReminder = (id) => {
    const updatedReminders = reminders.filter(r => r.id !== id);
    setReminders(updatedReminders);
    localStorage.setItem('study_reminders', JSON.stringify(updatedReminders));
  };

  const toggleDay = (day) => {
    setNewReminder(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }));
  };

  const getReminderIcon = (type) => {
    switch (type) {
      case 'morning': return '🌅';
      case 'evening': return '🌙';
      case 'afternoon': return '☀️';
      default: return '⏰';
    }
  };

  const getNextReminderTime = () => {
    const now = new Date();
    const enabledReminders = reminders.filter(r => r.enabled);
    
    if (enabledReminders.length === 0) return null;

    const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];
    const todayReminders = enabledReminders.filter(r => r.days.includes(today));

    if (todayReminders.length > 0) {
      const [hours, minutes] = todayReminders[0].time.split(':');
      return `${hours}:${minutes}`;
    }

    return enabledReminders[0].time;
  };

  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#333';
  const modalBg = darkMode ? '#2d2d44' : 'white';

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      padding: '40px 20px'
    }}>
      {/* Header */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto 40px',
        textAlign: 'center'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '30px',
          flexWrap: 'wrap',
          gap: '15px'
        }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '12px',
              color: 'white',
              fontSize: '16px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            ← Back to Dashboard
          </button>

          <button
            onClick={toggleDarkMode}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '12px',
              padding: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            {darkMode ? <Sun size={24} color="white" /> : <Moon size={24} color="white" />}
          </button>
        </div>

        <div style={{
          fontSize: '48px',
          marginBottom: '10px'
        }}>
          ⏰
        </div>
        <h1 style={{
          fontSize: '42px',
          fontWeight: 'bold',
          color: 'white',
          marginBottom: '10px',
          textShadow: '0 4px 20px rgba(0,0,0,0.2)'
        }}>
          Smart Study Reminders
        </h1>
        <p style={{
          fontSize: '20px',
          color: 'rgba(255,255,255,0.9)',
          maxWidth: '600px',
          margin: '0 auto'
        }}>
          Never miss a study session! Set personalized reminders to stay consistent
        </p>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Notification Permission Card */}
        {!notificationsEnabled && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '30px',
            marginBottom: '30px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            border: '3px solid #F59E0B'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              flexWrap: 'wrap'
            }}>
              <div style={{
                fontSize: '60px'
              }}>
                🔔
              </div>
              <div style={{ flex: 1, minWidth: '250px' }}>
                <h3 style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: darkMode ? 'white' : '#1E293B',
                  marginBottom: '8px'
                }}>
                  Enable Notifications
                </h3>
                <p style={{
                  fontSize: '16px',
                  color: darkMode ? '#CBD5E1' : '#64748B',
                  marginBottom: '15px'
                }}>
                  Get timely reminders to practice and stay on track with your learning goals
                </p>
                <button
                  onClick={requestNotificationPermission}
                  style={{
                    background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                    border: 'none',
                    padding: '14px 32px',
                    borderRadius: '12px',
                    color: 'white',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 20px rgba(245,158,11,0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  Enable Notifications
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '20px',
            padding: '30px',
            color: 'white',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <Bell size={40} style={{ marginBottom: '15px', opacity: 0.9 }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px' }}>
              {reminders.filter(r => r.enabled).length}
            </div>
            <div style={{ fontSize: '16px', opacity: 0.9 }}>
              Active Reminders
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
            borderRadius: '20px',
            padding: '30px',
            color: 'white',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <Clock size={40} style={{ marginBottom: '15px', opacity: 0.9 }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px' }}>
              {getNextReminderTime() || '--:--'}
            </div>
            <div style={{ fontSize: '16px', opacity: 0.9 }}>
              Next Reminder
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            borderRadius: '20px',
            padding: '30px',
            color: 'white',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <TrendingUp size={40} style={{ marginBottom: '15px', opacity: 0.9 }} />
            <div style={{ fontSize: '36px', fontWeight: 'bold', marginBottom: '5px' }}>
              {studyStats.totalReminders || 0}
            </div>
            <div style={{ fontSize: '16px', opacity: 0.9 }}>
              Sessions This Week
            </div>
          </div>
        </div>

        {/* Add New Reminder Button */}
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            width: '100%',
            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
            border: 'none',
            padding: '20px',
            borderRadius: '16px',
            color: 'white',
            fontSize: '18px',
            fontWeight: '600',
            cursor: 'pointer',
            marginBottom: '30px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 30px rgba(16,185,129,0.3)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 15px 40px rgba(16,185,129,0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 10px 30px rgba(16,185,129,0.3)';
          }}
        >
          <Zap size={24} />
          Create New Reminder
        </button>

        {/* Reminders List */}
        <div style={{
          background: cardBg,
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: darkMode ? 'white' : '#1E293B',
            marginBottom: '30px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <Calendar size={32} />
            Your Study Schedule
          </h2>

          {reminders.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#94A3B8'
            }}>
              <Bell size={64} style={{ opacity: 0.3, marginBottom: '20px' }} />
              <p style={{ fontSize: '18px' }}>
                No reminders set yet. Create your first reminder to get started!
              </p>
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '20px'
            }}>
              {reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  style={{
                    background: reminder.enabled 
                      ? (darkMode ? 'rgba(14, 165, 233, 0.1)' : 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)')
                      : (darkMode ? 'rgba(255,255,255,0.05)' : '#F8FAFC'),
                    borderRadius: '16px',
                    padding: '24px',
                    border: reminder.enabled ? '2px solid #0EA5E9' : (darkMode ? '2px solid #475569' : '2px solid #E2E8F0'),
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '20px',
                    flexWrap: 'wrap'
                  }}>
                    <div style={{
                      fontSize: '48px',
                      opacity: reminder.enabled ? 1 : 0.5
                    }}>
                      {getReminderIcon(reminder.type)}
                    </div>

                    <div style={{ flex: 1, minWidth: '250px' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '12px'
                      }}>
                        <Clock size={20} style={{ color: '#0EA5E9' }} />
                        <span style={{
                          fontSize: '24px',
                          fontWeight: 'bold',
                          color: darkMode ? 'white' : '#1E293B'
                        }}>
                          {reminder.time}
                        </span>
                        {!reminder.enabled && (
                          <span style={{
                            background: '#FEE2E2',
                            color: '#DC2626',
                            padding: '4px 12px',
                            borderRadius: '8px',
                            fontSize: '12px',
                            fontWeight: '600'
                          }}>
                            PAUSED
                          </span>
                        )}
                      </div>

                      <p style={{
                        fontSize: '16px',
                        color: darkMode ? '#CBD5E1' : '#64748B',
                        marginBottom: '12px'
                      }}>
                        {reminder.message}
                      </p>

                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        flexWrap: 'wrap'
                      }}>
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                          <span
                            key={day}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              background: reminder.days.includes(day)
                                ? '#0EA5E9'
                                : '#E2E8F0',
                              color: reminder.days.includes(day)
                                ? 'white'
                                : '#94A3B8'
                            }}
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'center'
                    }}>
                      <button
                        onClick={() => toggleReminder(reminder.id)}
                        style={{
                          background: reminder.enabled ? '#10B981' : '#94A3B8',
                          border: 'none',
                          padding: '12px 20px',
                          borderRadius: '10px',
                          color: 'white',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                      >
                        {reminder.enabled ? <Check size={16} /> : <X size={16} />}
                      </button>

                      {reminder.type === 'custom' && (
                        <button
                          onClick={() => deleteReminder(reminder.id)}
                          style={{
                            background: '#EF4444',
                            border: 'none',
                            padding: '12px 20px',
                            borderRadius: '10px',
                            color: 'white',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Motivational Tips */}
        <div style={{
          marginTop: '30px',
          background: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
        }}>
          <h3 style={{
            fontSize: '22px',
            fontWeight: 'bold',
            color: '#92400E',
            marginBottom: '15px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            💡 Study Tips
          </h3>
          <ul style={{
            fontSize: '16px',
            color: '#78350F',
            lineHeight: '1.8',
            paddingLeft: '20px'
          }}>
            <li>Consistency is key! Even 15 minutes daily is better than 2 hours once a week</li>
            <li>Set reminders for when you're most alert and focused</li>
            <li>Use the "snooze" wisely - don't skip your study time!</li>
            <li>Celebrate small wins - every reminder you follow builds your habit</li>
          </ul>
        </div>
      </div>

      {/* Add Reminder Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            background: modalBg,
            borderRadius: '24px',
            padding: '40px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: '0 30px 80px rgba(0,0,0,0.4)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '30px'
            }}>
              <h2 style={{
                fontSize: '28px',
                fontWeight: 'bold',
                color: darkMode ? 'white' : '#1E293B'
              }}>
                Create New Reminder
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '8px',
                  transition: 'background 0.3s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#F1F5F9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'none';
                }}
              >
                <X size={24} color="#64748B" />
              </button>
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{
                display: 'block',
                fontSize: '16px',
                fontWeight: '600',
                color: darkMode ? 'white' : '#1E293B',
                marginBottom: '10px'
              }}>
                ⏰ Time
              </label>
              <input
                type="time"
                value={newReminder.time}
                onChange={(e) => setNewReminder({...newReminder, time: e.target.value})}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '12px',
                  border: darkMode ? '2px solid #475569' : '2px solid #E2E8F0',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'border-color 0.3s',
                  background: darkMode ? '#1e293b' : 'white',
                  color: darkMode ? 'white' : '#1E293B'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#0EA5E9';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = darkMode ? '#475569' : '#E2E8F0';
                }}
              />
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{
                display: 'block',
                fontSize: '16px',
                fontWeight: '600',
                color: darkMode ? 'white' : '#1E293B',
                marginBottom: '10px'
              }}>
                📅 Days
              </label>
              <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    style={{
                      padding: '10px 16px',
                      borderRadius: '10px',
                      border: '2px solid',
                      borderColor: newReminder.days.includes(day) ? '#0EA5E9' : (darkMode ? '#475569' : '#E2E8F0'),
                      background: newReminder.days.includes(day) ? '#0EA5E9' : (darkMode ? '#1e293b' : 'white'),
                      color: newReminder.days.includes(day) ? 'white' : (darkMode ? '#CBD5E1' : '#64748B'),
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <label style={{
                display: 'block',
                fontSize: '16px',
                fontWeight: '600',
                color: darkMode ? 'white' : '#1E293B',
                marginBottom: '10px'
              }}>
                💬 Message
              </label>
              <textarea
                value={newReminder.message}
                onChange={(e) => setNewReminder({...newReminder, message: e.target.value})}
                rows={3}
                placeholder="Enter your reminder message..."
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '12px',
                  border: darkMode ? '2px solid #475569' : '2px solid #E2E8F0',
                  fontSize: '16px',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  transition: 'border-color 0.3s',
                  background: darkMode ? '#1e293b' : 'white',
                  color: darkMode ? 'white' : '#1E293B'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#0EA5E9';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = darkMode ? '#475569' : '#E2E8F0';
                }}
              />
            </div>

            <button
              onClick={addReminder}
              disabled={newReminder.days.length === 0}
              style={{
                width: '100%',
                background: newReminder.days.length === 0 
                  ? '#CBD5E1' 
                  : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                border: 'none',
                padding: '16px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '18px',
                fontWeight: '600',
                cursor: newReminder.days.length === 0 ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: newReminder.days.length === 0 
                  ? 'none' 
                  : '0 10px 30px rgba(16,185,129,0.3)'
              }}
              onMouseEnter={(e) => {
                if (newReminder.days.length > 0) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 15px 40px rgba(16,185,129,0.4)';
                }
              }}
              onMouseLeave={(e) => {
                if (newReminder.days.length > 0) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(16,185,129,0.3)';
                }
              }}
            >
              Create Reminder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}