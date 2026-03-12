'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, Square, Play, Clock, Award, BookOpen, AlertCircle, ArrowRight, Home, Volume2 } from 'lucide-react';

export default function SimulationSpeaking() {
  const router = useRouter();
  const [testStarted, setTestStarted] = useState(false);
  const [currentPart, setCurrentPart] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepTime, setPrepTime] = useState(60);
  const [recordingTime, setRecordingTime] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcripts, setTranscripts] = useState({});
  const [evaluations, setEvaluations] = useState({});
  const [overallScore, setOverallScore] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const prepTimerRef = useRef(null);
  const recordTimerRef = useRef(null);

  // Get API key
  const OPENAI_API_KEY = typeof window !== 'undefined' && window.NEXT_PUBLIC_OPENAI_API_KEY 
    ? window.NEXT_PUBLIC_OPENAI_API_KEY 
    : process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';

  useEffect(() => {
    console.log('API Key found:', OPENAI_API_KEY ? 'Yes' : 'No');
  }, []);

  // Speaking test structure
  const speakingTest = {
    part1: {
      title: "Part 1: Introduction and Interview",
      duration: "4-5 minutes",
      description: "The examiner will ask general questions about yourself and familiar topics.",
      questions: [
        "Let's talk about your hometown. Where are you from?",
        "What do you like most about living there?",
        "Has your hometown changed much since you were a child?",
        "Now let's talk about what you do. Do you work or are you a student?",
        "What do you enjoy most about your work/studies?",
        "What are your plans for the future?"
      ],
      prepTime: 0,
      responseTime: 30
    },
    part2: {
      title: "Part 2: Long Turn",
      duration: "3-4 minutes",
      description: "You will be given a topic card. You have 1 minute to prepare and should speak for 1-2 minutes.",
      topic: "Describe a skill you would like to learn",
      points: [
        "What the skill is",
        "Why you want to learn it",
        "How you would learn it",
        "And explain how this skill would be useful to you"
      ],
      prepTime: 60,
      responseTime: 120,
      followUp: "Why do you think some people find it harder to learn new skills as they get older?"
    },
    part3: {
      title: "Part 3: Discussion",
      duration: "4-5 minutes",
      description: "The examiner will ask more abstract questions related to the Part 2 topic.",
      questions: [
        "What skills do you think are most important for success in the modern workplace?",
        "How has technology changed the way people learn new skills?",
        "Do you think schools should focus more on practical skills or academic knowledge?",
        "What role should governments play in skills training and education?"
      ],
      prepTime: 0,
      responseTime: 45
    }
  };

  // Start preparation timer for Part 2
  const startPreparation = () => {
    setIsPreparing(true);
    setPrepTime(60);
    
    prepTimerRef.current = setInterval(() => {
      setPrepTime(prev => {
        if (prev <= 1) {
          clearInterval(prepTimerRef.current);
          setIsPreparing(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Start recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Start recording timer
      recordTimerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check your permissions.');
    }
  };

  // Stop recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(recordTimerRef.current);
    }
  };

  // Process audio with Whisper API
  const processAudio = async (audioBlob) => {
    setIsProcessing(true);
    
    try {
      // Convert to proper audio format for Whisper
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.webm');
      formData.append('model', 'whisper-1');
      formData.append('language', 'en');

      console.log('Transcribing audio...');
      const transcriptionResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      });

      if (!transcriptionResponse.ok) {
        throw new Error('Transcription failed');
      }

      const transcriptionData = await transcriptionResponse.json();
      const transcript = transcriptionData.text;

      console.log('Transcript:', transcript);

      // Get current question
      const partKey = `part${currentPart}`;
      const part = speakingTest[partKey];
      let question = '';
      
      if (currentPart === 1) {
        question = part.questions[currentQuestion];
      } else if (currentPart === 2) {
        question = currentQuestion === 0 ? `Topic: ${part.topic}` : part.followUp;
      } else {
        question = part.questions[currentQuestion];
      }

      // Evaluate with GPT-4
      console.log('Evaluating response...');
      const evaluation = await evaluateResponse(transcript, question, currentPart);

      // Store results
      const key = `part${currentPart}_q${currentQuestion}`;
      setTranscripts(prev => ({ ...prev, [key]: transcript }));
      setEvaluations(prev => ({ ...prev, [key]: evaluation }));

      // Move to next question
      moveToNext();

    } catch (error) {
      console.error('Error processing audio:', error);
      alert('Failed to process audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Evaluate response with GPT-4
  const evaluateResponse = async (transcript, question, part) => {
    const systemPrompt = `You are an expert IELTS speaking examiner. Evaluate the following response based on IELTS speaking criteria:
1. Fluency and Coherence (0-9)
2. Lexical Resource (vocabulary) (0-9)
3. Grammatical Range and Accuracy (0-9)
4. Pronunciation (estimate based on transcript quality) (0-9)

Provide scores and brief feedback for each criterion. Be constructive and specific.`;

    const userPrompt = `Part ${part} Question: "${question}"

Student's response: "${transcript}"

Provide:
1. Individual scores for each criterion (0-9)
2. Brief feedback for each criterion (2-3 sentences)
3. Overall assessment (2-3 sentences)
4. Specific suggestions for improvement (2-3 points)

Format as JSON:
{
  "fluency": { "score": X, "feedback": "..." },
  "vocabulary": { "score": X, "feedback": "..." },
  "grammar": { "score": X, "feedback": "..." },
  "pronunciation": { "score": X, "feedback": "..." },
  "overall": "...",
  "suggestions": ["...", "...", "..."]
}`;

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          temperature: 0.3,
          max_tokens: 500
        }),
      });

      const data = await response.json();
      const evaluation = JSON.parse(data.choices[0].message.content);
      return evaluation;

    } catch (error) {
      console.error('Evaluation error:', error);
      return {
        fluency: { score: 6.0, feedback: "Unable to evaluate" },
        vocabulary: { score: 6.0, feedback: "Unable to evaluate" },
        grammar: { score: 6.0, feedback: "Unable to evaluate" },
        pronunciation: { score: 6.0, feedback: "Unable to evaluate" },
        overall: "Evaluation unavailable",
        suggestions: ["Practice more", "Record and review", "Focus on fluency"]
      };
    }
  };

  // Move to next question or part
  const moveToNext = () => {
    const partKey = `part${currentPart}`;
    const part = speakingTest[partKey];

    if (currentPart === 1) {
      if (currentQuestion < part.questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        setCurrentPart(2);
        setCurrentQuestion(0);
        startPreparation();
      }
    } else if (currentPart === 2) {
      if (currentQuestion === 0) {
        setCurrentQuestion(1);
      } else {
        setCurrentPart(3);
        setCurrentQuestion(0);
      }
    } else if (currentPart === 3) {
      if (currentQuestion < part.questions.length - 1) {
        setCurrentQuestion(prev => prev + 1);
      } else {
        finishTest();
      }
    }
  };

  // Calculate overall score and finish test
  const finishTest = () => {
    const allScores = [];
    
    Object.values(evaluations).forEach(evaluation => {
      if (evaluation && evaluation.fluency) {
        allScores.push(evaluation.fluency.score);
        allScores.push(evaluation.vocabulary.score);
        allScores.push(evaluation.grammar.score);
        allScores.push(evaluation.pronunciation.score);
      }
    });

    const avgScore = allScores.length > 0 
      ? (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1)
      : 6.5;

    setOverallScore(avgScore);
    
    // Save to localStorage
    const history = JSON.parse(localStorage.getItem('simulation_history') || '[]');
    history.push({
      id: `sim-${Date.now()}`,
      examType: 'ielts',
      testName: 'IELTS Speaking Test',
      score: parseFloat(avgScore),
      maxScore: 9.0,
      duration: Math.floor(recordingTime / 60),
      date: new Date().toISOString(),
      category: 'speaking',
      transcripts: transcripts,
      evaluations: evaluations
    });
    localStorage.setItem('simulation_history', JSON.stringify(history));

    setShowResults(true);
  };

  // Cleanup timers
  useEffect(() => {
    return () => {
      clearInterval(prepTimerRef.current);
      clearInterval(recordTimerRef.current);
    };
  }, []);

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Get band description
  const getBandDescription = (score) => {
    const s = parseFloat(score);
    if (s >= 8.5) return { label: 'Expert User', color: '#10b981' };
    if (s >= 7.5) return { label: 'Very Good User', color: '#22c55e' };
    if (s >= 6.5) return { label: 'Competent User', color: '#84cc16' };
    if (s >= 5.5) return { label: 'Modest User', color: '#eab308' };
    return { label: 'Limited User', color: '#f59e0b' };
  };

  // Results Screen
  if (showResults) {
    const bandInfo = getBandDescription(overallScore);
    
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px' }}>
        <div style={{ width: '100%', padding: '0 20px' }}>
          {/* Header */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '40px', marginBottom: '30px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <Award style={{ width: '60px', height: '60px', color: bandInfo.color, margin: '0 auto 20px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                Test Complete!
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                Here are your IELTS Speaking Test results
              </p>
            </div>

            {/* Overall Score */}
            <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '12px', padding: '30px', textAlign: 'center', marginBottom: '30px' }}>
              <div style={{ color: 'white', fontSize: '18px', marginBottom: '10px', opacity: 0.9 }}>
                Overall Band Score
              </div>
              <div style={{ color: 'white', fontSize: '72px', fontWeight: 'bold', marginBottom: '10px' }}>
                {overallScore}
              </div>
              <div style={{ color: 'white', fontSize: '20px', fontWeight: '600' }}>
                {bandInfo.label}
              </div>
            </div>

            {/* Detailed Scores */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                Detailed Performance
              </h3>
              
              {Object.entries(evaluations).map(([key, evaluation], idx) => {
                const [partNum, qNum] = key.split('_');
                const avgScore = ((evaluation.fluency.score + evaluation.vocabulary.score + evaluation.grammar.score + evaluation.pronunciation.score) / 4).toFixed(1);
                
                return (
                  <div key={key} style={{ background: '#f9fafb', borderRadius: '8px', padding: '20px', marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                          {partNum.replace('part', 'Part ')} - Question {parseInt(qNum.replace('q', '')) + 1}
                        </div>
                        <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                          Average: {avgScore}/9.0
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>Fluency</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>{evaluation.fluency.score}</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>Vocabulary</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>{evaluation.vocabulary.score}</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>Grammar</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>{evaluation.grammar.score}</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '12px', color: '#6b7280' }}>Pronunciation</div>
                          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>{evaluation.pronunciation.score}</div>
                        </div>
                      </div>
                    </div>

                    {/* Transcript */}
                    <div style={{ background: 'white', borderRadius: '6px', padding: '15px', marginBottom: '15px' }}>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px', fontWeight: '600' }}>
                        Your Response:
                      </div>
                      <div style={{ fontSize: '14px', color: '#374151', fontStyle: 'italic' }}>
                        "{transcripts[key]}"
                      </div>
                    </div>

                    {/* Feedback */}
                    <div style={{ fontSize: '14px', color: '#4b5563' }}>
                      <strong>Overall:</strong> {evaluation.overall}
                    </div>
                    
                    {evaluation.suggestions && (
                      <div style={{ marginTop: '10px' }}>
                        <strong style={{ fontSize: '14px', color: '#4b5563' }}>Suggestions:</strong>
                        <ul style={{ marginTop: '5px', paddingLeft: '20px' }}>
                          {evaluation.suggestions.map((sug, i) => (
                            <li key={i} style={{ fontSize: '14px', color: '#6b7280', marginBottom: '3px' }}>
                              {sug}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                onClick={() => router.push('/simulation')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Home style={{ width: '20px', height: '20px' }} />
                Back to Simulations
              </button>
              <button
                onClick={() => window.location.reload()}
                style={{
                  flex: 1,
                  background: 'white',
                  color: '#667eea',
                  border: '2px solid #667eea',
                  borderRadius: '8px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Take Test Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Welcome Screen
  if (!testStarted) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px' }}>
        <div style={{ width: '100%', padding: '0 20px' }}>
          <button
            onClick={() => router.push('/simulation')}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '8px',
              padding: '10px 20px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            ← Back to Simulations
          </button>

          <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <Mic style={{ width: '60px', height: '60px', color: '#667eea', margin: '0 auto 20px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                IELTS Speaking Test
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                AI-Powered Speaking Assessment
              </p>
            </div>

            {/* Test Information */}
            <div style={{ background: '#f0f9ff', borderLeft: '4px solid #667eea', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <AlertCircle style={{ width: '20px', height: '20px', color: '#667eea', flexShrink: 0 }} />
                <strong style={{ color: '#1f2937' }}>Important Information</strong>
              </div>
              <ul style={{ marginLeft: '28px', color: '#374151', lineHeight: '1.8' }}>
                <li>Total duration: 11-14 minutes</li>
                <li>Three parts with different question types</li>
                <li>Your responses will be recorded and transcribed</li>
                <li>AI will evaluate your fluency, vocabulary, grammar, and pronunciation</li>
                <li>Make sure your microphone is working and you're in a quiet environment</li>
              </ul>
            </div>

            {/* Test Structure */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                Test Structure
              </h3>
              
              {Object.entries(speakingTest).map(([key, part]) => (
                <div key={key} style={{ background: '#f9fafb', borderRadius: '8px', padding: '20px', marginBottom: '15px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                        {part.title}
                      </div>
                      <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                        {part.description}
                      </div>
                    </div>
                    <div style={{ background: '#667eea', color: 'white', borderRadius: '6px', padding: '4px 12px', fontSize: '12px', fontWeight: '600', whiteSpace: 'nowrap' }}>
                      {part.duration}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* API Key Check */}
            {!OPENAI_API_KEY && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '15px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'start' }}>
                  <AlertCircle style={{ width: '20px', height: '20px', color: '#dc2626', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#991b1b', marginBottom: '5px' }}>
                      API Key Required
                    </div>
                    <div style={{ fontSize: '13px', color: '#7f1d1d' }}>
                      Please add your OpenAI API key to .env.local and restart the server to use this feature.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Start Button */}
            <button
              onClick={() => setTestStarted(true)}
              disabled={!OPENAI_API_KEY}
              style={{
                width: '100%',
                background: OPENAI_API_KEY ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#9ca3af',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '16px',
                fontSize: '18px',
                fontWeight: '600',
                cursor: OPENAI_API_KEY ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => OPENAI_API_KEY && (e.target.style.transform = 'scale(1.02)')}
              onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              <Play style={{ width: '24px', height: '24px' }} />
              Start Speaking Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Get current part and question
  const partKey = `part${currentPart}`;
  const part = speakingTest[partKey];
  let currentQuestionText = '';
  
  if (currentPart === 1) {
    currentQuestionText = part.questions[currentQuestion];
  } else if (currentPart === 2) {
    currentQuestionText = currentQuestion === 0 ? `Topic: ${part.topic}` : part.followUp;
  } else {
    currentQuestionText = part.questions[currentQuestion];
  }

  // Test Screen
  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '40px 20px' }}>
      <div style={{ width: '100%', padding: '0 20px' }}>
        {/* Header */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '30px', marginBottom: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '5px' }}>
                {part.title}
              </h2>
              <p style={{ fontSize: '14px', color: '#6b7280' }}>
                {part.description}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>
                Part {currentPart} of 3
              </div>
              <div style={{ fontSize: '16px', fontWeight: '600', color: '#667eea' }}>
                Question {currentQuestion + 1}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{ background: '#e5e7eb', borderRadius: '8px', height: '8px', overflow: 'hidden' }}>
            <div style={{
              background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
              height: '100%',
              width: `${((currentPart - 1) * 33.33) + ((currentQuestion + 1) / (currentPart === 1 ? 6 : currentPart === 2 ? 2 : 4)) * 33.33}%`,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>

        {/* Question Card */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '40px', marginBottom: '20px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
          {/* Part 2 Topic Card */}
          {currentPart === 2 && currentQuestion === 0 && (
            <div style={{ background: '#fef3c7', border: '2px dashed #f59e0b', borderRadius: '12px', padding: '30px', marginBottom: '30px' }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: '#92400e', marginBottom: '15px' }}>
                📝 TOPIC CARD
              </div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#78350f', marginBottom: '20px' }}>
                {part.topic}
              </div>
              <div style={{ fontSize: '14px', color: '#92400e', marginBottom: '10px', fontWeight: '600' }}>
                You should say:
              </div>
              <ul style={{ marginLeft: '20px', color: '#92400e' }}>
                {part.points.map((point, idx) => (
                  <li key={idx} style={{ marginBottom: '8px' }}>{point}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Question */}
          <div style={{ marginBottom: '30px' }}>
            <div style={{ display: 'flex', alignItems: 'start', gap: '15px' }}>
              <Volume2 style={{ width: '24px', height: '24px', color: '#667eea', flexShrink: 0, marginTop: '2px' }} />
              <div style={{ fontSize: '22px', color: '#1f2937', lineHeight: '1.6' }}>
                {currentQuestionText}
              </div>
            </div>
          </div>

          {/* Preparation Timer (Part 2 only) */}
          {isPreparing && (
            <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '30px', textAlign: 'center', marginBottom: '20px' }}>
              <Clock style={{ width: '40px', height: '40px', color: '#f59e0b', margin: '0 auto 15px' }} />
              <div style={{ fontSize: '18px', color: '#92400e', marginBottom: '10px' }}>
                Preparation Time
              </div>
              <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#78350f' }}>
                {formatTime(prepTime)}
              </div>
              <div style={{ fontSize: '14px', color: '#92400e', marginTop: '10px' }}>
                Use this time to make notes
              </div>
            </div>
          )}

          {/* Recording Controls */}
          {!isPreparing && (
            <div>
              {/* Recording Timer */}
              {isRecording && (
                <div style={{ background: '#fee2e2', borderRadius: '12px', padding: '20px', textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div style={{ width: '12px', height: '12px', background: '#dc2626', borderRadius: '50%', animation: 'pulse 1.5s infinite' }} />
                    <div style={{ fontSize: '16px', color: '#991b1b', fontWeight: '600' }}>
                      Recording...
                    </div>
                  </div>
                  <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#7f1d1d' }}>
                    {formatTime(recordingTime)}
                  </div>
                </div>
              )}

              {/* Processing Indicator */}
              {isProcessing && (
                <div style={{ background: '#dbeafe', borderRadius: '12px', padding: '30px', textAlign: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '18px', color: '#1e40af', marginBottom: '15px' }}>
                    🎯 Processing your response...
                  </div>
                  <div style={{ fontSize: '14px', color: '#3b82f6' }}>
                    Transcribing audio and evaluating your speaking
                  </div>
                </div>
              )}

              {/* Record Button */}
              {!isProcessing && (
                <div style={{ display: 'flex', gap: '15px' }}>
                  {!isRecording ? (
                    <button
                      onClick={startRecording}
                      style={{
                        flex: 1,
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '20px',
                        fontSize: '18px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        transition: 'transform 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                      <Mic style={{ width: '24px', height: '24px' }} />
                      Start Recording
                    </button>
                  ) : (
                    <button
                      onClick={stopRecording}
                      style={{
                        flex: 1,
                        background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        padding: '20px',
                        fontSize: '18px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                        transition: 'transform 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                      <Square style={{ width: '24px', height: '24px' }} />
                      Stop Recording
                    </button>
                  )}
                </div>
              )}

              {/* Tips */}
              {!isRecording && !isProcessing && (
                <div style={{ marginTop: '20px', padding: '15px', background: '#f0f9ff', borderRadius: '8px' }}>
                  <div style={{ fontSize: '14px', color: '#0369a1', fontWeight: '600', marginBottom: '8px' }}>
                    💡 Speaking Tips:
                  </div>
                  <ul style={{ marginLeft: '20px', fontSize: '13px', color: '#075985', lineHeight: '1.8' }}>
                    <li>Speak clearly and at a natural pace</li>
                    <li>Develop your ideas with examples</li>
                    <li>Use a range of vocabulary and grammar structures</li>
                    <li>Stay on topic and organize your thoughts</li>
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}