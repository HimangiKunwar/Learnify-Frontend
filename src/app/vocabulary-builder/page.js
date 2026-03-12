'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Brain, Star, TrendingUp, Search, Volume2, Check, X, RefreshCw, Sparkles, Award, Target, ArrowLeft, Moon, Sun, MessageCircle, Zap, Quote } from 'lucide-react';
// ✅ IMPORT CENTRALIZED API
import { vocabularyAPI } from '@/services/api';

export default function VocabularyBuilder() {
  const router = useRouter();
  const [vocabularyList, setVocabularyList] = useState([]);
  const [phrasesList, setPhrasesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedWord, setSelectedWord] = useState(null);
  const [learnedWords, setLearnedWords] = useState([]);
  const [learnedPhrases, setLearnedPhrases] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [userLevel, setUserLevel] = useState('Intermediate');
  const [generating, setGenerating] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('words'); // 'words' or 'phrases'
  const [selectedPhraseType, setSelectedPhraseType] = useState('all'); // 'all', 'idiom', 'phrasal_verb', 'proverb'
  const wordsPerPage = 10;

  // Helper functions for localStorage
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

  // Categories based on difficulty and themes
  const categories = [
    { id: 'all', name: 'All Words', icon: BookOpen, color: '#667eea' },
    { id: 'easy', name: 'Basic', icon: Target, color: '#10B981' },
    { id: 'elementary', name: 'Elementary', icon: Star, color: '#06B6D4' },
    { id: 'medium', name: 'Intermediate', icon: TrendingUp, color: '#F59E0B' },
    { id: 'hard', name: 'Advanced', icon: Brain, color: '#8B5CF6' },
    { id: 'extreme', name: 'Expert', icon: Award, color: '#EF4444' }
  ];

  // Phrase type filters
  const phraseTypes = [
    { id: 'all', name: 'All Types', icon: MessageCircle, color: '#667eea' },
    { id: 'idiom', name: 'Idioms', icon: Sparkles, color: '#10B981' },
    { id: 'phrasal_verb', name: 'Phrasal Verbs', icon: Zap, color: '#F59E0B' },
    { id: 'proverb', name: 'Proverbs', icon: Quote, color: '#8B5CF6' }
  ];

  // Level filters for phrases
  const levelFilters = [
    { id: 'all', name: 'All Levels', color: '#667eea' },
    { id: 'A1', name: 'A1', color: '#10B981' },
    { id: 'A2', name: 'A2', color: '#06B6D4' },
    { id: 'B1', name: 'B1', color: '#F59E0B' },
    { id: 'B2', name: 'B2', color: '#8B5CF6' },
    { id: 'C1', name: 'C1', color: '#EF4444' },
    { id: 'C2', name: 'C2', color: '#DC2626' }
  ];

  useEffect(() => {
    loadData();
  }, [activeTab]);

  // Load dark mode preference
  useEffect(() => {
    const savedMode = getUserItem('darkMode', false);
    setDarkMode(savedMode);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    setUserItem('darkMode', newMode);
  };

  // ============================================
  // 📥 LOAD DATA BASED ON ACTIVE TAB
  // ============================================
  const loadData = async () => {
    if (activeTab === 'words') {
      await loadVocabularyWordFromDatabase();
    } else {
      await loadPhrasesFromDatabase();
    }
  };

  // ============================================
  // 📥 FETCH VOCABULARY FROM JSON FILE
  // ============================================
  const loadVocabularyWordFromDatabase = async () => {
    setLoading(true);
    
    try {
      // ✅ FETCH WORDS FROM LOCAL JSON FILE
      const response = await fetch('/vocabulary_list.json');
      const vocabularyData = await response.json();
      
      // Transform JSON data to match component format
      const transformedWords = vocabularyData.map((word, index) => ({
        word: word.word,
        definition: word.definition,
        category: mapLevelToCategory(word.level),
        level: word.level,
        example: word.example,
        synonyms: [],
        difficulty: getDifficultyFromLevel(word.level),
        id: index + 1,
        is_learned: getUserItem(`learned_word_${word.word}`, false),
        is_favorite: false
      }));
      
      setVocabularyList(transformedWords);
      console.log(`✅ Loaded ${transformedWords.length} words from JSON file`);
      
      // Load learned words from localStorage
      const learnedWordsFromStorage = transformedWords
        .filter(w => w.is_learned)
        .map(w => w.word);
      setLearnedWords(learnedWordsFromStorage);
      
    } catch (error) {
      console.error('Error loading vocabulary from JSON:', error);
      // Fallback to hardcoded words if JSON fails
      loadHardcodedVocabulary();
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // 📥 FETCH PHRASES FROM JSON FILE
  // ============================================
  const loadPhrasesFromDatabase = async () => {
    setLoading(true);
    
    try {
      // ✅ FETCH PHRASES FROM LOCAL JSON FILE
      const response = await fetch('/phrases_list.json');
      const phrasesData = await response.json();
      
      // Transform JSON data to match component format
      const transformedPhrases = phrasesData.map((phrase, index) => ({
        ...phrase,
        is_learned: getUserItem(`learned_phrase_${phrase.phrase}`, false),
        is_favorite: false
      }));
      
      setPhrasesList(transformedPhrases);
      console.log(`✅ Loaded ${transformedPhrases.length} phrases from JSON file`);
      
      // Load learned phrases from localStorage
      const learnedPhrasesFromStorage = transformedPhrases
        .filter(p => p.is_learned)
        .map(p => p.phrase);
      setLearnedPhrases(learnedPhrasesFromStorage);
      
    } catch (error) {
      console.error('Error loading phrases from JSON:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to map level to category
  const mapLevelToCategory = (level) => {
    switch(level) {
      case 'A1': return 'easy';
      case 'A2': return 'elementary';
      case 'B1': return 'medium';
      case 'B2': return 'hard';
      case 'C1': return 'extreme';
      case 'C2': return 'extreme';
      default: return 'medium';
    }
  };

  // Helper function to get difficulty from level
  const getDifficultyFromLevel = (level) => {
    switch(level) {
      case 'A1': return 1;
      case 'A2': return 1;
      case 'B1': return 2;
      case 'B2': return 3;
      case 'C1': return 4;
      case 'C2': return 4;
      default: return 2;
    }
  };

  // Helper function to convert level to difficulty number (legacy)
  const getDifficultyLevel = (level) => {
    switch(level) {
      case 'easy': return 1;
      case 'medium': return 2;
      case 'hard': return 3;
      case 'extreme': return 4;
      default: return 2;
    }
  };

  // ============================================
  // 🎯 LOAD HARDCODED VOCABULARY
  // ============================================
  const loadHardcodedVocabulary = () => {
    const sampleWords = [
      { word: 'Abundant', definition: 'Existing in large quantities; plentiful', level: 'medium', example: 'The forest was abundant with wildlife.' },
      { word: 'Analyze', definition: 'To examine in detail', level: 'medium', example: 'Scientists analyze data to draw conclusions.' },
      { word: 'Articulate', definition: 'To express clearly', level: 'hard', example: 'She could articulate her thoughts perfectly.' },
      { word: 'Collaborate', definition: 'To work together', level: 'medium', example: 'Teams collaborate to achieve common goals.' },
      { word: 'Comprehensive', definition: 'Complete and including everything', level: 'hard', example: 'The report was comprehensive and detailed.' },
      { word: 'Demonstrate', definition: 'To show clearly', level: 'medium', example: 'The teacher will demonstrate the experiment.' },
      { word: 'Efficient', definition: 'Working well without waste', level: 'medium', example: 'The new system is more efficient.' },
      { word: 'Fundamental', definition: 'Basic and essential', level: 'hard', example: 'Reading is fundamental to education.' },
      { word: 'Generate', definition: 'To create or produce', level: 'medium', example: 'Solar panels generate electricity.' },
      { word: 'Implement', definition: 'To put into action', level: 'hard', example: 'The company will implement new policies.' }
    ];
    
    const transformedWords = sampleWords.map((word, index) => ({
      word: word.word,
      definition: word.definition,
      category: word.level,
      level: word.level,
      example: word.example,
      synonyms: [],
      difficulty: getDifficultyLevel(word.level),
      id: index + 1,
      is_learned: false,
      is_favorite: false
    }));
    
    setVocabularyList(transformedWords);
    console.log(`✅ Loaded ${transformedWords.length} hardcoded words`);
  };

  // ============================================
  // ⭐ MARK AS LEARNED (WORDS)
  // ============================================
  const markAsLearned = (word) => {
    try {
      // Update localStorage
      setUserItem(`learned_word_${word}`, true);
      
      // Update state
      setLearnedWords([...learnedWords, word]);
      
      // Update vocabulary list
      setVocabularyList(prevWords => 
        prevWords.map(w => 
          w.word === word 
            ? { ...w, is_learned: true }
            : w
        )
      );
      
      // Trigger custom event to notify dashboard
      window.dispatchEvent(new CustomEvent('vocabularyUpdated'));
      
      console.log(`✅ Marked "${word}" as learned`);
    } catch (error) {
      console.error('Error marking word as learned:', error);
    }
  };

  // ============================================
  // ❌ REMOVE FROM LEARNED (WORDS)
  // ============================================
  const removeFromLearned = (word) => {
    try {
      // Update localStorage
      setUserItem(`learned_word_${word}`, false);
      
      // Update state
      setLearnedWords(learnedWords.filter(w => w !== word));
      
      // Update vocabulary list
      setVocabularyList(prevWords => 
        prevWords.map(w => 
          w.word === word 
            ? { ...w, is_learned: false }
            : w
        )
      );
      
      // Trigger custom event to notify dashboard
      window.dispatchEvent(new CustomEvent('vocabularyUpdated'));
      
      console.log(`❌ Removed "${word}" from learned`);
    } catch (error) {
      console.error('Error removing word from learned:', error);
    }
  };

  // ============================================
  // ⭐ MARK PHRASE AS LEARNED
  // ============================================
  const markPhraseAsLearned = (phrase) => {
    try {
      // Update localStorage
      setUserItem(`learned_phrase_${phrase}`, true);
      
      // Update state
      setLearnedPhrases([...learnedPhrases, phrase]);
      
      // Update phrases list
      setPhrasesList(prevPhrases => 
        prevPhrases.map(p => 
          p.phrase === phrase 
            ? { ...p, is_learned: true }
            : p
        )
      );
      
      // Trigger custom event to notify dashboard
      window.dispatchEvent(new CustomEvent('phrasesUpdated'));
      
      console.log(`✅ Marked "${phrase}" as learned`);
    } catch (error) {
      console.error('Error marking phrase as learned:', error);
    }
  };

  // ============================================
  // ❌ REMOVE PHRASE FROM LEARNED
  // ============================================
  const removePhraseFromLearned = (phrase) => {
    try {
      // Update localStorage
      setUserItem(`learned_phrase_${phrase}`, false);
      
      // Update state
      setLearnedPhrases(learnedPhrases.filter(p => p !== phrase));
      
      // Update phrases list
      setPhrasesList(prevPhrases => 
        prevPhrases.map(p => 
          p.phrase === phrase 
            ? { ...p, is_learned: false }
            : p
        )
      );
      
      // Trigger custom event to notify dashboard
      window.dispatchEvent(new CustomEvent('phrasesUpdated'));
      
      console.log(`❌ Removed "${phrase}" from learned`);
    } catch (error) {
      console.error('Error removing phrase from learned:', error);
    }
  };

  // Filter words based on search and category
  const filteredWords = vocabularyList.filter(word => {
    const matchesSearch = word.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         word.definition.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || word.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Filter phrases based on search, type, and level
  const filteredPhrases = phrasesList.filter(phrase => {
    const matchesSearch = phrase.phrase.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         phrase.meaning.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedPhraseType === 'all' || phrase.type === selectedPhraseType;
    const matchesLevel = selectedCategory === 'all' || phrase.level === selectedCategory;
    return matchesSearch && matchesType && matchesLevel;
  });

  // Get current items based on active tab
  const currentItems = activeTab === 'words' ? filteredWords : filteredPhrases;
  
  // Pagination
  const indexOfLastWord = currentPage * wordsPerPage;
  const indexOfFirstWord = indexOfLastWord - wordsPerPage;
  const currentWords = currentItems.slice(indexOfFirstWord, indexOfLastWord);
  const totalPages = Math.ceil(currentItems.length / wordsPerPage);

  // Get category color
  const getCategoryColor = (category) => {
    const cat = categories.find(c => c.id === category);
    return cat ? cat.color : '#667eea';
  };

  // Get phrase type color
  const getPhraseTypeColor = (type) => {
    const phraseType = phraseTypes.find(t => t.id === type);
    return phraseType ? phraseType.color : '#667eea';
  };

  // Get level color
  const getLevelColor = (level) => {
    const levelFilter = levelFilters.find(l => l.id === level);
    return levelFilter ? levelFilter.color : '#667eea';
  };

  // Progress calculation
  const wordsProgress = vocabularyList.length > 0 
    ? Math.round((learnedWords.length / vocabularyList.length) * 100) 
    : 0;
  
  const phrasesProgress = phrasesList.length > 0 
    ? Math.round((learnedPhrases.length / phrasesList.length) * 100) 
    : 0;

  const currentProgress = activeTab === 'words' ? wordsProgress : phrasesProgress;
  const currentLearned = activeTab === 'words' ? learnedWords.length : learnedPhrases.length;
  const currentTotal = activeTab === 'words' ? vocabularyList.length : phrasesList.length;

  // Theme colors
  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#1e293b';
  const borderColor = darkMode ? '#4a5568' : '#ddd';

  // ============================================
  // 🎨 RENDER
  // ============================================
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
          <RefreshCw size={48} style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '16px', fontSize: '18px' }}>
            Loading {activeTab === 'words' ? 'vocabulary' : 'phrases'}...
          </p>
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
      {/* Header */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        padding: '20px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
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
            <BookOpen size={32} />
            Vocabulary Builder
          </h1>
          <p style={{
            color: 'rgba(255, 255, 255, 0.9)',
            margin: 0,
            fontSize: '14px'
          }}>
            Master {vocabularyList.length.toLocaleString()}+ Words • {phrasesList.length.toLocaleString()}+ Phrases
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
          {vocabularyList.length === 0 && (
            <button
              onClick={loadHardcodedVocabulary}
              disabled={loading}
              style={{
                background: loading ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.3)',
                color: 'white',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backdropFilter: 'blur(10px)'
              }}
            >
              {loading ? (
                <>
                  <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
                  Loading...
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Load Sample Words
                </>
              )}
            </button>
          )}
          
          <button
            onClick={() => router.push('/dashboard')}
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
          Back to Dashboard
        </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '40px 20px'
      }}>
        {/* Main Toggle */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '32px',
          justifyContent: 'center'
        }}>
          <button
            onClick={() => {
              setActiveTab('words');
              setCurrentPage(1);
              setSearchTerm('');
              setSelectedCategory('all');
            }}
            style={{
              background: activeTab === 'words' ? 'white' : 'rgba(255, 255, 255, 0.2)',
              color: activeTab === 'words' ? '#667eea' : 'white',
              border: 'none',
              padding: '16px 32px',
              borderRadius: '16px',
              fontWeight: '600',
              fontSize: '18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.2s',
              boxShadow: activeTab === 'words' ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
            }}
          >
            <BookOpen size={24} />
            Words
          </button>
          
          <button
            onClick={() => {
              setActiveTab('phrases');
              setCurrentPage(1);
              setSearchTerm('');
              setSelectedCategory('all');
              setSelectedPhraseType('all');
            }}
            style={{
              background: activeTab === 'phrases' ? 'white' : 'rgba(255, 255, 255, 0.2)',
              color: activeTab === 'phrases' ? '#667eea' : 'white',
              border: 'none',
              padding: '16px 32px',
              borderRadius: '16px',
              fontWeight: '600',
              fontSize: '18px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.2s',
              boxShadow: activeTab === 'phrases' ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
            }}
          >
            <MessageCircle size={24} />
            Phrases
          </button>
        </div>
        {/* Progress Card */}
        <div style={{
          background: cardBg,
          borderRadius: '20px',
          padding: '32px',
          marginBottom: '32px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          border: darkMode ? `1px solid ${borderColor}` : 'none'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            marginBottom: '24px'
          }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '16px',
              padding: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Brain size={32} color="white" />
            </div>
            
            <div style={{ flex: 1 }}>
              <h2 style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: textColor,
                margin: '0 0 8px 0'
              }}>
                AI-Powered Vocabulary Builder
              </h2>
              <p style={{
                color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b',
                margin: 0,
                fontSize: '16px'
              }}>
                Master {currentTotal.toLocaleString()}+ {activeTab === 'words' ? 'Essential English Words' : 'Common Phrases'} • Personalized for {userLevel} Level
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '12px'
            }}>
              <span style={{
                color: textColor,
                fontWeight: '600',
                fontSize: '16px'
              }}>
                Learning Progress
              </span>
              <span style={{
                color: '#667eea',
                fontWeight: 'bold',
                fontSize: '18px'
              }}>
                {currentLearned} / {currentTotal.toLocaleString()} {activeTab === 'words' ? 'words' : 'phrases'}
              </span>
            </div>
            <div style={{
              width: '100%',
              height: '16px',
              background: '#E2E8F0',
              borderRadius: '8px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${currentProgress}%`,
                height: '100%',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                borderRadius: '8px',
                transition: 'width 0.3s ease'
              }} />
            </div>
          </div>
        </div>

        {/* Filters */}
        {activeTab === 'words' ? (
          /* Word Category Filters */
          <div style={{
            display: 'flex',
            gap: '12px',
            marginBottom: '24px',
            flexWrap: 'wrap'
          }}>
            {categories.map(cat => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              
              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setCurrentPage(1);
                  }}
                  style={{
                    background: isActive ? 'white' : 'rgba(255, 255, 255, 0.2)',
                    color: isActive ? cat.color : 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '12px',
                    fontWeight: '600',
                    fontSize: '15px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.2s',
                    boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
                  }}
                >
                  <Icon size={18} />
                  {cat.name}
                </button>
              );
            })}
          </div>
        ) : (
          /* Phrase Filters */
          <>
            {/* Phrase Type Filters */}
            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '16px',
              flexWrap: 'wrap'
            }}>
              {phraseTypes.map(type => {
                const Icon = type.icon;
                const isActive = selectedPhraseType === type.id;
                
                return (
                  <button
                    key={type.id}
                    onClick={() => {
                      setSelectedPhraseType(type.id);
                      setCurrentPage(1);
                    }}
                    style={{
                      background: isActive ? 'white' : 'rgba(255, 255, 255, 0.2)',
                      color: isActive ? type.color : 'white',
                      border: 'none',
                      padding: '12px 24px',
                      borderRadius: '12px',
                      fontWeight: '600',
                      fontSize: '15px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.2s',
                      boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
                    }}
                  >
                    <Icon size={18} />
                    {type.name}
                  </button>
                );
              })}
            </div>
            
            {/* Level Filters */}
            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '24px',
              flexWrap: 'wrap'
            }}>
              {levelFilters.map(level => {
                const isActive = selectedCategory === level.id;
                
                return (
                  <button
                    key={level.id}
                    onClick={() => {
                      setSelectedCategory(level.id);
                      setCurrentPage(1);
                    }}
                    style={{
                      background: isActive ? 'white' : 'rgba(255, 255, 255, 0.2)',
                      color: isActive ? level.color : 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '10px',
                      fontWeight: '600',
                      fontSize: '14px',
                      cursor: 'pointer',
                      backdropFilter: 'blur(10px)',
                      transition: 'all 0.2s',
                      boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
                    }}
                  >
                    {level.name}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Search Bar */}
        <div style={{
          background: cardBg,
          borderRadius: '16px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          border: darkMode ? `1px solid ${borderColor}` : 'none'
        }}>
          <Search size={24} color={darkMode ? 'rgba(255,255,255,0.7)' : '#64748b'} />
          <input
            type="text"
            placeholder={`Search ${activeTab === 'words' ? 'vocabulary' : 'phrases'}...`}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '16px',
              color: textColor,
              background: 'transparent'
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px'
              }}
            >
              <X size={20} color={darkMode ? 'rgba(255,255,255,0.7)' : '#64748b'} />
            </button>
          )}
        </div>

        {/* Results Info */}
        <div style={{
          color: 'white',
          marginBottom: '20px',
          fontSize: '16px',
          fontWeight: '500'
        }}>
          Showing {currentItems.length.toLocaleString()} {activeTab === 'words' ? 'words' : 'phrases'}
          {selectedCategory !== 'all' && activeTab === 'words' && ` in ${categories.find(c => c.id === selectedCategory)?.name}`}
          {selectedCategory !== 'all' && activeTab === 'phrases' && ` at ${selectedCategory} level`}
          {selectedPhraseType !== 'all' && activeTab === 'phrases' && ` (${phraseTypes.find(t => t.id === selectedPhraseType)?.name})`}
        </div>

        {/* No Words Message */}
        {vocabularyList.length === 0 && (
          <div style={{
            background: cardBg,
            borderRadius: '20px',
            padding: '60px 40px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            border: darkMode ? `1px solid ${borderColor}` : 'none'
          }}>
            <BookOpen size={64} color="#667eea" style={{ margin: '0 auto 20px' }} />
            <h3 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: textColor,
              marginBottom: '12px'
            }}>
              No Vocabulary Words Found
            </h3>
            <p style={{
              color: darkMode ? 'rgba(255,255,255,0.7)' : '#64748b',
              fontSize: '16px',
              marginBottom: '24px'
            }}>
              Please check your database connection or try refreshing.
            </p>
            <button
              onClick={loadVocabularyWordFromDatabase}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                padding: '14px 28px',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '16px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <RefreshCw size={20} />
              Refresh
            </button>
          </div>
        )}

        {/* Items List */}
        {currentTotal > 0 && (
          <div style={{
            display: 'grid',
            gap: '16px',
            marginBottom: '32px'
          }}>
            {currentWords.map((item, index) => (
              <div
                key={index}
                onClick={() => setSelectedWord(item)}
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
                {/* Level/Type Badge */}
                <div style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: activeTab === 'words' 
                    ? getCategoryColor(item.category)
                    : getLevelColor(item.level),
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '600',
                  textTransform: 'uppercase'
                }}>
                  {activeTab === 'words' ? item.level : item.level}
                </div>

                {/* Type Badge for Phrases */}
                {activeTab === 'phrases' && (
                  <div style={{
                    position: 'absolute',
                    top: '16px',
                    right: '80px',
                    background: getPhraseTypeColor(item.type),
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'capitalize'
                  }}>
                    {item.type.replace('_', ' ')}
                  </div>
                )}

                {/* Learned Badge */}
                {((activeTab === 'words' && learnedWords.includes(item.word)) ||
                  (activeTab === 'phrases' && learnedPhrases.includes(item.phrase))) && (
                  <div style={{
                    position: 'absolute',
                    top: '16px',
                    left: '16px',
                    background: '#10B981',
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Check size={14} />
                    Learned
                  </div>
                )}

                <div style={{ marginRight: activeTab === 'phrases' ? '160px' : '100px' }}>
                  <h3 style={{
                    fontSize: '24px',
                    fontWeight: 'bold',
                    color: textColor,
                    marginBottom: '8px',
                    marginTop: ((activeTab === 'words' && learnedWords.includes(item.word)) ||
                               (activeTab === 'phrases' && learnedPhrases.includes(item.phrase))) ? '32px' : '0'
                  }}>
                    {activeTab === 'words' ? item.word : item.phrase}
                  </h3>
                  
                  <p style={{
                    color: darkMode ? 'rgba(255,255,255,0.8)' : '#475569',
                    fontSize: '16px',
                    lineHeight: '1.6',
                    margin: '0 0 12px 0'
                  }}>
                    {activeTab === 'words' ? item.definition : item.meaning}
                  </p>

                  <p style={{
                    color: darkMode ? 'rgba(255,255,255,0.6)' : '#64748b',
                    fontSize: '14px',
                    fontStyle: 'italic',
                    margin: 0
                  }}>
                    "{item.example}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '32px'
          }}>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              style={{
                background: currentPage === 1 ? 'rgba(255,255,255,0.3)' : 'white',
                color: currentPage === 1 ? 'rgba(255,255,255,0.7)' : '#667eea',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '10px',
                fontWeight: '600',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              Previous
            </button>
            
            <div style={{
              background: 'white',
              color: '#667eea',
              padding: '12px 20px',
              borderRadius: '10px',
              fontWeight: '600'
            }}>
              Page {currentPage.toLocaleString()} of {totalPages.toLocaleString()}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              style={{
                background: currentPage === totalPages ? 'rgba(255,255,255,0.3)' : 'white',
                color: currentPage === totalPages ? 'rgba(255,255,255,0.7)' : '#667eea',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '10px',
                fontWeight: '600',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Item Detail Modal */}
      {selectedWord && (
        <div
          onClick={() => setSelectedWord(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: cardBg,
              borderRadius: '24px',
              padding: '40px',
              maxWidth: '600px',
              width: '100%',
              maxHeight: '80vh',
              overflow: 'auto',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
              border: darkMode ? `1px solid ${borderColor}` : 'none'
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginBottom: '24px'
            }}>
              <h2 style={{
                fontSize: '32px',
                fontWeight: 'bold',
                color: textColor,
                margin: 0
              }}>
                {activeTab === 'words' ? selectedWord.word : selectedWord.phrase}
              </h2>
              
              <button
                onClick={() => setSelectedWord(null)}
                style={{
                  background: darkMode ? '#4a5568' : '#F1F5F9',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <X size={24} color={darkMode ? 'rgba(255,255,255,0.7)' : '#64748b'} />
              </button>
            </div>

            <div style={{
              display: 'flex',
              gap: '12px',
              marginBottom: '24px',
              flexWrap: 'wrap'
            }}>
              <span style={{
                background: activeTab === 'words' 
                  ? getCategoryColor(selectedWord.category)
                  : getLevelColor(selectedWord.level),
                color: 'white',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                {selectedWord.level}
              </span>
              
              {activeTab === 'phrases' && (
                <span style={{
                  background: getPhraseTypeColor(selectedWord.type),
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '600',
                  textTransform: 'capitalize'
                }}>
                  {selectedWord.type.replace('_', ' ')}
                </span>
              )}
              
              {((activeTab === 'words' && learnedWords.includes(selectedWord.word)) ||
                (activeTab === 'phrases' && learnedPhrases.includes(selectedWord.phrase))) && (
                <span style={{
                  background: '#10B981',
                  color: 'white',
                  padding: '8px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <Check size={16} />
                  Learned
                </span>
              )}
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: textColor,
                marginBottom: '12px'
              }}>
                {activeTab === 'words' ? 'Definition' : 'Meaning'}
              </h3>
              <p style={{
                color: darkMode ? 'rgba(255,255,255,0.8)' : '#475569',
                fontSize: '16px',
                lineHeight: '1.6',
                margin: 0
              }}>
                {activeTab === 'words' ? selectedWord.definition : selectedWord.meaning}
              </p>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <h3 style={{
                fontSize: '18px',
                fontWeight: '600',
                color: textColor,
                marginBottom: '12px'
              }}>
                Example
              </h3>
              <p style={{
                color: darkMode ? 'rgba(255,255,255,0.6)' : '#64748b',
                fontSize: '16px',
                margin: 0,
                fontStyle: 'italic'
              }}>
                "{selectedWord.example}"
              </p>
            </div>

            {activeTab === 'words' && selectedWord.synonyms && selectedWord.synonyms.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: textColor,
                  marginBottom: '12px'
                }}>
                  Synonyms
                </h3>
                <div style={{
                  display: 'flex',
                  gap: '8px',
                  flexWrap: 'wrap'
                }}>
                  {selectedWord.synonyms.map((syn, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: darkMode ? '#4a5568' : '#F1F5F9',
                        color: darkMode ? 'rgba(255,255,255,0.8)' : '#475569',
                        padding: '8px 16px',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                    >
                      {syn}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={() => {
                if (activeTab === 'words') {
                  learnedWords.includes(selectedWord.word)
                    ? removeFromLearned(selectedWord.word)
                    : markAsLearned(selectedWord.word);
                } else {
                  learnedPhrases.includes(selectedWord.phrase)
                    ? removePhraseFromLearned(selectedWord.phrase)
                    : markPhraseAsLearned(selectedWord.phrase);
                }
              }}
              style={{
                width: '100%',
                padding: '16px',
                background: ((activeTab === 'words' && learnedWords.includes(selectedWord.word)) ||
                           (activeTab === 'phrases' && learnedPhrases.includes(selectedWord.phrase)))
                  ? '#F87171'
                  : 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '600',
                fontSize: '16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              {((activeTab === 'words' && learnedWords.includes(selectedWord.word)) ||
                (activeTab === 'phrases' && learnedPhrases.includes(selectedWord.phrase))) ? (
                <>
                  <X size={24} />
                  Remove from Learned
                </>
              ) : (
                <>
                  <Check size={24} />
                  Mark as Learned
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
