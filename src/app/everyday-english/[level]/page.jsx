/**
 * Everyday English Level Page
 * ===========================
 * Displays content categories and items for a specific level (basic, intermediate, advanced).
 * 
 * Location: src/app/everyday-english/[level]/page.jsx
 */

'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ChevronRight,
  Puzzle,
  Quote,
  BookOpen,
  MessageCircle,
  Target,
  CheckCircle,
  Eye,
  Bookmark,
  Volume2,
  Filter,
  Search,
  Sun,
  Moon,
} from 'lucide-react';
import { everydayEnglishAPI } from '@/services/api';

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Stats Card Component
 */
const StatsCard = ({ icon: Icon, label, value, color }) => {
  return (
    <div className={`p-4 rounded-xl ${color}`}>
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5" />
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs opacity-80">{label}</div>
        </div>
      </div>
    </div>
  );
};

/**
 * Category Section Component
 */
const CategorySection = ({ 
  category, 
  label, 
  icon: Icon, 
  items, 
  level,
  onViewAll,
  onItemClick,
  darkMode,
  cardBg,
  textColor,
  borderColor
}) => {
  if (!items || items.length === 0) return null;

  return (
    <div style={{
      background: cardBg,
      borderRadius: '16px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      overflow: 'hidden',
      border: darkMode ? `1px solid ${borderColor}` : 'none'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px',
        borderBottom: darkMode ? `1px solid ${borderColor}` : '1px solid #f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            padding: '8px',
            background: darkMode ? 'rgba(102, 126, 234, 0.2)' : '#eff6ff',
            borderRadius: '8px',
            color: '#667eea'
          }}>
            <Icon size={20} />
          </div>
          <h3 style={{ fontWeight: '600', color: textColor, margin: 0 }}>{label}</h3>
          <span style={{
            fontSize: '14px',
            color: darkMode ? 'rgba(255,255,255,0.6)' : '#64748b'
          }}>({items.length} items)</span>
        </div>
        <button
          onClick={onViewAll}
          style={{
            fontSize: '14px',
            color: '#667eea',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          View All
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Items Preview */}
      <div>
        {items.slice(0, 4).map((item) => (
          <ItemPreviewCard
            key={item.id}
            item={item}
            category={category}
            onClick={() => onItemClick(item.id)}
            darkMode={darkMode}
            textColor={textColor}
            borderColor={borderColor}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Item Preview Card Component
 */
const ItemPreviewCard = ({ item, category, onClick, darkMode, textColor, borderColor }) => {
  const getTitle = () => {
    switch(category) {
      case 'idioms': return item.idiom;
      case 'proverbs': return item.proverb;
      case 'collocations': return item.collocation;
      case 'sentences': 
      case 'daily_use': return item.sentence;
      default: return '';
    }
  };

  const getStatusIcon = () => {
    const status = item.user_progress?.status;
    switch(status) {
      case 'mastered':
        return <CheckCircle size={16} color="#10b981" />;
      case 'practiced':
        return <Target size={16} color="#f59e0b" />;
      case 'viewed':
        return <Eye size={16} color="#3b82f6" />;
      default:
        return null;
    }
  };

  return (
    <div
      onClick={onClick}
      style={{
        padding: '16px 20px',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        borderBottom: darkMode ? `1px solid ${borderColor}` : '1px solid #f8fafc'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = darkMode ? 'rgba(255,255,255,0.05)' : '#f8fafc';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h4 style={{
              fontWeight: '500',
              color: textColor,
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>{getTitle()}</h4>
            {getStatusIcon()}
            {item.user_progress?.is_bookmarked && (
              <Bookmark size={16} color="#f59e0b" fill="#f59e0b" />
            )}
          </div>
          <p style={{
            fontSize: '14px',
            color: darkMode ? 'rgba(255,255,255,0.6)' : '#64748b',
            margin: '4px 0 0 0',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {item.meaning || item.context || ''}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '16px' }}>
          {item.has_audio && (
            <Volume2 size={16} color={darkMode ? 'rgba(255,255,255,0.4)' : '#9ca3af'} />
          )}
          <ChevronRight size={16} color={darkMode ? 'rgba(255,255,255,0.4)' : '#9ca3af'} />
        </div>
      </div>
    </div>
  );
};

/**
 * Category List View Component
 */
const CategoryListView = ({ 
  category, 
  label,
  items, 
  loading, 
  hasMore,
  onLoadMore,
  onItemClick,
  onBack
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = items.filter(item => {
    const title = item.idiom || item.proverb || item.collocation || item.sentence || '';
    const meaning = item.meaning || item.context || '';
    const query = searchQuery.toLowerCase();
    return title.toLowerCase().includes(query) || meaning.toLowerCase().includes(query);
  });

  const getTitle = (item) => {
    switch(category) {
      case 'idioms': return item.idiom;
      case 'proverbs': return item.proverb;
      case 'collocations': return item.collocation;
      case 'sentences':
      case 'daily_use': return item.sentence;
      default: return '';
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        <h2 className="text-xl font-semibold text-gray-800">{label}</h2>
        <div className="w-20" /> {/* Spacer for centering */}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Items List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-50">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            onClick={() => onItemClick(item.id)}
            className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-medium text-gray-800">{getTitle(item)}</h4>
                  {item.user_progress?.status === 'mastered' && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      Mastered
                    </span>
                  )}
                  {item.user_progress?.is_bookmarked && (
                    <Bookmark className="w-4 h-4 text-amber-500 fill-amber-500" />
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {item.meaning || item.context || ''}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 ml-4" />
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            {searchQuery ? 'No items match your search' : 'No items available'}
          </div>
        )}
      </div>

      {/* Load More */}
      {hasMore && !searchQuery && (
        <div className="mt-6 text-center">
          <button
            onClick={onLoadMore}
            disabled={loading}
            className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {loading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Main Component
// ============================================================================

export default function LevelPage() {
  const params = useParams();
  const router = useRouter();
  const { level } = params;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  
  // Content data
  const [idioms, setIdioms] = useState([]);
  const [proverbs, setProverbs] = useState([]);
  const [collocations, setCollocations] = useState([]);
  const [sentences, setSentences] = useState([]);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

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

  // Category config
  const categoryConfig = {
    idioms: { label: 'Idioms', icon: Puzzle, data: idioms, setData: setIdioms },
    proverbs: { label: 'Proverbs', icon: Quote, data: proverbs, setData: setProverbs },
    collocations: { label: 'Collocations', icon: BookOpen, data: collocations, setData: setCollocations },
    sentences: { label: 'Daily-Use Sentences', icon: MessageCircle, data: sentences, setData: setSentences },
  };

  useEffect(() => {
    if (level) {
      fetchInitialData();
    }
  }, [level]);

  /**
   * Fetch initial data for all categories
   */
  const fetchInitialData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch data for all categories in parallel
      const [idiomsRes, proverbsRes, collocationsRes, sentencesRes, dashboardRes] = await Promise.all([
        everydayEnglishAPI.idioms.getByLevel(level, 1),
        everydayEnglishAPI.proverbs.getByLevel(level, 1),
        everydayEnglishAPI.collocations.getByLevel(level, 1),
        everydayEnglishAPI.dailySentences.getByLevel(level, 1),
        everydayEnglishAPI.getDashboard(),
      ]);

      if (idiomsRes.success) setIdioms(idiomsRes.data.results || []);
      if (proverbsRes.success) setProverbs(proverbsRes.data.results || []);
      if (collocationsRes.success) setCollocations(collocationsRes.data.results || []);
      if (sentencesRes.success) setSentences(sentencesRes.data.results || []);

      // Get level stats from dashboard
      if (dashboardRes.success) {
        const levelData = dashboardRes.data.levels?.find(l => l.level === level);
        setStats(levelData);
      }

    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch more items for selected category
   */
  const fetchMoreItems = async () => {
    if (!selectedCategory || loadingMore) return;

    try {
      setLoadingMore(true);
      const nextPage = page + 1;
      let response;

      switch(selectedCategory) {
        case 'idioms':
          response = await everydayEnglishAPI.idioms.getByLevel(level, nextPage);
          if (response.success) {
            setIdioms(prev => [...prev, ...(response.data.results || [])]);
          }
          break;
        case 'proverbs':
          response = await everydayEnglishAPI.proverbs.getByLevel(level, nextPage);
          if (response.success) {
            setProverbs(prev => [...prev, ...(response.data.results || [])]);
          }
          break;
        case 'collocations':
          response = await everydayEnglishAPI.collocations.getByLevel(level, nextPage);
          if (response.success) {
            setCollocations(prev => [...prev, ...(response.data.results || [])]);
          }
          break;
        case 'sentences':
          response = await everydayEnglishAPI.dailySentences.getByLevel(level, nextPage);
          if (response.success) {
            setSentences(prev => [...prev, ...(response.data.results || [])]);
          }
          break;
      }

      if (response?.success) {
        setPage(nextPage);
        setHasMore(!!response.data.next);
      }
    } catch (err) {
      console.error('Error loading more:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  /**
   * Handle item click - navigate to detail page
   */
  const handleItemClick = (category, itemId) => {
    router.push(`/everyday-english/${level}/${category}/${itemId}`);
  };

  /**
   * Handle view all click - show category list view
   */
  const handleViewAll = (category) => {
    setSelectedCategory(category);
    setPage(1);
    setHasMore(true);
  };

  /**
   * Get level display info
   */
  const getLevelInfo = () => {
    switch(level) {
      case 'basic':
        return { 
          label: '📗 Basic Level', 
          color: 'from-green-500 to-emerald-600',
          emoji: '📗',
          description: 'Common expressions and simple patterns',
          itemCount: (stats?.total_items || 40)
        };
      case 'intermediate':
        return { 
          label: '📘 Intermediate Level', 
          color: 'from-blue-500 to-indigo-600',
          emoji: '📘',
          description: 'More complex expressions and nuanced language',
          itemCount: (stats?.total_items || 38)
        };
      case 'advanced':
        return { 
          label: '📕 Advanced Level', 
          color: 'from-purple-500 to-violet-600',
          emoji: '📕',
          description: 'Sophisticated expressions and professional communication',
          itemCount: (stats?.total_items || 39)
        };
      default:
        return { 
          label: `📚 ${level} Level`, 
          color: 'from-gray-500 to-gray-600', 
          emoji: '📚', 
          description: '',
          itemCount: (stats?.total_items || 0)
        };
    }
  };

  const levelInfo = getLevelInfo();
  
  // Theme colors
  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#1e293b';
  const borderColor = darkMode ? '#4a5568' : '#ddd';

  // Loading state
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: bgGradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(255,255,255,0.3)',
            borderTop: '4px solid white',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
          }} />
          <p style={{ fontSize: '18px' }}>Loading {levelInfo.label} content...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div style={{
        minHeight: '100vh',
        background: bgGradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', maxWidth: '400px', color: 'white' }}>
          <div style={{ fontSize: '60px', marginBottom: '20px' }}>⚠️</div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>Oops!</h2>
          <p style={{ fontSize: '16px', marginBottom: '20px', opacity: 0.9 }}>{error}</p>
          <button
            onClick={fetchInitialData}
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

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      color: textColor
    }}>
      {/* Header - Match Vocabulary Builder Style */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
      }}>
        <div>
          <h1 style={{
            color: 'white',
            fontSize: '28px',
            fontWeight: 'bold',
            margin: '0 0 4px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '32px' }}>{levelInfo.emoji}</span>
            {levelInfo.label}
          </h1>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            margin: 0,
            fontSize: '14px'
          }}>
            {levelInfo.description} • {levelInfo.itemCount} items
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={toggleDarkMode}
            style={{
              background: 'rgba(255, 255, 255, 0.3)',
              border: 'none',
              borderRadius: '8px',
              padding: '12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(10px)'
            }}
          >
            {darkMode ? <Sun size={16} color="white" /> : <Moon size={16} color="white" />}
          </button>
          
          <button
            onClick={() => router.push('/everyday-english')}
            style={{
              background: 'white',
              color: '#667eea',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            }}
          >
            <ArrowLeft size={20} />
            Back to Everyday English
          </button>
        </div>
      </div>

      {/* Content with proper padding-top */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        {/* Stats Section */}
        {stats && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '32px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            border: darkMode ? `1px solid ${borderColor}` : 'none'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px'
            }}>
              <div style={{
                background: 'rgba(102, 126, 234, 0.1)',
                borderRadius: '15px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: textColor }}>
                  {stats.total_items || 0}
                </div>
                <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>
                  Total Items
                </div>
              </div>
              <div style={{
                background: 'rgba(59, 130, 246, 0.1)',
                borderRadius: '15px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: textColor }}>
                  {stats.total_viewed || 0}
                </div>
                <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>
                  Viewed
                </div>
              </div>
              <div style={{
                background: 'rgba(245, 158, 11, 0.1)',
                borderRadius: '15px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: textColor }}>
                  {stats.total_practiced || 0}
                </div>
                <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>
                  Practiced
                </div>
              </div>
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: '15px',
                padding: '20px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: textColor }}>
                  {stats.overall_completion || 0}%
                </div>
                <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>
                  Completed
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Practice Button */}
        <div style={{ marginBottom: '32px' }}>
          <button
            onClick={() => router.push(`/everyday-english/${level}/practice`)}
            style={{
              width: '100%',
              maxWidth: '400px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              padding: '16px 24px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '16px',
              fontWeight: '600',
              fontSize: '18px',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(102, 126, 234, 0.3)'
            }}
          >
            <Target size={24} />
            Start Practice Session
          </button>
        </div>

        {/* Category List View */}
        {selectedCategory ? (
          <CategoryListView
            category={selectedCategory}
            label={categoryConfig[selectedCategory].label}
            items={categoryConfig[selectedCategory].data}
            loading={loadingMore}
            hasMore={hasMore}
            onLoadMore={fetchMoreItems}
            onItemClick={(id) => handleItemClick(selectedCategory, id)}
            onBack={() => setSelectedCategory(null)}
          />
        ) : (
          /* Category Sections */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <CategorySection
                key={key}
                category={key}
                label={config.label}
                icon={config.icon}
                items={config.data}
                level={level}
                onViewAll={() => handleViewAll(key)}
                onItemClick={(id) => handleItemClick(key, id)}
                darkMode={darkMode}
                cardBg={cardBg}
                textColor={textColor}
                borderColor={borderColor}
              />
            ))}
          </div>
        )}
      </div>
      
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}