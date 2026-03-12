/**
 * Everyday English Main Page
 * ==========================
 * Landing page for the Everyday English section with level selection,
 * category browser, and progress overview.
 * 
 * Location: src/app/everyday-english/page.jsx
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Book,
  MessageCircle,
  Puzzle,
  Quote,
  ChevronRight,
  TrendingUp,
  Award,
  BookOpen,
  Target,
  Bookmark,
  Home,
  LogOut,
  ArrowRight,
  Sun,
  Moon,
} from 'lucide-react';
import { everydayEnglishAPI } from '@/services/api';

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Level Card Component
 */
const LevelCard = ({
  level,
  label,
  description,
  progress,
  isSelected,
  onClick,
}) => {
  const getLevelColor = (level) => {
    switch (level) {
      case 'basic':
        return 'from-green-500 to-emerald-600';
      case 'intermediate':
        return 'from-blue-500 to-indigo-600';
      case 'advanced':
        return 'from-purple-500 to-violet-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl p-6 cursor-pointer
        transition-all duration-300 transform hover:scale-105
        ${isSelected ? 'ring-4 ring-blue-400 ring-opacity-50 shadow-2xl' : 'hover:shadow-xl'}
        bg-gradient-to-br ${getLevelColor(level)}
      `}
    >
      <div className="text-white">
        <h3 className="text-2xl font-bold mb-2">{label}</h3>
        <p className="text-white/80 text-sm mb-4">{description}</p>
        
        {progress && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span className="font-semibold">{progress.overall_completion || 0}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div
                className="bg-white rounded-full h-2 transition-all duration-500"
                style={{ width: `${progress.overall_completion || 0}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-white/70 mt-2">
              <span>{progress.total_mastered || 0} mastered</span>
              <span>{progress.total_items || 0} total</span>
            </div>
          </div>
        )}
      </div>
      
      {isSelected && (
        <div className="absolute top-4 right-4">
          <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
            <ChevronRight className="w-4 h-4 text-gray-800" />
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Quick Actions Component
 */
const QuickActions = ({ level, bookmarkCount }) => {
  const router = useRouter();

  return (
    <div style={{ display: 'flex', gap: '15px' }}>
      <button
        onClick={() => router.push(`/everyday-english/${level}/practice`)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 20px',
          background: 'rgba(255,255,255,0.2)',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          fontWeight: 'bold',
          cursor: 'pointer',
          fontSize: '16px'
        }}
      >
        <Target size={20} />
        Start Practice
      </button>
      
      <button
        onClick={() => router.push('/everyday-english/bookmarks')}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 20px',
          background: 'rgba(255,255,255,0.2)',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          fontWeight: 'bold',
          cursor: 'pointer',
          fontSize: '16px'
        }}
      >
        <Bookmark size={20} />
        Bookmarks ({bookmarkCount})
      </button>
    </div>
  );
};


// ============================================================================
// Main Component
// ============================================================================

