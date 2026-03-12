// INTEGRATION GUIDE: How to fix your existing video test component
// Replace your existing functions with these fixed versions

import { submitVideoTestFixed, handleAnswerSelectFixed, debugVideoTestAnswers } from '../utils/videoTestFix';

// ========================================
// STEP 1: Replace your answer selection handler
// ========================================

// ❌ OLD (probably what you have):
const handleAnswerSelectOld = (questionId, answerIndex) => {
  setAnswers(prev => ({ ...prev, [questionId]: answerIndex }));
};

// ✅ NEW (use this instead):
const handleAnswerSelectNew = (questionId, answerIndex) => {
  const question = questions.find(q => q.id === questionId);
  handleAnswerSelectFixed(questionId, answerIndex, setAnswers, question);
};

// ========================================
// STEP 2: Replace your test submission function
// ========================================

// ❌ OLD (probably causing the issue):
const submitTestOld = async () => {
  const response = await fetch('/api/questions/video-listening/submit/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('access_token')}`
    },
    body: JSON.stringify({
      test_attempt_id: testAttemptId,
      answers: answers // This is wrong - sends indices instead of text
    })
  });
};

// ✅ NEW (use this instead):
const submitTestNew = async () => {
  try {
    // Debug before submission
    debugVideoTestAnswers(answers, questions);
    
    // Submit with proper formatting
    const result = await submitVideoTestFixed(testAttemptId, answers, questions);
    
    // Handle success
    setTestResults(result);
    setShowResults(true);
    
  } catch (error) {
    console.error('Submission failed:', error);
    alert('Failed to submit test. Please try again.');
  }
};

// ========================================
// STEP 3: Add debugging to your component
// ========================================

// Add this useEffect to debug your current state
useEffect(() => {
  if (Object.keys(answers).length > 0) {
    console.log('🔍 Current answers state:', answers);
    debugVideoTestAnswers(answers, questions);
  }
}, [answers]);

// ========================================
// STEP 4: Example of complete fixed component structure
// ========================================

const VideoTestComponentFixed = () => {
  const [answers, setAnswers] = useState({});
  const [questions, setQuestions] = useState([]);
  const [testAttemptId, setTestAttemptId] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [testResults, setTestResults] = useState(null);

  // Fixed answer selection
  const handleAnswerSelect = (questionId, answerIndex) => {
    const question = questions.find(q => q.id === questionId);
    handleAnswerSelectFixed(questionId, answerIndex, setAnswers, question);
  };

  // Fixed test submission
  const submitTest = async () => {
    try {
      debugVideoTestAnswers(answers, questions);
      const result = await submitVideoTestFixed(testAttemptId, answers, questions);
      setTestResults(result);
      setShowResults(true);
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Failed to submit test. Please try again.');
    }
  };

  // Debug current state
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      debugVideoTestAnswers(answers, questions);
    }
  }, [answers]);

  // Your existing JSX with fixed handlers
  return (
    <div>
      {/* Your existing video and question display */}
      
      {/* Fixed option selection */}
      {currentQuestion.options?.map((option, index) => (
        <div
          key={index}
          onClick={() => handleAnswerSelect(currentQuestion.id, index)}
          className={answers[currentQuestion.id] === index ? 'selected' : ''}
        >
          {option}
        </div>
      ))}
      
      {/* Fixed submit button */}
      <button onClick={submitTest}>
        Submit Test
      </button>
    </div>
  );
};

export default VideoTestComponentFixed;