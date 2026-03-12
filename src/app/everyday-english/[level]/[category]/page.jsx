/**
 * Everyday English Category Page - Fixed Filters
 * ===============================================
 * Location: src/app/everyday-english/[level]/[category]/page.jsx
 */

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  Bookmark,
  BookmarkCheck,
  Volume2,
  Sun,
  Moon,
  X,
  Puzzle,
  Quote,
  BookOpen,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { everydayEnglishAPI } from '@/services/api';

export default function CategoryPage() {
  const params = useParams();
  const router = useRouter();
  const { level, category } = params;

  // State
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [darkMode, setDarkMode] = useState(false);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const itemsPerPage = 20;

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

  // Category info
  const getCategoryInfo = () => {
    switch(category) {
      case 'idioms':
        return { label: 'Idioms', emoji: '💬', icon: Puzzle, description: 'Learn colorful expressions that make your English sound natural' };
      case 'proverbs':
        return { label: 'Proverbs', emoji: '📜', icon: Quote, description: 'Wisdom and sayings that add depth to your conversations' };
      case 'collocations':
        return { label: 'Collocations', emoji: '🔗', icon: BookOpen, description: 'Word combinations that native speakers naturally use together' };
      case 'sentences':
      case 'daily_use':
        return { label: 'Daily-Use Sentences', emoji: '💬', icon: MessageCircle, description: 'Essential phrases for real-life situations' };
      default:
        return { label: category, emoji: '📚', icon: BookOpen, description: 'Learn and practice English expressions' };
    }
  };

  // Level info
  const getLevelInfo = () => {
    switch(level) {
      case 'basic': return { label: 'Basic', emoji: '📗' };
      case 'intermediate': return { label: 'Intermediate', emoji: '📘' };
      case 'advanced': return { label: 'Advanced', emoji: '📕' };
      default: return { label: level, emoji: '📚' };
    }
  };

  const categoryInfo = getCategoryInfo();
  const levelInfo = getLevelInfo();

  // Helper: Get item status category
  const getItemStatusCategory = (item) => {
    const status = item.user_progress?.status;
    
    // Debug log - remove after testing
    // console.log('Item:', item.id, 'Status:', status);
    
    if (!status || status === 'not_started' || status === 'new') return 'new';
    if (status === 'mastered' || status === 'completed') return 'mastered';
    if (status === 'viewed' || status === 'practiced' || status === 'learning' || status === 'in_progress') return 'learning';
    return 'new';
  };

  // Calculate filter counts
  const getFilterCounts = () => {
    let newCount = 0;
    let learningCount = 0;
    let masteredCount = 0;
    let bookmarkedCount = 0;

    items.forEach(item => {
      const statusCat = getItemStatusCategory(item);
      if (statusCat === 'new') newCount++;
      else if (statusCat === 'learning') learningCount++;
      else if (statusCat === 'mastered') masteredCount++;
      
      if (item.user_progress?.is_bookmarked) bookmarkedCount++;
    });

    return {
      all: items.length,
      new: newCount,
      learning: learningCount,
      mastered: masteredCount,
      bookmarked: bookmarkedCount
    };
  };

  const filterCounts = getFilterCounts();

  // Fetch items with pagination
  const fetchItems = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      let response;
      const apiCategory = category === 'sentences' ? 'dailySentences' : category;

      switch(apiCategory) {
        case 'idioms':
          response = await everydayEnglishAPI.idioms.getByLevel(level, page);
          break;
        case 'proverbs':
          response = await everydayEnglishAPI.proverbs.getByLevel(level, page);
          break;
        case 'collocations':
          response = await everydayEnglishAPI.collocations.getByLevel(level, page);
          break;
        case 'dailySentences':
          response = await everydayEnglishAPI.dailySentences.getByLevel(level, page);
          break;
        default:
          throw new Error('Invalid category');
      }

      if (response.success) {
        const data = response.data;
        const itemsData = data.results || data || [];
        
        // Debug: Log items with their statuses
        console.log('📊 Fetched items with statuses:', itemsData.map(item => ({
          id: item.id,
          title: item.idiom || item.proverb || item.collocation || item.sentence,
          status: item.user_progress?.status,
          is_bookmarked: item.user_progress?.is_bookmarked
        })));
        
        setItems(itemsData);
        
        const total = data.count || itemsData.length;
        setTotalCount(total);
        setTotalPages(Math.ceil(total / itemsPerPage));
        setHasNext(!!data.next);
        setHasPrevious(!!data.previous);
        setCurrentPage(page);
      }
    } catch (err) {
      console.error('Error fetching items:', err);
    } finally {
      setLoading(false);
    }
  }, [level, category]);

  // Initial fetch
  useEffect(() => {
    if (level && category) {
      fetchItems(1);
    }
  }, [level, category, fetchItems]);

  // Refresh data when user comes back to this page (after marking mastered on detail page)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && level && category) {
        // Refetch to get updated statuses
        fetchItems(currentPage || 1);
      }
    };

    const handleFocus = () => {
      if (level && category) {
        fetchItems(currentPage || 1);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [level, category, currentPage, fetchItems]);

  // Pagination handlers
  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      fetchItems(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Filter items based on active filter and search
  const getFilteredItems = () => {
    let filtered = [...items];

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => {
        const title = item.idiom || item.proverb || item.collocation || item.sentence || '';
        const meaning = item.meaning || item.context || '';
        return title.toLowerCase().includes(query) || meaning.toLowerCase().includes(query);
      });
    }

    // Apply status filter
    if (activeFilter === 'bookmarked') {
      filtered = filtered.filter(item => item.user_progress?.is_bookmarked === true);
    } else if (activeFilter === 'new') {
      filtered = filtered.filter(item => getItemStatusCategory(item) === 'new');
    } else if (activeFilter === 'learning') {
      filtered = filtered.filter(item => getItemStatusCategory(item) === 'learning');
    } else if (activeFilter === 'mastered') {
      filtered = filtered.filter(item => getItemStatusCategory(item) === 'mastered');
    }
    // 'all' returns everything

    return filtered;
  };

  const filteredItems = getFilteredItems();
  const progress = items.length > 0 ? Math.round((filterCounts.mastered / items.length) * 100) : 0;

  // Theme colors
  const bgGradient = darkMode ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#252b3b' : 'white';
  const textColor = darkMode ? 'white' : '#1e293b';
  const borderColor = darkMode ? '#374151' : '#e2e8f0';

  const handleItemClick = (itemId) => {
    router.push(`/everyday-english/${level}/${category}/${itemId}`);
  };

  const handleBookmarkToggle = async (itemId, e) => {
    e.stopPropagation();
    try {
      const apiCategory = category === 'sentences' ? 'dailySentences' : category;
      let response;

      switch(apiCategory) {
        case 'idioms': response = await everydayEnglishAPI.idioms.toggleBookmark(itemId); break;
        case 'proverbs': response = await everydayEnglishAPI.proverbs.toggleBookmark(itemId); break;
        case 'collocations': response = await everydayEnglishAPI.collocations.toggleBookmark(itemId); break;
        case 'dailySentences': response = await everydayEnglishAPI.dailySentences.toggleBookmark(itemId); break;
      }

      if (response?.success) {
        setItems(prevItems => prevItems.map(item => {
          if (item.id === itemId) {
            return { 
              ...item, 
              user_progress: { 
                ...item.user_progress, 
                is_bookmarked: response.data.is_bookmarked 
              } 
            };
          }
          return item;
        }));
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  const getItemTitle = (item) => item.idiom || item.proverb || item.collocation || item.sentence || 'Unknown';
  const getItemDefinition = (item) => item.meaning || item.context || '';

  // Get status badge
  const getStatusBadge = (item) => {
    const statusCat = getItemStatusCategory(item);
    switch(statusCat) {
      case 'mastered': return { label: 'Mastered', color: '#10b981', icon: '🏆' };
      case 'learning': return { label: 'Learning', color: '#f59e0b', icon: '📖' };
      default: return { label: 'New', color: '#6b7280', icon: '✨' };
    }
  };

  // Filter tabs
  const filters = [
    { id: 'all', name: 'All', icon: '📚' },
    { id: 'new', name: 'New', icon: '✨' },
    { id: 'learning', name: 'Learning', icon: '📖' },
    { id: 'mastered', name: 'Mastered', icon: '🏆' },
    { id: 'bookmarked', name: 'Bookmarked', icon: '⭐' },
  ];

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  if (loading && items.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: bgGradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{ width: '48px', height: '48px', border: '4px solid rgba(255,255,255,0.3)', borderTop: '4px solid white', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
          <p style={{ fontSize: '18px' }}>Loading {categoryInfo.label}...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: bgGradient, padding: '24px' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <button onClick={() => router.push('/everyday-english')} style={{ background: 'rgba(255, 255, 255, 0.2)', color: 'white', border: 'none', borderRadius: '12px', padding: '12px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', backdropFilter: 'blur(10px)' }}>
            <ArrowLeft size={20} /> Back
          </button>
          <button onClick={toggleDarkMode} style={{ background: 'rgba(255, 255, 255, 0.2)', color: 'white', border: 'none', borderRadius: '12px', padding: '12px', cursor: 'pointer', backdropFilter: 'blur(10px)' }}>
            {darkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </div>

        {/* Title Card */}
        <div style={{ background: cardBg, borderRadius: '24px', padding: '32px', marginBottom: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', border: darkMode ? `1px solid ${borderColor}` : 'none' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
            <span style={{ fontSize: '48px' }}>{categoryInfo.emoji}</span>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: textColor, margin: '0 0 4px 0' }}>
                {levelInfo.emoji} {levelInfo.label} {categoryInfo.label}
              </h1>
              <p style={{ color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b', margin: 0, fontSize: '16px' }}>{categoryInfo.description}</p>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '20px' }}>
            <div style={{ background: darkMode ? 'rgba(102, 126, 234, 0.2)' : 'rgba(102, 126, 234, 0.1)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#667eea' }}>{totalCount}</div>
              <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>Total Items</div>
            </div>
            <div style={{ background: darkMode ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.1)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#10b981' }}>{filterCounts.mastered}</div>
              <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>Mastered</div>
            </div>
            <div style={{ background: darkMode ? 'rgba(245, 158, 11, 0.2)' : 'rgba(245, 158, 11, 0.1)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#f59e0b' }}>{progress}%</div>
              <div style={{ fontSize: '14px', color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b' }}>Progress</div>
            </div>
          </div>
        </div>

        {/* Filter Buttons with Counts */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          {filters.map(filter => {
            const isActive = activeFilter === filter.id;
            const count = filterCounts[filter.id] || 0;
            
            return (
              <button 
                key={filter.id} 
                onClick={() => setActiveFilter(filter.id)} 
                style={{ 
                  background: isActive ? 'white' : 'rgba(255, 255, 255, 0.2)', 
                  color: isActive ? '#667eea' : 'white', 
                  border: 'none', 
                  padding: '12px 20px', 
                  borderRadius: '12px', 
                  fontWeight: '600', 
                  fontSize: '15px', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  backdropFilter: 'blur(10px)', 
                  boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <span>{filter.icon}</span> 
                {filter.name}
                <span style={{
                  background: isActive ? '#667eea' : 'rgba(255,255,255,0.3)',
                  color: 'white',
                  padding: '2px 8px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  minWidth: '24px',
                  textAlign: 'center'
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Search Bar */}
        <div style={{ background: cardBg, borderRadius: '16px', padding: '16px 20px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', border: darkMode ? `1px solid ${borderColor}` : 'none' }}>
          <Search size={24} color={darkMode ? 'rgba(255,255,255,0.7)' : '#64748b'} />
          <input 
            type="text" 
            placeholder={`Search ${categoryInfo.label.toLowerCase()}...`} 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            style={{ flex: 1, border: 'none', outline: 'none', fontSize: '16px', color: textColor, background: 'transparent' }} 
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}>
              <X size={20} color={darkMode ? 'rgba(255,255,255,0.7)' : '#64748b'} />
            </button>
          )}
        </div>

        {/* Results Count */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white', marginBottom: '20px', fontSize: '16px', fontWeight: '500' }}>
          <span>
            Showing {filteredItems.length} {activeFilter !== 'all' ? activeFilter : ''} items
            {searchQuery && ` for "${searchQuery}"`}
          </span>
          <span>Page {currentPage} of {totalPages}</span>
        </div>

        {/* Content Cards */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'white' }}>
            <div style={{ width: '32px', height: '32px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid white', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }}></div>
            Loading...
          </div>
        ) : filteredItems.length > 0 ? (
          <div style={{ display: 'grid', gap: '16px', marginBottom: '32px' }}>
            {filteredItems.map((item) => {
              const title = getItemTitle(item);
              const definition = getItemDefinition(item);
              const badge = getStatusBadge(item);
              const isBookmarked = item.user_progress?.is_bookmarked;

              return (
                <div 
                  key={item.id} 
                  onClick={() => handleItemClick(item.id)} 
                  style={{ 
                    background: cardBg, 
                    borderRadius: '16px', 
                    padding: '24px', 
                    cursor: 'pointer', 
                    transition: 'all 0.2s', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)', 
                    position: 'relative', 
                    overflow: 'hidden', 
                    border: darkMode ? `1px solid ${borderColor}` : 'none' 
                  }} 
                  onMouseEnter={(e) => { 
                    e.currentTarget.style.transform = 'translateY(-4px)'; 
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.15)'; 
                  }} 
                  onMouseLeave={(e) => { 
                    e.currentTarget.style.transform = 'translateY(0)'; 
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'; 
                  }}
                >
                  {/* Status Badge */}
                  <div style={{ 
                    position: 'absolute', 
                    top: '16px', 
                    right: '16px', 
                    background: badge.color, 
                    color: 'white', 
                    padding: '6px 12px', 
                    borderRadius: '8px', 
                    fontSize: '12px', 
                    fontWeight: '600', 
                    textTransform: 'uppercase',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <span>{badge.icon}</span> {badge.label}
                  </div>

                  {/* Bookmark Button */}
                  <button 
                    onClick={(e) => handleBookmarkToggle(item.id, e)} 
                    style={{ 
                      position: 'absolute', 
                      top: '16px', 
                      left: '16px', 
                      background: isBookmarked ? '#f59e0b' : 'rgba(107, 114, 128, 0.2)', 
                      color: 'white', 
                      border: 'none', 
                      borderRadius: '8px', 
                      padding: '8px', 
                      cursor: 'pointer', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {isBookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                  </button>

                  <div style={{ marginRight: '100px', marginTop: '40px' }}>
                    <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '8px' }}>{title}</h3>
                    <p style={{ color: darkMode ? 'rgba(255,255,255,0.8)' : '#475569', fontSize: '16px', lineHeight: '1.6', margin: '0 0 12px 0' }}>{definition}</p>
                    {item.example_sentences && item.example_sentences.length > 0 && (
                      <p style={{ color: darkMode ? 'rgba(255,255,255,0.6)' : '#64748b', fontSize: '14px', fontStyle: 'italic', margin: 0 }}>"{item.example_sentences[0]}"</p>
                    )}
                  </div>

                  {item.has_audio && (
                    <div style={{ position: 'absolute', bottom: '16px', right: '16px' }}>
                      <Volume2 size={20} color={darkMode ? 'rgba(255,255,255,0.4)' : '#9ca3af'} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ background: cardBg, borderRadius: '20px', padding: '60px 40px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', border: darkMode ? `1px solid ${borderColor}` : 'none' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>
              {activeFilter === 'bookmarked' ? '⭐' : 
               activeFilter === 'mastered' ? '🏆' : 
               activeFilter === 'learning' ? '📖' : 
               activeFilter === 'new' ? '✨' : '🔍'}
            </div>
            <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: textColor, marginBottom: '12px' }}>
              No {activeFilter !== 'all' ? activeFilter : ''} {categoryInfo.label} Found
            </h3>
            <p style={{ color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b', fontSize: '16px', marginBottom: '20px' }}>
              {searchQuery 
                ? `No results matching "${searchQuery}"`
                : activeFilter === 'bookmarked' 
                  ? 'You haven\'t bookmarked any items yet.'
                  : activeFilter === 'mastered'
                    ? 'You haven\'t mastered any items yet.'
                    : activeFilter === 'learning'
                      ? 'No items in progress yet.'
                      : 'No items found.'
              }
            </p>
            {(searchQuery || activeFilter !== 'all') && (
              <button
                onClick={() => { setSearchQuery(''); setActiveFilter('all'); }}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Show All {categoryInfo.label}
              </button>
            )}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && filteredItems.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '32px', marginBottom: '32px', flexWrap: 'wrap' }}>
            <button onClick={() => goToPage(1)} disabled={currentPage === 1} style={{ background: currentPage === 1 ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)', color: currentPage === 1 ? 'rgba(255,255,255,0.4)' : 'white', border: 'none', borderRadius: '10px', padding: '10px 12px', cursor: currentPage === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronsLeft size={20} />
            </button>
            <button onClick={() => goToPage(currentPage - 1)} disabled={!hasPrevious} style={{ background: !hasPrevious ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)', color: !hasPrevious ? 'rgba(255,255,255,0.4)' : 'white', border: 'none', borderRadius: '10px', padding: '10px 12px', cursor: !hasPrevious ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronLeft size={20} />
            </button>

            {getPageNumbers().map((page, index) => (
              <button key={index} onClick={() => page !== '...' && goToPage(page)} disabled={page === '...'} style={{ background: page === currentPage ? 'white' : page === '...' ? 'transparent' : 'rgba(255,255,255,0.2)', color: page === currentPage ? '#667eea' : 'white', border: 'none', borderRadius: '10px', padding: '10px 16px', cursor: page === '...' ? 'default' : 'pointer', fontWeight: page === currentPage ? 'bold' : '600', fontSize: '15px', minWidth: '44px', boxShadow: page === currentPage ? '0 4px 12px rgba(0,0,0,0.15)' : 'none' }}>
                {page}
              </button>
            ))}

            <button onClick={() => goToPage(currentPage + 1)} disabled={!hasNext} style={{ background: !hasNext ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)', color: !hasNext ? 'rgba(255,255,255,0.4)' : 'white', border: 'none', borderRadius: '10px', padding: '10px 12px', cursor: !hasNext ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronRight size={20} />
            </button>
            <button onClick={() => goToPage(totalPages)} disabled={currentPage === totalPages} style={{ background: currentPage === totalPages ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.2)', color: currentPage === totalPages ? 'rgba(255,255,255,0.4)' : 'white', border: 'none', borderRadius: '10px', padding: '10px 12px', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ChevronsRight size={20} />
            </button>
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