export default function EverydayEnglishPage() {
  const router = useRouter();
  const [selectedLevel, setSelectedLevel] = useState('basic');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [darkMode, setDarkMode] = useState(false);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load dark mode preference
  useEffect(() => {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode) {
      setDarkMode(JSON.parse(savedMode));
    }
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    localStorage.setItem('darkMode', JSON.stringify(newMode));
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await everydayEnglishAPI.getDashboard();
      if (response.success) {
        setDashboard(response.data);
      } else {
        setError(response.error || 'Failed to fetch dashboard');
      }
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Level definitions
  const levels = [
    {
      level: 'basic',
      label: 'Basic',
      description: 'Common expressions and simple patterns for everyday communication',
    },
    {
      level: 'intermediate',
      label: 'Intermediate',
      description: 'More complex expressions and nuanced language use',
    },
    {
      level: 'advanced',
      label: 'Advanced',
      description: 'Sophisticated expressions and professional communication',
    },
  ];

  // Category definitions
  const categories = [
    {
      category: 'idioms',
      label: 'Idioms',
      icon: <Puzzle className="w-6 h-6" />,
      description: 'Learn colorful expressions that make your English sound natural',
    },
    {
      category: 'proverbs',
      label: 'Proverbs',
      icon: <Quote className="w-6 h-6" />,
      description: 'Wisdom and sayings that add depth to your conversations',
    },
    {
      category: 'collocations',
      label: 'Collocations',
      icon: <BookOpen className="w-6 h-6" />,
      description: 'Word combinations that native speakers naturally use together',
    },
    {
      category: 'daily_use',
      label: 'Daily-Use Sentences',
      icon: <MessageCircle className="w-6 h-6" />,
      description: 'Essential phrases for real-life situations',
    },
  ];

  /**
   * Get level progress data
   */
  const getLevelProgress = (level) => {
    return dashboard?.levels?.find((l) => l.level === level) || null;
  };

  /**
   * Get category progress data
   */
  const getCategoryProgress = (level, category) => {
    const levelData = getLevelProgress(level);
    if (!levelData) return { total: 0, mastered: 0 };
    
    const categoryData = levelData.categories?.find((c) => c.category === category);
    return {
      total: categoryData?.total_items || 0,
      mastered: categoryData?.items_mastered || 0,
    };
  };

  /**
   * Handle level selection
   */
  const handleLevelSelect = (level) => {
    setSelectedLevel(level);
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          border: '8px solid rgba(255,255,255,0.3)',
          borderTop: '8px solid white',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', color: 'white' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>Oops!</h2>
          <p style={{ fontSize: '16px', marginBottom: '20px', opacity: 0.9 }}>{error}</p>
          <button
            onClick={fetchDashboard}
            style={{
              padding: '12px 24px',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '16px'
            }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#333';

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      color: textColor
    }}>
      {/* Header - Exact match with dashboard */}
      <header style={{
        background: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(10px)',
        padding: '25px 40px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          maxWidth: '1400px',
          margin: '0 auto'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{
              background: 'white',
              borderRadius: '15px',
              padding: '12px',
              boxShadow: '0 8px 25px rgba(0,0,0,0.2)'
            }}>
              <BookOpen size={35} color="#667eea" />
            </div>
            <div>
              <h1 style={{
                fontSize: '32px',
                fontWeight: 'bold',
                color: 'white',
                margin: 0
              }}>
                Learnify Pro
              </h1>
              <p style={{
                fontSize: '16px',
                color: 'rgba(255,255,255,0.9)',
                margin: 0
              }}>
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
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
                justifyContent: 'center'
              }}
            >
              {darkMode ? <Sun size={24} color="white" /> : <Moon size={24} color="white" />}
            </button>

            <button
              onClick={() => router.push('/dashboard')}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 22px',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '16px'
              }}
            >
              <Home size={20} /> Dashboard
            </button>

            <button
              onClick={handleLogout}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 22px',
                color: 'white',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '16px'
              }}
            >
              <LogOut size={20} /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '40px 40px 60px'
      }}>
        {/* Welcome Section - Match dashboard style */}
        <div style={{
          background: 'rgba(255,255,255,0.15)',
          backdropFilter: 'blur(10px)',
          borderRadius: '25px',
          padding: '40px',
          marginBottom: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '42px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '15px'
          }}>
            Everyday English 💬
          </h2>
          <p style={{
            fontSize: '20px',
            color: 'rgba(255,255,255,0.95)',
            marginBottom: '25px'
          }}>
            Master natural English expressions, idioms, and phrases for confident communication
          </p>

          {/* Stats Grid - Match dashboard exactly */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px'
          }}>
            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>📚</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'white' }}>
                {dashboard?.overall_progress?.total_items || 0}
              </div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                Total Items
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>👀</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'white' }}>
                {dashboard?.overall_progress?.items_viewed || 0}
              </div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                Viewed
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>💪</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'white' }}>
                {dashboard?.overall_progress?.items_practiced || 0}
              </div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                Practiced
              </div>
            </div>

            <div style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '15px',
              padding: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '36px', marginBottom: '10px' }}>✅</div>
              <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'white' }}>
                {dashboard?.overall_progress?.items_mastered || 0}
              </div>
              <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.9)' }}>
                Mastered
              </div>
            </div>
          </div>
        </div>

        {/* Level Selection */}
        <div style={{ marginBottom: '30px' }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '20px'
          }}>
            Choose Your Level
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '25px'
          }}>
            {levels.map((levelItem) => (
              <LevelCard
                key={levelItem.level}
                level={levelItem.level}
                label={levelItem.label}
                description={levelItem.description}
                progress={getLevelProgress(levelItem.level)}
                isSelected={selectedLevel === levelItem.level}
                onClick={() => handleLevelSelect(levelItem.level)}
              />
            ))}
          </div>
        </div>

        {/* Category Cards - Match dashboard module cards */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px'
          }}>
            <h2 style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: 'white'
            }}>
              {levels.find((l) => l.level === selectedLevel)?.label} Categories
            </h2>
            <QuickActions
              level={selectedLevel}
              bookmarkCount={dashboard?.bookmarked_count || 0}
            />
          </div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '25px'
          }}>
            {categories.map((cat) => {
              const progress = getCategoryProgress(selectedLevel, cat.category);
              return (
                <button
                  key={cat.category}
                  onClick={() => {
                    const categoryPath = cat.category === 'daily_use' ? 'sentences' : cat.category;
                    router.push(`/everyday-english/${selectedLevel}/${categoryPath}`);
                  }}
                  style={{
                    background: cardBg,
                    borderRadius: '25px',
                    padding: '40px',
                    textAlign: 'left',
                    border: darkMode ? '3px solid #444' : '3px solid #ddd',
                    cursor: 'pointer',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
                    color: textColor,
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 25px 70px rgba(0,0,0,0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3)';
                  }}
                >
                  <div style={{ fontSize: '52px', marginBottom: '20px' }}>
                    {cat.category === 'idioms' && '🧩'}
                    {cat.category === 'proverbs' && '💭'}
                    {cat.category === 'collocations' && '📖'}
                    {cat.category === 'daily_use' && '💬'}
                  </div>
                  <h4 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '15px' }}>
                    {cat.label}
                  </h4>
                  <p style={{ 
                    fontSize: '17px', 
                    marginBottom: '20px', 
                    opacity: 0.8,
                    minHeight: '80px'
                  }}>
                    {cat.description}
                  </p>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '14px',
                    color: darkMode ? '#999' : '#666',
                    marginBottom: '10px'
                  }}>
                    <span>{progress.mastered} / {progress.total}</span>
                    <span>{progress.total > 0 ? Math.round((progress.mastered / progress.total) * 100) : 0}%</span>
                  </div>
                  <div style={{
                    width: '100%',
                    height: '4px',
                    backgroundColor: darkMode ? '#555' : '#e0e0e0',
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${progress.total > 0 ? Math.round((progress.mastered / progress.total) * 100) : 0}%`,
                      height: '100%',
                      backgroundColor: '#667eea',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                  <ArrowRight size={28} style={{ marginTop: '15px' }} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        {dashboard?.recent_activity && dashboard.recent_activity.length > 0 && (
          <div style={{
            background: cardBg,
            borderRadius: '25px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            border: darkMode ? '3px solid #444' : '3px solid #ddd'
          }}>
            <h3 style={{
              fontSize: '28px',
              fontWeight: 'bold',
              color: textColor,
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <Award size={28} color="#f59e0b" />
              Recent Activity
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {dashboard.recent_activity.slice(0, 5).map((activity, index) => {
                const getStatusColor = (status) => {
                  switch (status) {
                    case 'mastered': return '#10b981';
                    case 'practiced': return '#f59e0b';
                    case 'viewed': return '#3b82f6';
                    default: return '#6b7280';
                  }
                };
                
                return (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '15px 0',
                      borderBottom: index < 4 ? '1px solid #e5e7eb' : 'none'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: getStatusColor(activity.status)
                      }} />
                      <span style={{ fontSize: '16px', color: darkMode ? '#ccc' : '#374151' }}>
                        {activity.content_preview}
                      </span>
                    </div>
                    <span style={{
                      fontSize: '14px',
                      color: darkMode ? '#999' : '#6b7280',
                      textTransform: 'capitalize'
                    }}>
                      {activity.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}