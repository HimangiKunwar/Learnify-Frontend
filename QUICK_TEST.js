// Quick test to verify video test answer fix
// Run this in browser console to test the fix

const testAnswerConversion = () => {
  console.log('🧪 Testing video test answer conversion...');
  
  // Mock data similar to your test results
  const mockAnswers = {
    1: 0,  // User selected first option
    2: 1,  // User selected second option  
    3: 2   // User selected third option
  };
  
  const mockQuestions = [
    {
      id: 1,
      question: "Who is the speaker of the video?",
      options: ["Dan Gilbert", "Malcolm Gladwell", "K. Anders Ericsson", "Josh Kaufman"]
    },
    {
      id: 2, 
      question: "What significant life event does the speaker discuss?",
      options: ["Getting married", "Becoming a parent", "Starting a business", "Moving abroad"]
    },
    {
      id: 3,
      question: "According to the speaker's research, how long does it take to learn a new skill?",
      options: ["10 hours", "100 hours", "20 hours", "1000 hours"]
    }
  ];
  
  // Test the conversion logic
  const formattedAnswers = {};
  
  Object.keys(mockAnswers).forEach(questionId => {
    const userAnswer = mockAnswers[questionId];
    const questionIdStr = questionId.toString();
    
    if (userAnswer !== undefined && userAnswer !== null && userAnswer !== '') {
      const question = mockQuestions.find(q => q.id == questionId);
      
      if (question && question.options && typeof userAnswer === 'number' && question.options[userAnswer]) {
        formattedAnswers[questionIdStr] = question.options[userAnswer];
        console.log(`✅ Q${questionId}: ${userAnswer} -> "${question.options[userAnswer]}"`);
      } else {
        formattedAnswers[questionIdStr] = userAnswer.toString();
        console.log(`⚠️ Q${questionId}: Using raw -> "${userAnswer}"`);
      }
    } else {
      formattedAnswers[questionIdStr] = "";
      console.log(`❌ Q${questionId}: Not answered`);
    }
  });
  
  console.log('📊 RESULTS:');
  console.log('Original answers (WRONG):', mockAnswers);
  console.log('Formatted answers (CORRECT):', formattedAnswers);
  
  // Expected result should be:
  // {
  //   "1": "Dan Gilbert",
  //   "2": "Becoming a parent", 
  //   "3": "20 hours"
  // }
  
  const expected = {
    "1": "Dan Gilbert",
    "2": "Becoming a parent",
    "3": "20 hours"
  };
  
  const isCorrect = JSON.stringify(formattedAnswers) === JSON.stringify(expected);
  console.log(isCorrect ? '✅ TEST PASSED' : '❌ TEST FAILED');
  
  return { formattedAnswers, expected, isCorrect };
};

// Run the test
testAnswerConversion();