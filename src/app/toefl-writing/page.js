'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  PenTool, Clock, BookOpen, Headphones, Send, Save, 
  AlertCircle, CheckCircle, Volume2, TrendingUp
} from 'lucide-react';

export default function TOEFLWriting() {
  const router = useRouter();
  const [currentTask, setCurrentTask] = useState(0);
  const [phase, setPhase] = useState('instructions'); // instructions, reading, listening, writing, complete
  const [timeLeft, setTimeLeft] = useState(0);
  const [essay, setEssay] = useState('');
  const [essays, setEssays] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [testStartTime] = useState(Date.now());
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [taskResults, setTaskResults] = useState({});
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const autoSaveRef = useRef(null);
  const [audioLoaded, setAudioLoaded] = useState(false);

  const OPENAI_API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';

  const tasks = [
    {
      id: 1,
      type: 'integrated',
      title: 'Task 1: Integrated Writing',
      readingPassage: `The Decline of Honeybee Populations

In recent years, scientists have observed a dramatic decline in honeybee populations worldwide, a phenomenon known as Colony Collapse Disorder (CCD). Several factors have been proposed to explain this troubling trend.

First, the widespread use of pesticides, particularly neonicotinoids, has been identified as a major contributor. These chemicals, commonly used in agriculture, are toxic to bees and can impair their navigation abilities, making it difficult for them to return to their hives.

Second, the Varroa destructor mite poses a significant threat to bee colonies. These parasitic mites attach to bees and weaken them by feeding on their bodily fluids. The mites also transmit various viruses that can devastate entire colonies.

Third, habitat loss due to urbanization and intensive farming practices has reduced the availability of diverse flowering plants that bees depend on for nutrition. This lack of biodiversity in bee diets weakens their immune systems and makes them more susceptible to diseases.`,
      listeningScript: `Now listen to part of a lecture on the same topic.\n\nProfessor: While the reading passage presents some commonly cited reasons for honeybee decline, recent research suggests the situation is more complex than these explanations indicate.\n\nRegarding pesticides, it's true that neonicotinoids can affect bees, but studies have shown that when these pesticides are used according to proper guidelines, their impact on bee populations is minimal. In fact, many regions that have banned neonicotinoids haven't seen significant recovery in bee populations, suggesting that pesticides aren't the primary culprit.\n\nAs for Varroa mites, while they are indeed problematic, beekeepers have developed effective management strategies to control mite populations. Regular monitoring and treatment protocols have successfully kept mite infestations under control in many apiaries. So mites alone can't explain the widespread colony collapse we're seeing.\n\nFinally, concerning habitat loss, research indicates that bees are actually quite adaptable. Urban environments often provide diverse flowering plants throughout the year, and studies have found that urban bee colonies can be healthier than rural ones. The real issue isn't the loss of habitat per se, but rather the loss of experienced beekeepers. As older beekeepers retire and fewer young people enter the profession, there's a knowledge gap in proper hive management, which is likely a more significant factor in colony decline.`,
      question: 'Summarize the points made in the lecture, being sure to explain how they cast doubt on the specific points made in the reading passage.',
      readingTime: 60, // 3 minutes
      writingTime: 1200, // 20 minutes
      wordTarget: 150,
      voice: 'onyx'
    },
    {
      id: 2,
      type: 'independent',
      title: 'Task 2: Independent Writing',
      question: `Do you agree or disagree with the following statement?

"In today's world, it is more important to work quickly and risk making mistakes than to work slowly and make sure that everything is correct."

Use specific reasons and examples to support your answer.`,
      writingTime: 1800, // 30 minutes
      wordTarget: 300
    }
  ];

  useEffect(() => {
    if (phase === 'reading' || phase === 'writing' || phase === 'listening') {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // Auto-save functionality
  useEffect(() => {
    if (phase === 'writing' && essay.length > 0) {
      if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
      
      autoSaveRef.current = setTimeout(() => {
        const savedEssays = { ...essays, [tasks[currentTask].id]: essay };
        localStorage.setItem('toefl_writing_draft', JSON.stringify(savedEssays));
        setAutoSaveStatus('Saved');
        setTimeout(() => setAutoSaveStatus(''), 2000);
      }, 2000);
    }

    return () => {
      if (autoSaveRef.current) clearTimeout(autoSaveRef.current);
    };
  }, [essay, phase]);

  const handleTimerEnd = () => {
    if (phase === 'reading') {
      startListeningPhase();
    } else if (phase === 'listening') {
      startWriting();
    } else if (phase === 'writing') {
      saveAndContinue();
    }
  };

  const startTask = () => {
    const task = tasks[currentTask];
    
    // Load draft if exists
    const savedDrafts = JSON.parse(localStorage.getItem('toefl_writing_draft') || '{}');
    if (savedDrafts[task.id]) {
      setEssay(savedDrafts[task.id]);
    } else {
      setEssay('');
    }
    
    if (task.type === 'integrated') {
      setPhase('reading');
      setTimeLeft(task.readingTime);
    } else {
      setPhase('writing');
      setTimeLeft(task.writingTime);
    }
  };

  const startListeningPhase = () => {
    setPhase('listening');
    const task = tasks[currentTask];
    generateAudio(task.listeningScript, task.voice);
  };

  const generateAudio = async (text, voice) => {
    if (!OPENAI_API_KEY) {
      alert('⚠️ OpenAI API key not found. Please add it to .env.local file.');
      startWriting();
      return;
    }

    try {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text,
          voice: voice,
          speed: 0.95
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate audio');
      }

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        setAudioLoaded(true);
        
        audioRef.current.onloadedmetadata = () => {
          const duration = Math.ceil(audioRef.current.duration);
          setTimeLeft(duration);
          audioRef.current.play();
        };

        audioRef.current.onended = () => {
          setTimeout(() => startWriting(), 1000);
        };
      }
    } catch (error) {
      console.error('Error generating audio:', error);
      alert('Failed to generate audio. Starting writing phase...');
      startWriting();
    }
  };

  const startWriting = () => {
    setPhase('writing');
    setTimeLeft(tasks[currentTask].writingTime);
  };

  const saveAndContinue = async () => {
    // Save essay
    const updatedEssays = { ...essays, [tasks[currentTask].id]: essay };
    setEssays(updatedEssays);

    // Evaluate
    await evaluateEssay();

    // Move to next task or finish
    if (currentTask < tasks.length - 1) {
      setCurrentTask(prev => prev + 1);
      setPhase('instructions');
      setEssay('');
    } else {
      submitTest();
    }
  };

  const evaluateEssay = async () => {
    setIsEvaluating(true);
    const task = tasks[currentTask];

    try {
      let evaluationPrompt = '';
      
      if (task.type === 'integrated') {
        evaluationPrompt = `You are an expert TOEFL Writing examiner. Evaluate this TOEFL Integrated Writing response on a scale of 0-5.

Reading Passage:
${task.readingPassage}

Listening Script:
${task.listeningScript}

Student's Response:
${essay}

Task: ${task.question}

Evaluate based on these criteria:
1. Content: How well does the response convey the relationship between the reading and lecture?
2. Organization: Is the response well-organized and coherent?
3. Language Use: Grammar, vocabulary, and sentence structure quality
4. Development: Are ideas fully developed with appropriate details?

Provide a score (0-5) and detailed feedback. Format as:
SCORE: [score]/5

CONTENT:
[feedback]

ORGANIZATION:
[feedback]

LANGUAGE USE:
[feedback]

DEVELOPMENT:
[feedback]

OVERALL FEEDBACK:
[summary and suggestions]`;
      } else {
        evaluationPrompt = `You are an expert TOEFL Writing examiner. Evaluate this TOEFL Independent Writing essay on a scale of 0-5.

Question: ${task.question}

Student's Essay:
${essay}

IMPORTANT: If the essay is completely irrelevant to the question or off-topic, give 0/5 score.

Evaluate based on these criteria:
1. Development: How well developed is the argument with reasons and examples?
2. Organization: Is the essay well-organized with clear progression of ideas?
3. Language Use: Grammar, vocabulary range, and sentence variety
4. Task Response: Does it directly address the question?

Provide a score (0-5) and detailed feedback. Format as:
SCORE: [score]/5
RELEVANT: [YES/NO]

DEVELOPMENT:
[feedback]

ORGANIZATION:
[feedback]

LANGUAGE USE:
[feedback]

TASK RESPONSE:
[feedback]

OVERALL FEEDBACK:
[summary and suggestions]`;
      }

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { 
              role: 'system', 
              content: 'You are an expert TOEFL Writing examiner. Provide detailed, constructive feedback using the official TOEFL rubric.' 
            },
            { role: 'user', content: evaluationPrompt }
          ],
          temperature: 0.3,
          max_tokens: 1000
        }),
      });

      const data = await response.json();
      const evaluation = data.choices[0].message.content;

      // Calculate writing statistics
      const words = essay.trim().split(/\s+/).filter(w => w.length > 0);
      const wordCount = words.length;
      const sentences = essay.split(/[.!?]+/).filter(s => s.trim().length > 0);
      const avgWordsPerSentence = Math.round(wordCount / sentences.length);
      const uniqueWords = new Set(words.map(w => w.toLowerCase()));
      const lexicalDiversity = Math.round((uniqueWords.size / wordCount) * 100);

      setTaskResults(prev => ({
        ...prev,
        [task.id]: {
          essay,
          evaluation,
          wordCount,
          avgWordsPerSentence,
          lexicalDiversity,
          taskType: task.type
        }
      }));

      setIsEvaluating(false);
    } catch (error) {
      console.error('Error evaluating essay:', error);
      setIsEvaluating(false);
      alert('Failed to evaluate essay. Please try again.');
    }
  };

  const submitTest = () => {
    const endTime = Date.now();
    const duration = Math.round((endTime - testStartTime) / 60000);

    // Calculate overall score
    const scores = Object.values(taskResults).map(result => {
      const match = result.evaluation.match(/SCORE: ([\d.]+)\/5/);
      return match ? parseFloat(match[1]) : 0;
    });
    
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const toeflScore = Math.round(avgScore * 6); // Convert to 0-30 scale

    const testResult = {
      id: `sim-${Date.now()}`,
      examType: 'toefl',
      testName: 'TOEFL Writing Section',
      score: toeflScore,
      maxScore: 30,
      duration: duration,
      date: new Date().toISOString(),
      category: 'writing',
      tasks: tasks.length,
      taskResults: taskResults
    };

    const history = JSON.parse(localStorage.getItem('simulation_history') || '[]');
    history.push(testResult);
    localStorage.setItem('simulation_history', JSON.stringify(history));

    // Clear drafts
    localStorage.removeItem('toefl_writing_draft');

    setShowResults(true);
  };

  const getWordCount = () => {
    return essay.trim().split(/\s+/).filter(w => w.length > 0).length;
  };

  const task = tasks[currentTask];
  const wordCount = getWordCount();

  if (showResults) {
    const scores = Object.values(taskResults).map(result => {
      const match = result.evaluation.match(/SCORE: ([\d.]+)\/5/);
      return match ? parseFloat(match[1]) : 0;
    });
    
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const toeflScore = Math.round(avgScore * 6);

    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        padding: '40px 20px'
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>✍️</div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1E293B', marginBottom: '10px' }}>
              Test Complete!
            </h1>
            <p style={{ fontSize: '18px', color: '#64748B', marginBottom: '30px' }}>
              Excellent work! Here are your TOEFL Writing results.
            </p>

            <div style={{
              background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
              borderRadius: '16px',
              padding: '30px',
              marginBottom: '30px'
            }}>
              <div style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', marginBottom: '10px' }}>
                TOEFL Writing Score
              </div>
              <div style={{ fontSize: '64px', fontWeight: 'bold', color: 'white' }}>
                {toeflScore}/30
              </div>
              <div style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)' }}>
                Average Score: {avgScore.toFixed(1)}/5.0
              </div>
            </div>

            {Object.entries(taskResults).map(([taskId, result], idx) => {
              const scoreMatch = result.evaluation.match(/SCORE: ([\d.]+)\/5/);
              const score = scoreMatch ? scoreMatch[1] : 'N/A';
              
              return (
                <div key={taskId} style={{
                  background: '#F8FAFC',
                  borderRadius: '12px',
                  padding: '25px',
                  marginBottom: '20px',
                  textAlign: 'left'
                }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '15px' }}>
                    Task {idx + 1}: {result.taskType === 'integrated' ? 'Integrated Writing' : 'Independent Writing'} - Score: {score}/5
                  </h3>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '15px',
                    marginBottom: '20px'
                  }}>
                    <div style={{
                      background: 'white',
                      padding: '15px',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>
                        {result.wordCount}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '5px' }}>
                        Words
                      </div>
                    </div>
                    <div style={{
                      background: 'white',
                      padding: '15px',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10B981' }}>
                        {result.avgWordsPerSentence}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '5px' }}>
                        Avg Words/Sentence
                      </div>
                    </div>
                    <div style={{
                      background: 'white',
                      padding: '15px',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#F59E0B' }}>
                        {result.lexicalDiversity}%
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '5px' }}>
                        Lexical Diversity
                      </div>
                    </div>
                  </div>

                  <details>
                    <summary style={{ 
                      cursor: 'pointer', 
                      fontWeight: '600', 
                      marginBottom: '15px',
                      color: '#3b82f6'
                    }}>
                      📝 View Your Essay
                    </summary>
                    <div style={{
                      background: 'white',
                      padding: '20px',
                      borderRadius: '8px',
                      marginBottom: '15px',
                      fontSize: '14px',
                      lineHeight: '1.8',
                      whiteSpace: 'pre-wrap',
                      maxHeight: '300px',
                      overflowY: 'auto'
                    }}>
                      {result.essay}
                    </div>
                  </details>

                  <details>
                    <summary style={{ 
                      cursor: 'pointer', 
                      fontWeight: '600',
                      color: '#3b82f6'
                    }}>
                      📊 View Detailed Feedback
                    </summary>
                    <div style={{
                      background: 'white',
                      padding: '20px',
                      borderRadius: '8px',
                      marginTop: '15px',
                      fontSize: '14px',
                      lineHeight: '1.8',
                      whiteSpace: 'pre-wrap'
                    }}>
                      {result.evaluation}
                    </div>
                  </details>
                </div>
              );
            })}

            <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
              <button
                onClick={() => router.push('/simulation')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Back to Tests
              </button>
              <button
                onClick={() => router.push('/dashboard')}
                style={{
                  flex: 1,
                  background: '#64748B',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '20px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1E293B', marginBottom: '5px' }}>
                ✍️ TOEFL Writing Test
              </h1>
              <p style={{ fontSize: '16px', color: '#64748B' }}>
                Task {currentTask + 1} of {tasks.length}
              </p>
            </div>
            {phase !== 'instructions' && (
              <div style={{
                background: timeLeft <= 300 ? '#EF4444' : '#F59E0B',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '12px',
                fontSize: '24px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <Clock size={24} />
                {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div style={{
            width: '100%',
            height: '8px',
            background: '#E2E8F0',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${((currentTask) / tasks.length) * 100}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #F59E0B 0%, #D97706 100%)',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>

        {/* Main Content */}
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          minHeight: '500px'
        }}>
          {phase === 'instructions' && (
            <div>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                marginBottom: '20px'
              }}>
                <PenTool size={40} />
              </div>
              
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1E293B', marginBottom: '20px' }}>
                {task.title}
              </h2>

              <div style={{
                background: '#FEF3C7',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#92400E', marginBottom: '10px' }}>
                  Task Instructions:
                </h3>
                <p style={{ fontSize: '15px', color: '#B45309', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                  {task.question}
                </p>
              </div>

              {task.type === 'integrated' && (
                <div style={{
                  background: '#DBEAFE',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E3A8A', marginBottom: '15px' }}>
                    📚 Integrated Task Process:
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <BookOpen size={20} style={{ color: '#3b82f6' }} />
                      <span style={{ color: '#1E40AF' }}>Read the passage (1 minutes)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Headphones size={20} style={{ color: '#3b82f6' }} />
                      <span style={{ color: '#1E40AF' }}>Listen to the lecture (~1 minutes)</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <PenTool size={20} style={{ color: '#3b82f6' }} />
                      <span style={{ color: '#1E40AF' }}>Write your response (20 minutes)</span>
                    </div>
                  </div>
                </div>
              )}

              <div style={{
                display: 'grid',
                gridTemplateColumns: task.type === 'integrated' ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
                gap: '15px',
                marginBottom: '30px'
              }}>
                {task.type === 'integrated' && (
                  <div style={{ textAlign: 'center', padding: '15px', background: '#F8FAFC', borderRadius: '8px' }}>
                    <BookOpen size={24} style={{ color: '#3b82f6', margin: '0 auto 8px' }} />
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>Reading</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>{Math.floor(task.readingTime / 60)} minutes</div>
                  </div>
                )}
                <div style={{ textAlign: 'center', padding: '15px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <Clock size={24} style={{ color: '#F59E0B', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>Writing Time</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{Math.floor(task.writingTime / 60)} minutes</div>
                </div>
                <div style={{ textAlign: 'center', padding: '15px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <TrendingUp size={24} style={{ color: '#10B981', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>Word Target</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{task.wordTarget}+ words</div>
                </div>
              </div>

              <button
                onClick={startTask}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                  border: 'none',
                  padding: '16px',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '18px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px'
                }}
              >
                <PenTool size={20} />
                Begin Task {currentTask + 1}
              </button>
            </div>
          )}

          {phase === 'reading' && (
            <div>
              <div style={{
                background: '#DBEAFE',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                  <BookOpen size={24} style={{ color: '#3b82f6' }} />
                  <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1E3A8A' }}>
                    Reading Time: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                  </h3>
                </div>
                <p style={{ fontSize: '14px', color: '#1E40AF' }}>
                  Read the following passage carefully. The passage will disappear when the listening begins.
                </p>
              </div>

              <div style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '30px',
                fontSize: '16px',
                lineHeight: '1.8',
                color: '#1E293B',
                whiteSpace: 'pre-wrap',
                maxHeight: '500px',
                overflowY: 'auto',
                border: '2px solid #E2E8F0'
              }}>
                {task.readingPassage}
              </div>
            </div>
          )}

          {phase === 'listening' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '120px',
                height: '120px',
                background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 30px',
                animation: audioLoaded ? 'pulse 2s ease-in-out infinite' : 'none'
              }}>
                <Volume2 size={60} style={{ color: 'white' }} />
              </div>

              <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1E293B', marginBottom: '15px' }}>
                Now Listen to the Lecture
              </h3>
              <p style={{ fontSize: '16px', color: '#64748B', marginBottom: '30px' }}>
                Time remaining: {timeLeft} seconds
              </p>

              <div style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px'
              }}>
                <p style={{ fontSize: '14px', color: '#64748B', lineHeight: '1.6' }}>
                  💡 Take notes while listening. You can refer to your notes when writing your response.
                </p>
              </div>

              <audio
                ref={audioRef}
                controls
                style={{
                  width: '100%',
                  maxWidth: '600px',
                  marginTop: '20px'
                }}
              />
            </div>
          )}

          {phase === 'writing' && (
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                flexWrap: 'wrap',
                gap: '15px'
              }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '5px' }}>
                    Write Your Response
                  </h3>
                  <p style={{ fontSize: '14px', color: '#64748B' }}>
                    {task.question.split('\n')[0]}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  {autoSaveStatus && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      color: '#10B981',
                      fontSize: '14px'
                    }}>
                      <Save size={16} />
                      {autoSaveStatus}
                    </div>
                  )}
                  <div style={{
                    background: wordCount >= task.wordTarget ? '#10B981' : '#F59E0B',
                    color: 'white',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>
                    {wordCount} / {task.wordTarget} words
                  </div>
                </div>
              </div>

              <textarea
                value={essay}
                onChange={(e) => setEssay(e.target.value)}
                placeholder="Type your response here..."
                style={{
                  width: '100%',
                  minHeight: '400px',
                  padding: '20px',
                  fontSize: '16px',
                  lineHeight: '1.8',
                  border: '2px solid #E2E8F0',
                  borderRadius: '12px',
                  resize: 'vertical',
                  fontFamily: 'inherit',
                  marginBottom: '20px'
                }}
              />

              <div style={{
                display: 'flex',
                gap: '15px',
                alignItems: 'center'
              }}>
                <button
                  onClick={saveAndContinue}
                  disabled={wordCount < 50}
                  style={{
                    flex: 1,
                    background: wordCount < 50 
                      ? '#94A3B8' 
                      : 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                    border: 'none',
                    padding: '16px',
                    borderRadius: '12px',
                    color: 'white',
                    fontSize: '16px',
                    fontWeight: '600',
                    cursor: wordCount < 50 ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px'
                  }}
                >
                  <Send size={20} />
                  {currentTask < tasks.length - 1 ? 'Submit & Continue' : 'Submit Test'}
                </button>
              </div>

              {wordCount < 50 && (
                <div style={{
                  background: '#FEF2F2',
                  border: '1px solid #FCA5A5',
                  borderRadius: '8px',
                  padding: '12px',
                  marginTop: '15px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#991B1B'
                }}>
                  <AlertCircle size={20} />
                  <span style={{ fontSize: '14px' }}>
                    You need at least 50 words to submit. Current: {wordCount} words.
                  </span>
                </div>
              )}
            </div>
          )}

          {isEvaluating && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                border: '4px solid #E2E8F0',
                borderTopColor: '#F59E0B',
                borderRadius: '50%',
                margin: '0 auto 20px',
                animation: 'spin 1s linear infinite'
              }} />
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '10px' }}>
                Evaluating Your Essay...
              </h3>
              <p style={{ fontSize: '16px', color: '#64748B' }}>
                Analyzing content, organization, and language use
              </p>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}