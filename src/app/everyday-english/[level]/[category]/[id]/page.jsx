/**
 * Everyday English Item Detail Page - Fixed Version
 * ==================================================
 * With working Mark as Mastered and Next/Previous navigation
 * 
 * Location: src/app/everyday-english/[level]/[category]/[id]/page.jsx
 */

'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Volume2, 
  Bookmark, 
  BookmarkCheck,
  Copy, 
  Check,
  Play,
  Pause,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Target,
  CheckCircle,
  Puzzle,
  Quote,
  BookOpen,
  MessageCircle,
  Loader2,
} from 'lucide-react';
import { everydayEnglishAPI } from '@/services/api';

export default function ItemDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { level, category, id } = params;

  // State
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [markingMastered, setMarkingMastered] = useState(false);
  const [currentStatus, setCurrentStatus] = useState('new');
  
  // Navigation state
  const [allItemIds, setAllItemIds] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  
  const audioRef = useRef(null);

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
        return { 
          label: 'Idioms', 
          emoji: '💬', 
          icon: Puzzle,
          description: 'Colorful expressions'
        };
      case 'proverbs':
        return { 
          label: 'Proverbs', 
          emoji: '📜', 
          icon: Quote,
          description: 'Wisdom sayings'
        };
      case 'collocations':
        return { 
          label: 'Collocations', 
          emoji: '🔗', 
          icon: BookOpen,
          description: 'Word combinations'
        };
      case 'sentences':
      case 'daily_use':
        return { 
          label: 'Daily-Use Sentences', 
          emoji: '💬', 
          icon: MessageCircle,
          description: 'Essential phrases'
        };
      default:
        return { 
          label: category, 
          emoji: '📚', 
          icon: BookOpen,
          description: 'English expressions'
        };
    }
  };

  // Level info
  const getLevelInfo = () => {
    switch(level) {
      case 'basic':
        return { label: 'Basic', emoji: '📗' };
      case 'intermediate':
        return { label: 'Intermediate', emoji: '📘' };
      case 'advanced':
        return { label: 'Advanced', emoji: '📕' };
      default:
        return { label: level, emoji: '📚' };
    }
  };

  const categoryInfo = getCategoryInfo();
  const levelInfo = getLevelInfo();

  // Get endpoint name
  const getEndpoint = () => {
    switch(category) {
      case 'idioms': return 'idioms';
      case 'proverbs': return 'proverbs';
      case 'collocations': return 'collocations';
      case 'sentences': 
      case 'daily_use': return 'dailySentences';
      default: return category;
    }
  };

  // Fetch all items for navigation
  const fetchAllItemIds = async () => {
    try {
      const endpoint = getEndpoint();
      let response;
      
      switch(endpoint) {
        case 'idioms':
          response = await everydayEnglishAPI.idioms.getByLevel(level);
          break;
        case 'proverbs':
          response = await everydayEnglishAPI.proverbs.getByLevel(level);
          break;
        case 'collocations':
          response = await everydayEnglishAPI.collocations.getByLevel(level);
          break;
        case 'dailySentences':
          response = await everydayEnglishAPI.dailySentences.getByLevel(level);
          break;
        default:
          return;
      }
      
      if (response.success) {
        const items = response.data.results || response.data || [];
        const ids = items.map(item => item.id);
        setAllItemIds(ids);
        
        // Find current index - handle both UUID and numeric IDs
        const index = ids.findIndex(itemId => String(itemId) === String(id));
        setCurrentIndex(index);
      }
    } catch (err) {
      console.error('Error fetching item IDs for navigation:', err);
    }
  };

  // Fetch item detail
  const fetchItem = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const endpoint = getEndpoint();
      let response;
      
      switch(endpoint) {
        case 'idioms':
          response = await everydayEnglishAPI.idioms.getDetail(id);
          break;
        case 'proverbs':
          response = await everydayEnglishAPI.proverbs.getDetail(id);
          break;
        case 'collocations':
          response = await everydayEnglishAPI.collocations.getDetail(id);
          break;
        case 'dailySentences':
          response = await everydayEnglishAPI.dailySentences.getDetail(id);
          break;
        default:
          throw new Error('Invalid category');
      }
      
      if (response.success) {
        setItem(response.data);
        setIsBookmarked(response.data.user_progress?.is_bookmarked || false);
        setCurrentStatus(response.data.user_progress?.status || 'new');
      } else {
        setError(response.error || 'Failed to fetch item');
      }
    } catch (err) {
      console.error('Error fetching item:', err);
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  // Mark as viewed
  const markAsViewed = async () => {
    try {
      const endpoint = getEndpoint();
      switch(endpoint) {
        case 'idioms':
          await everydayEnglishAPI.idioms.markViewed(id);
          break;
        case 'proverbs':
          await everydayEnglishAPI.proverbs.markViewed(id);
          break;
        case 'collocations':
          await everydayEnglishAPI.collocations.markViewed(id);
          break;
        case 'dailySentences':
          await everydayEnglishAPI.dailySentences.markViewed(id);
          break;
      }
    } catch (err) {
      console.error('Error marking as viewed:', err);
    }
  };

  // Mark as mastered
  const markAsMastered = async () => {
    try {
      setMarkingMastered(true);
      const endpoint = getEndpoint();
      let response;
      
      switch(endpoint) {
        case 'idioms':
          response = await everydayEnglishAPI.idioms.markMastered(id);
          break;
        case 'proverbs':
          response = await everydayEnglishAPI.proverbs.markMastered(id);
          break;
        case 'collocations':
          response = await everydayEnglishAPI.collocations.markMastered(id);
          break;
        case 'dailySentences':
          response = await everydayEnglishAPI.dailySentences.markMastered(id);
          break;
      }
      
      if (response && response.success) {
        setCurrentStatus('mastered');
        
        // Show success notification with option to go next
        if (hasNext) {
          const goNext = window.confirm('✅ Marked as mastered!\n\nWould you like to go to the next item?');
          if (goNext) {
            goToNext();
          }
        } else {
          alert('🎉 Congratulations! You\'ve mastered this item!');
        }
      }
    } catch (err) {
      console.error('Error marking as mastered:', err);
      alert('Failed to mark as mastered. Please try again.');
    } finally {
      setMarkingMastered(false);
    }
  };

  // Toggle bookmark
  const toggleBookmark = async () => {
    try {
      const endpoint = getEndpoint();
      let response;
      
      switch(endpoint) {
        case 'idioms':
          response = await everydayEnglishAPI.idioms.toggleBookmark(id);
          break;
        case 'proverbs':
          response = await everydayEnglishAPI.proverbs.toggleBookmark(id);
          break;
        case 'collocations':
          response = await everydayEnglishAPI.collocations.toggleBookmark(id);
          break;
        case 'dailySentences':
          response = await everydayEnglishAPI.dailySentences.toggleBookmark(id);
          break;
      }
      
      if (response.success) {
        setIsBookmarked(response.data.is_bookmarked);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    }
  };

  // Navigation functions
  const goToPrevious = () => {
    if (currentIndex > 0) {
      const prevId = allItemIds[currentIndex - 1];
      router.push(`/everyday-english/${level}/${category}/${prevId}`);
    }
  };

  const goToNext = () => {
    if (currentIndex < allItemIds.length - 1) {
      const nextId = allItemIds[currentIndex + 1];
      router.push(`/everyday-english/${level}/${category}/${nextId}`);
    }
  };

  const hasPrevious = currentIndex > 0;
  const hasNext = currentIndex < allItemIds.length - 1 && currentIndex !== -1;

  // Initial load
  useEffect(() => {
    if (id && level && category) {
      fetchItem();
      markAsViewed();
      fetchAllItemIds();
    }
  }, [id, category, level]);

  // Get main content
  const getMainContent = () => {
    if (!item) return { title: '', subtitle: '' };
    
    switch(category) {
      case 'idioms':
        return { 
          title: item.idiom, 
          subtitle: 'Idiom' 
        };
      case 'proverbs':
        return { 
          title: item.proverb, 
          subtitle: 'Proverb' 
        };
      case 'collocations':
        return { 
          title: item.collocation, 
          subtitle: 'Collocation'
        };
      case 'sentences':
      case 'daily_use':
        return { 
          title: item.sentence, 
          subtitle: 'Daily-Use Sentence' 
        };
      default:
        return { title: '', subtitle: '' };
    }
  };

  // Audio functions
  const toggleAudio = () => {
    if (!item.has_audio || !item.audio_file) return;
    
    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioRef.current?.play().catch(console.error);
    }
    setIsPlaying(!isPlaying);
  };

  // Copy to clipboard
  const copyToClipboard = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Get status badge
  const getStatusBadge = () => {
    switch(currentStatus) {
      case 'mastered':
        return { label: 'Mastered', color: '#22c55e' };
      case 'practiced':
        return { label: 'Practiced', color: '#f59e0b' };
      case 'viewed':
        return { label: 'Viewed', color: '#3b82f6' };
      default:
        return { label: 'New', color: '#6b7280' };
    }
  };

  // Theme colors
  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#252b3b' : 'white';
  const textColor = darkMode ? 'white' : '#1e293b';
  const borderColor = darkMode ? '#374151' : '#e2e8f0';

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
          <p style={{ fontSize: '18px' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div style={{
        minHeight: '100vh',
        background: bgGradient,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
            {error || 'Item not found'}
          </h2>
          <button
            onClick={() => router.back()}
            style={{
              padding: '12px 24px',
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              margin: '0 auto'
            }}
          >
            <ArrowLeft size={20} />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const mainContent = getMainContent();
  const statusBadge = getStatusBadge();

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      color: textColor
    }}>
      {/* Audio element */}
      {item.has_audio && item.audio_file && (
        <audio 
          ref={audioRef} 
          src={item.audio_file} 
          onEnded={() => setIsPlaying(false)}
          onError={() => setIsPlaying(false)}
        />
      )}

      {/* Header - Dark Navbar */}
      <div style={{
        background: '#1a1f2e',
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 100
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
            <span style={{ fontSize: '32px' }}>{categoryInfo.emoji}</span>
            {categoryInfo.label}
          </h1>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            margin: 0,
            fontSize: '14px'
          }}>
            {levelInfo.label} Level • Item {currentIndex + 1} of {allItemIds.length || '...'}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Audio Button */}
          {item.has_audio && item.audio_file && (
            <button
              onClick={toggleAudio}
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
              {isPlaying ? <Pause size={16} color="white" /> : <Volume2 size={16} color="white" />}
            </button>
          )}

          {/* Bookmark Button */}
          <button
            onClick={toggleBookmark}
            style={{
              background: isBookmarked ? '#f59e0b' : 'rgba(255, 255, 255, 0.3)',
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
            {isBookmarked ? <BookmarkCheck size={16} color="white" /> : <Bookmark size={16} color="white" />}
          </button>

          {/* Theme Toggle */}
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
          
          {/* Back Button */}
          <button
            onClick={() => router.push(`/everyday-english/${level}/${category}`)}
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
            Back to {categoryInfo.label}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        {/* Hero Section */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '24px',
          padding: '60px 40px',
          textAlign: 'center',
          marginBottom: '32px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: 'white',
            margin: '0 0 20px 0',
            lineHeight: '1.2'
          }}>
            "{mainContent.title}"
          </h1>

          {/* Audio Play Button */}
          {item.has_audio && item.audio_file && (
            <button
              onClick={toggleAudio}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: '2px solid white',
                borderRadius: '50px',
                padding: '16px 32px',
                color: 'white',
                fontSize: '18px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: '0 auto 30px',
                backdropFilter: 'blur(10px)'
              }}
            >
              {isPlaying ? <Pause size={24} /> : <Play size={24} />}
              {isPlaying ? 'Playing...' : 'Play Audio'}
            </button>
          )}

          {/* Status Badges */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            flexWrap: 'wrap'
          }}>
            <span style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              🏷️ {mainContent.subtitle}
            </span>
            
            <span style={{
              background: statusBadge.color,
              color: 'white',
              padding: '8px 16px',
              borderRadius: '20px',
              fontSize: '14px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              📊 {statusBadge.label}
            </span>

            {isBookmarked && (
              <span style={{
                background: '#f59e0b',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                ⭐ Bookmarked
              </span>
            )}
          </div>
        </div>

        {/* Meaning Card */}
        {item.meaning && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            border: darkMode ? `1px solid ${borderColor}` : 'none'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: textColor,
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              📖 Meaning
            </h2>
            <div style={{
              width: '100%',
              height: '1px',
              background: darkMode ? borderColor : '#e2e8f0',
              marginBottom: '20px'
            }} />
            <p style={{
              fontSize: '18px',
              lineHeight: '1.6',
              color: darkMode ? 'rgba(255,255,255,0.9)' : '#374151',
              margin: 0
            }}>
              {item.meaning}
            </p>
          </div>
        )}

        {/* Examples Card */}
        {item.example_sentences && item.example_sentences.length > 0 && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            border: darkMode ? `1px solid ${borderColor}` : 'none'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: textColor,
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              💡 Examples
            </h2>
            <div style={{
              width: '100%',
              height: '1px',
              background: darkMode ? borderColor : '#e2e8f0',
              marginBottom: '20px'
            }} />
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {item.example_sentences.map((example, index) => (
                <div
                  key={index}
                  style={{
                    background: darkMode ? 'rgba(255,255,255,0.05)' : '#f8fafc',
                    borderRadius: '12px',
                    padding: '20px',
                    border: darkMode ? `1px solid ${borderColor}` : '1px solid #e2e8f0'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    justifyContent: 'space-between',
                    gap: '16px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <span style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#667eea',
                        marginBottom: '8px',
                        display: 'block'
                      }}>
                        {index + 1}
                      </span>
                      <p style={{
                        fontSize: '16px',
                        fontStyle: 'italic',
                        color: darkMode ? 'rgba(255,255,255,0.8)' : '#475569',
                        margin: 0,
                        lineHeight: '1.5'
                      }}>
                        "{example}"
                      </p>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => copyToClipboard(example, index)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '8px',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: darkMode ? 'rgba(255,255,255,0.6)' : '#6b7280'
                        }}
                      >
                        {copiedIndex === index ? <Check size={16} color="#22c55e" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Usage Guidance Card */}
        {(item.when_to_use || item.when_not_to_use) && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            border: darkMode ? `1px solid ${borderColor}` : 'none'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: textColor,
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              🎯 Usage Guidance
            </h2>
            <div style={{
              width: '100%',
              height: '1px',
              background: darkMode ? borderColor : '#e2e8f0',
              marginBottom: '20px'
            }} />
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {item.when_to_use && (
                <div style={{
                  background: darkMode ? 'rgba(34, 197, 94, 0.1)' : '#f0fdf4',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(34, 197, 94, 0.2)'
                }}>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#22c55e',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    ✅ When to use
                  </h3>
                  <p style={{
                    fontSize: '16px',
                    color: darkMode ? 'rgba(255,255,255,0.8)' : '#374151',
                    margin: 0,
                    lineHeight: '1.5'
                  }}>
                    {item.when_to_use}
                  </p>
                </div>
              )}

              {item.when_not_to_use && (
                <div style={{
                  background: darkMode ? 'rgba(239, 68, 68, 0.1)' : '#fef2f2',
                  borderRadius: '12px',
                  padding: '20px',
                  border: '1px solid rgba(239, 68, 68, 0.2)'
                }}>
                  <h3 style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#ef4444',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    ❌ When NOT to use
                  </h3>
                  <p style={{
                    fontSize: '16px',
                    color: darkMode ? 'rgba(255,255,255,0.8)' : '#374151',
                    margin: 0,
                    lineHeight: '1.5'
                  }}>
                    {item.when_not_to_use}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tags Section */}
        {item.tags && item.tags.length > 0 && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '32px',
            marginBottom: '24px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            border: darkMode ? `1px solid ${borderColor}` : 'none'
          }}>
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: textColor,
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              🏷️ Related Tags
            </h2>
            <div style={{
              width: '100%',
              height: '1px',
              background: darkMode ? borderColor : '#e2e8f0',
              marginBottom: '20px'
            }} />
            
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              {item.tags.map((tag, index) => (
                <span
                  key={index}
                  style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div style={{
          background: cardBg,
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          border: darkMode ? `1px solid ${borderColor}` : 'none'
        }}>
          {/* Previous/Next Navigation */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <button
              onClick={goToPrevious}
              disabled={!hasPrevious}
              style={{
                background: hasPrevious ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : (darkMode ? '#374151' : '#e2e8f0'),
                border: 'none',
                color: hasPrevious ? 'white' : (darkMode ? 'rgba(255,255,255,0.4)' : '#9ca3af'),
                fontSize: '16px',
                cursor: hasPrevious ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                borderRadius: '12px',
                fontWeight: '600',
                transition: 'all 0.2s ease'
              }}
            >
              <ChevronLeft size={20} />
              Previous Item
            </button>

            <span style={{
              color: darkMode ? 'rgba(255,255,255,0.6)' : '#6b7280',
              fontSize: '14px'
            }}>
              {currentIndex + 1} / {allItemIds.length || '...'}
            </span>

            <button
              onClick={goToNext}
              disabled={!hasNext}
              style={{
                background: hasNext ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : (darkMode ? '#374151' : '#e2e8f0'),
                border: 'none',
                color: hasNext ? 'white' : (darkMode ? 'rgba(255,255,255,0.4)' : '#9ca3af'),
                fontSize: '16px',
                cursor: hasNext ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 20px',
                borderRadius: '12px',
                fontWeight: '600',
                transition: 'all 0.2s ease'
              }}
            >
              Next Item
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={markAsMastered}
              disabled={markingMastered || currentStatus === 'mastered'}
              style={{
                background: currentStatus === 'mastered' 
                  ? '#86efac' 
                  : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
                color: currentStatus === 'mastered' ? '#166534' : 'white',
                border: 'none',
                padding: '16px 32px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: markingMastered || currentStatus === 'mastered' ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: currentStatus === 'mastered' ? 'none' : '0 4px 12px rgba(34, 197, 94, 0.3)',
                opacity: markingMastered ? 0.7 : 1,
                transition: 'all 0.2s ease'
              }}
            >
              {markingMastered ? (
                <>
                  <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                  Marking...
                </>
              ) : currentStatus === 'mastered' ? (
                <>
                  <CheckCircle size={20} />
                  Already Mastered
                </>
              ) : (
                <>
                  <CheckCircle size={20} />
                  Mark as Mastered
                </>
              )}
            </button>

            <button
              onClick={() => router.push(`/everyday-english/${level}/practice`)}
              style={{
                background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                color: 'white',
                border: 'none',
                padding: '16px 32px',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
              }}
            >
              <Target size={20} />
              Practice This
            </button>
          </div>
        </div>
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