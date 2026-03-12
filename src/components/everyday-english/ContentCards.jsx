/**
 * Everyday English Content Cards
 * ==============================
 * Reusable card components for displaying idioms, proverbs,
 * collocations, and daily-use sentences.
 * 
 * Location: src/components/everyday-english/ContentCards.jsx
 */

'use client';

import { useState } from 'react';
import {
  Volume2,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Eye,
  Target,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
} from 'lucide-react';

// ============================================================================
// Shared Components
// ============================================================================

/**
 * Audio Button Component
 * @param {Object} props
 * @param {string} props.audioUrl - URL of the audio file
 * @param {boolean} props.hasAudio - Whether audio is available
 * @param {'sm' | 'md'} props.size - Button size
 */
export const AudioButton = ({ audioUrl, hasAudio, size = 'md' }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const playAudio = () => {
    if (!audioUrl || !hasAudio) return;
    
    setIsPlaying(true);
    const audio = new Audio(audioUrl);
    audio.onended = () => setIsPlaying(false);
    audio.onerror = () => setIsPlaying(false);
    audio.play();
  };

  if (!hasAudio) return null;

  const sizeClasses = size === 'sm' ? 'p-1.5' : 'p-2';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <button
      onClick={playAudio}
      disabled={isPlaying}
      className={`
        ${sizeClasses} rounded-full transition-colors
        ${isPlaying 
          ? 'bg-blue-100 text-blue-600' 
          : 'bg-gray-100 text-gray-600 hover:bg-blue-100 hover:text-blue-600'
        }
      `}
      title="Play audio"
    >
      <Volume2 className={`${iconSize} ${isPlaying ? 'animate-pulse' : ''}`} />
    </button>
  );
};

/**
 * Bookmark Button Component
 * @param {Object} props
 * @param {boolean} props.isBookmarked - Whether item is bookmarked
 * @param {Function} props.onToggle - Toggle callback function
 * @param {'sm' | 'md'} props.size - Button size
 */
export const BookmarkButton = ({ isBookmarked, onToggle, size = 'md' }) => {
  const sizeClasses = size === 'sm' ? 'p-1.5' : 'p-2';
  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`
        ${sizeClasses} rounded-full transition-colors
        ${isBookmarked 
          ? 'bg-amber-100 text-amber-600' 
          : 'bg-gray-100 text-gray-600 hover:bg-amber-100 hover:text-amber-600'
        }
      `}
      title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
    >
      {isBookmarked ? (
        <BookmarkCheck className={iconSize} />
      ) : (
        <Bookmark className={iconSize} />
      )}
    </button>
  );
};

/**
 * Status Badge Component
 * @param {Object} props
 * @param {'not_started' | 'viewed' | 'practiced' | 'mastered'} props.status - Current status
 */
