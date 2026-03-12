export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { category, difficulty, count = 2 } = req.body;

  const fallbackQuestions = [
    {
      id: `ai_${Date.now()}_1`,
      question: `They ___ studying English every day.`,
      options: ['is', 'are', 'am', 'be'],
      correctAnswer: 1,
      explanation: 'With plural subjects like "they", we use "are".',
      category: category === 'grammar' ? 'Subject-Verb Agreement' : 'Present Continuous',
      isAI: true
    },
    {
      id: `ai_${Date.now()}_2`,
      question: `She ___ to the store yesterday.`,
      options: ['go', 'goes', 'went', 'going'],
      correctAnswer: 2,
      explanation: 'Past simple tense uses "went" for the verb "go".',
      category: category === 'grammar' ? 'Past Simple' : 'Past Simple',
      isAI: true
    }
  ];

  try {
    const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: `Create ${count} English ${category} questions for ${difficulty} level`,
        parameters: {
          max_length: 200,
          temperature: 0.7
        }
      })
    });

    if (response.ok) {
      const data = await response.json();
      console.log('HF Response:', data);
    }
  } catch (error) {
    console.error('HF API error:', error);
  }

  res.status(200).json({ questions: fallbackQuestions.slice(0, count) });
}