export const StatusBadge = ({ status }) => {
  if (!status || status === 'not_started') return null;

  const config = {
    viewed: {
      icon: Eye,
      text: 'Viewed',
      classes: 'bg-blue-50 text-blue-600',
    },
    practiced: {
      icon: Target,
      text: 'Practiced',
      classes: 'bg-amber-50 text-amber-600',
    },
    mastered: {
      icon: CheckCircle,
      text: 'Mastered',
      classes: 'bg-green-50 text-green-600',
    },
  };

  const statusConfig = config[status];
  if (!statusConfig) return null;

  const { icon: Icon, text, classes } = statusConfig;

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${classes}`}>
      <Icon className="w-3 h-3" />
      {text}
    </span>
  );
};

/**
 * Tag List Component
 * @param {Object} props
 * @param {string[]} props.tags - Array of tags
 * @param {number} props.maxVisible - Maximum visible tags
 */
export const TagList = ({ tags, maxVisible = 3 }) => {
  if (!tags || tags.length === 0) return null;

  const visibleTags = tags.slice(0, maxVisible);
  const remaining = tags.length - maxVisible;

  return (
    <div className="flex flex-wrap gap-1">
      {visibleTags.map((tag, index) => (
        <span
          key={`${tag}-${index}`}
          className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full"
        >
          {tag}
        </span>
      ))}
      {remaining > 0 && (
        <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
          +{remaining}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// Idiom Card
// ============================================================================

/**
 * Idiom Card Component
 * @param {Object} props
 * @param {Object} props.idiom - Idiom data object
 * @param {Function} props.onBookmarkToggle - Bookmark toggle callback
 * @param {Function} props.onClick - Click callback
 * @param {boolean} props.expanded - Initial expanded state
 */
export const IdiomCard = ({
  idiom,
  onBookmarkToggle,
  onClick,
  expanded: initialExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(initialExpanded);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setExpanded(!expanded);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 cursor-pointer" onClick={handleClick}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-lg font-semibold text-gray-800 truncate">
                {idiom.idiom}
              </h3>
              <StatusBadge status={idiom.user_progress?.status} />
            </div>
            <p className="text-gray-600 text-sm line-clamp-2">{idiom.meaning}</p>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <AudioButton audioUrl={idiom.audio_file} hasAudio={idiom.has_audio} />
            {onBookmarkToggle && (
              <BookmarkButton
                isBookmarked={idiom.user_progress?.is_bookmarked || false}
                onToggle={() => onBookmarkToggle(idiom.id)}
              />
            )}
            <button 
              className="p-2 text-gray-400 hover:text-gray-600"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
            >
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-50 pt-4">
          {/* Examples */}
          {idiom.example_sentences && idiom.example_sentences.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Examples</h4>
              <div className="space-y-2">
                {idiom.example_sentences.map((example, idx) => (
                  <p key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-blue-200">
                    "{example}"
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* When to Use */}
          {idiom.when_to_use && (
            <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-green-800">When to use</h4>
                <p className="text-sm text-green-700">{idiom.when_to_use}</p>
              </div>
            </div>
          )}

          {/* When NOT to Use */}
          {idiom.when_not_to_use && (
            <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg">
              <XCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-red-800">When NOT to use</h4>
                <p className="text-sm text-red-700">{idiom.when_not_to_use}</p>
              </div>
            </div>
          )}

          {/* Origin */}
          {idiom.origin && (
            <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <Lightbulb className="w-4 h-4 text-gray-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-gray-800">Origin</h4>
                <p className="text-sm text-gray-700">{idiom.origin}</p>
              </div>
            </div>
          )}

          {/* Similar Idioms */}
          {idiom.similar_idioms && idiom.similar_idioms.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Similar idioms</h4>
              <div className="flex flex-wrap gap-2">
                {idiom.similar_idioms.map((similar, idx) => (
                  <span key={idx} className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {similar}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <TagList tags={idiom.tags} />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Proverb Card
// ============================================================================

/**
 * Proverb Card Component
 * @param {Object} props
 * @param {Object} props.proverb - Proverb data object
 * @param {Function} props.onBookmarkToggle - Bookmark toggle callback
 * @param {Function} props.onClick - Click callback
 * @param {boolean} props.expanded - Initial expanded state
 */
export const ProverbCard = ({
  proverb,
  onBookmarkToggle,
  onClick,
  expanded: initialExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(initialExpanded);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setExpanded(!expanded);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 cursor-pointer" onClick={handleClick}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-lg font-semibold text-gray-800">
                "{proverb.proverb}"
              </h3>
              <StatusBadge status={proverb.user_progress?.status} />
            </div>
            <p className="text-gray-600 text-sm line-clamp-2">{proverb.meaning}</p>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <AudioButton audioUrl={proverb.audio_file} hasAudio={proverb.has_audio} />
            {onBookmarkToggle && (
              <BookmarkButton
                isBookmarked={proverb.user_progress?.is_bookmarked || false}
                onToggle={() => onBookmarkToggle(proverb.id)}
              />
            )}
            <button 
              className="p-2 text-gray-400 hover:text-gray-600"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
            >
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-50 pt-4">
          {/* Examples */}
          {proverb.example_sentences && proverb.example_sentences.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Examples</h4>
              <div className="space-y-2">
                {proverb.example_sentences.map((example, idx) => (
                  <p key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-blue-200">
                    "{example}"
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Where Used */}
          {proverb.where_used && (
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
              <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-blue-800">Where to use</h4>
                <p className="text-sm text-blue-700">{proverb.where_used}</p>
              </div>
            </div>
          )}

          {/* Modern Usage */}
          {proverb.modern_usage_example && (
            <div className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg">
              <AlertCircle className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-purple-800">Modern usage</h4>
                <p className="text-sm text-purple-700">{proverb.modern_usage_example}</p>
              </div>
            </div>
          )}

          {/* Origin */}
          {proverb.origin && (
            <div className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
              <Lightbulb className="w-4 h-4 text-gray-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-gray-800">Origin</h4>
                <p className="text-sm text-gray-700">{proverb.origin}</p>
              </div>
            </div>
          )}

          {/* Similar Proverbs */}
          {proverb.similar_proverbs && proverb.similar_proverbs.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Similar proverbs</h4>
              <div className="flex flex-wrap gap-2">
                {proverb.similar_proverbs.map((similar, idx) => (
                  <span key={idx} className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {similar}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <TagList tags={proverb.tags} />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Collocation Card
// ============================================================================

/**
 * Collocation Card Component
 * @param {Object} props
 * @param {Object} props.collocation - Collocation data object
 * @param {Function} props.onBookmarkToggle - Bookmark toggle callback
 * @param {Function} props.onClick - Click callback
 * @param {boolean} props.expanded - Initial expanded state
 */
export const CollocationCard = ({
  collocation,
  onBookmarkToggle,
  onClick,
  expanded: initialExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(initialExpanded);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setExpanded(!expanded);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 cursor-pointer" onClick={handleClick}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-lg font-semibold text-gray-800">
                {collocation.collocation}
              </h3>
              {collocation.part_of_speech && (
                <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded">
                  {collocation.part_of_speech}
                </span>
              )}
              <StatusBadge status={collocation.user_progress?.status} />
            </div>
            <p className="text-sm text-blue-600 mb-1">Base word: {collocation.base_word}</p>
            <p className="text-gray-600 text-sm line-clamp-2">{collocation.meaning}</p>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <AudioButton audioUrl={collocation.audio_file} hasAudio={collocation.has_audio} />
            {onBookmarkToggle && (
              <BookmarkButton
                isBookmarked={collocation.user_progress?.is_bookmarked || false}
                onToggle={() => onBookmarkToggle(collocation.id)}
              />
            )}
            <button 
              className="p-2 text-gray-400 hover:text-gray-600"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
            >
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-50 pt-4">
          {/* Examples */}
          {collocation.example_sentences && collocation.example_sentences.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Examples</h4>
              <div className="space-y-2">
                {collocation.example_sentences.map((example, idx) => (
                  <p key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-blue-200">
                    "{example}"
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Correct Usage */}
          {collocation.correct_usage && collocation.correct_usage.length > 0 && (
            <div className="p-3 bg-green-50 rounded-lg">
              <h4 className="text-sm font-medium text-green-800 mb-2 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Correct Usage
              </h4>
              <ul className="space-y-1">
                {collocation.correct_usage.map((usage, idx) => (
                  <li key={idx} className="text-sm text-green-700 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    {usage}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Incorrect Usage */}
          {collocation.incorrect_usage && collocation.incorrect_usage.length > 0 && (
            <div className="p-3 bg-red-50 rounded-lg">
              <h4 className="text-sm font-medium text-red-800 mb-2 flex items-center gap-1">
                <XCircle className="w-4 h-4" /> Common Mistakes
              </h4>
              <ul className="space-y-1">
                {collocation.incorrect_usage.map((usage, idx) => (
                  <li key={idx} className="text-sm text-red-700 flex items-center gap-2 line-through">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                    {usage}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Related Collocations */}
          {collocation.related_collocations && collocation.related_collocations.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Related collocations</h4>
              <div className="flex flex-wrap gap-2">
                {collocation.related_collocations.map((related, idx) => (
                  <span key={idx} className="text-sm text-blue-600 bg-blue-50 px-2 py-1 rounded">
                    {related}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Common Contexts */}
          {collocation.common_contexts && collocation.common_contexts.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Common contexts</h4>
              <div className="flex flex-wrap gap-2">
                {collocation.common_contexts.map((context, idx) => (
                  <span key={idx} className="text-sm text-purple-600 bg-purple-50 px-2 py-1 rounded">
                    {context}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          <TagList tags={collocation.tags} />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Daily-Use Sentence Card
// ============================================================================

/**
 * Get formality color classes
 * @param {string} formality - Formality level
 * @returns {string} CSS classes
 */
const getFormalityColor = (formality) => {
  switch (formality) {
    case 'very_informal':
      return 'bg-orange-100 text-orange-700';
    case 'informal':
      return 'bg-yellow-100 text-yellow-700';
    case 'neutral':
      return 'bg-gray-100 text-gray-700';
    case 'formal':
      return 'bg-blue-100 text-blue-700';
    case 'very_formal':
      return 'bg-purple-100 text-purple-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

/**
 * Daily Use Sentence Card Component
 * @param {Object} props
 * @param {Object} props.sentence - Sentence data object
 * @param {Function} props.onBookmarkToggle - Bookmark toggle callback
 * @param {Function} props.onClick - Click callback
 * @param {boolean} props.expanded - Initial expanded state
 */
export const DailyUseSentenceCard = ({
  sentence,
  onBookmarkToggle,
  onClick,
  expanded: initialExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(initialExpanded);

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      setExpanded(!expanded);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="p-4 cursor-pointer" onClick={handleClick}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-600 rounded">
                {sentence.situation_display}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded ${getFormalityColor(sentence.formality)}`}>
                {sentence.formality_display}
              </span>
              <StatusBadge status={sentence.user_progress?.status} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              "{sentence.sentence}"
            </h3>
            <p className="text-gray-600 text-sm">{sentence.context}</p>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            <AudioButton audioUrl={sentence.audio_file} hasAudio={sentence.has_audio} />
            {onBookmarkToggle && (
              <BookmarkButton
                isBookmarked={sentence.user_progress?.is_bookmarked || false}
                onToggle={() => onBookmarkToggle(sentence.id)}
              />
            )}
            <button 
              className="p-2 text-gray-400 hover:text-gray-600"
              onClick={(e) => {
                e.stopPropagation();
                setExpanded(!expanded);
              }}
            >
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      {expanded && (
        <div className="px-4 pb-4 space-y-4 border-t border-gray-50 pt-4">
          {/* Meaning */}
          {sentence.meaning && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-1">Meaning</h4>
              <p className="text-sm text-gray-600">{sentence.meaning}</p>
            </div>
          )}

          {/* Alternatives */}
          {sentence.alternatives && sentence.alternatives.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Alternative expressions</h4>
              <div className="space-y-1">
                {sentence.alternatives.map((alt, idx) => (
                  <p key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-blue-200">
                    "{alt}"
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Typical Responses */}
          {sentence.typical_responses && sentence.typical_responses.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">Typical responses</h4>
              <div className="space-y-1">
                {sentence.typical_responses.map((response, idx) => (
                  <p key={idx} className="text-sm text-gray-600 pl-3 border-l-2 border-green-200">
                    "{response}"
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Common Mistakes */}
          {sentence.common_mistakes && (
            <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
              <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-amber-800">Common mistake</h4>
                <p className="text-sm text-amber-700">{sentence.common_mistakes}</p>
              </div>
            </div>
          )}

          {/* Pronunciation Notes */}
          {sentence.pronunciation_notes && (
            <div className="flex items-start gap-2 p-3 bg-purple-50 rounded-lg">
              <Volume2 className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-purple-800">Pronunciation tip</h4>
                <p className="text-sm text-purple-700">{sentence.pronunciation_notes}</p>
              </div>
            </div>
          )}

          {/* Cultural Notes */}
          {sentence.cultural_notes && (
            <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
              <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-blue-800">Cultural note</h4>
                <p className="text-sm text-blue-700">{sentence.cultural_notes}</p>
              </div>
            </div>
          )}

          {/* Tags */}
          <TagList tags={sentence.tags} />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// Default Export - All Components
// ============================================================================

const ContentCards = {
  AudioButton,
  BookmarkButton,
  StatusBadge,
  TagList,
  IdiomCard,
  ProverbCard,
  CollocationCard,
  DailyUseSentenceCard,
};

export default ContentCards;