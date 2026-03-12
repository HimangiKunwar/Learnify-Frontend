'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Mic, Clock, Play, Square, CheckCircle, AlertCircle, 
  Volume2, BookOpen, Headphones, MessageSquare
} from 'lucide-react';

export default function TOEFLSpeaking() {
  const router = useRouter();
  const [currentTask, setCurrentTask] = useState(0);
  const [phase, setPhase] = useState('instructions'); // instructions, reading, listening, preparation, recording, complete
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [testStartTime] = useState(Date.now());
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [taskResults, setTaskResults] = useState({});
  
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const audioRef = useRef(null);
  const [audioLoaded, setAudioLoaded] = useState(false);

  const OPENAI_API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';

  const tasks = [
    {
      id: 1,
      type: 'independent',
      title: 'Task 1: Independent Speaking',
      question: 'Do you agree or disagree with the following statement? "Students learn more when they study in groups rather than studying alone." Use specific reasons and examples to support your answer.',
      prepTime: 15,
      responseTime: 45,
      icon: <MessageSquare size={24} />
    },
    {
      id: 2,
      type: 'integrated-reading-listening',
      title: 'Task 2: Integrated (Reading + Listening)',
      readingPassage: `University Announces New Parking Policy\n\nThe university will implement a new parking policy starting next semester. All students living on campus will no longer be permitted to have cars on campus. This decision was made to reduce traffic congestion and improve air quality around campus. Students who commute from off-campus will still be allowed parking permits, but the number of permits will be limited.`,
      listeningScript: `I really don't agree with this new parking policy at all. First, it's not fair to students who live on campus. What if they need their car for their part-time job or to visit family on weekends? Not everyone can rely on public transportation, especially if they're from out of state. Second, this won't really solve the traffic problem. The real issue is that there aren't enough parking spaces in the first place. Instead of banning cars, they should build more parking structures. And about air quality - most students don't drive that much anyway. They mostly use their cars on weekends. This policy is just going to make life harder for students without actually solving the real problems.`,
      question: 'The man expresses his opinion about the university\'s new parking policy. State his opinion and explain the reasons he gives for holding that opinion.',
      readingTime: 45,
      prepTime: 30,
      responseTime: 60,
      voice: 'echo',
      icon: <BookOpen size={24} />
    },
    {
      id: 3,
      type: 'integrated-listening',
      title: 'Task 3: Integrated (Listening Only)',
      listeningScript: `Now listen to part of a lecture in a biology class.\n\nProfessor: Today, we're going to talk about animal camouflage - specifically, two main types that animals use to avoid predators. The first type is called background matching. This is when an animal's coloration matches its environment. For example, the arctic hare has white fur during winter, which makes it nearly invisible against the snow. This helps it avoid predators like foxes and wolves. In summer, its fur turns brown to match the ground once the snow melts.\n\nThe second type is called disruptive coloration. This is when an animal has bold patterns or colors that break up its outline, making it harder for predators to recognize its shape. A great example is the zebra. You might think those bold black and white stripes would make it stand out, but actually, when zebras are in a group, the stripes make it difficult for predators like lions to single out one individual. The stripes create an optical illusion that confuses the predator's vision.`,
      question: 'Using points and examples from the lecture, explain the two types of camouflage discussed by the professor.',
      prepTime: 20,
      responseTime: 60,
      voice: 'onyx',
      icon: <Headphones size={24} />
    },
    {
      id: 4,
      type: 'integrated-listening-academic',
      title: 'Task 4: Integrated (Academic Lecture)',
      listeningScript: `Listen to part of a lecture in a psychology class.\n\nProfessor: One fascinating concept in behavioral psychology is habituation. Habituation is when an organism decreases its response to a stimulus after repeated exposure to it. Basically, you get used to something and stop reacting to it. Let me give you an example from my own life. When I first moved to an apartment near the train tracks, I couldn't sleep at night. Every time a train passed by, which was about every 30 minutes, I would wake up. The noise was just too loud and disruptive. But after living there for about two weeks, I stopped waking up. My brain had habituated to the sound of the trains. I still heard them, but my nervous system no longer treated them as important enough to wake me up. This is a survival mechanism - if our brains reacted to every repeated stimulus, we'd be exhausted. Habituation helps us filter out constant background information so we can focus on new or potentially dangerous stimuli.`,
      question: 'Using the professor\'s example, explain the concept of habituation.',
      prepTime: 20,
      responseTime: 60,
      voice: 'alloy',
      icon: <Headphones size={24} />
    }
  ];

  useEffect(() => {
    if (phase === 'reading' || phase === 'preparation' || phase === 'recording' || phase === 'listening') {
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

  const handleTimerEnd = () => {
    if (phase === 'reading') {
      startListeningPhase();
    } else if (phase === 'listening') {
      startPreparation();
    } else if (phase === 'preparation') {
      startRecording();
    } else if (phase === 'recording') {
      stopRecording();
    }
  };

  const startTask = () => {
    const task = tasks[currentTask];
    
    if (task.type === 'independent') {
      setPhase('preparation');
      setTimeLeft(task.prepTime);
    } else if (task.type === 'integrated-reading-listening') {
      setPhase('reading');
      setTimeLeft(task.readingTime);
    } else {
      startListeningPhase();
    }
  };

  const startListeningPhase = () => {
    setPhase('listening');
    const task = tasks[currentTask];
    generateAudio(task.listeningScript, task.voice || 'alloy');
  };

  const generateAudio = async (text, voice) => {
    if (!OPENAI_API_KEY) {
      alert('⚠️ OpenAI API key not found. Please add it to .env.local file.');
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
        
        // Auto-play and calculate duration
        audioRef.current.onloadedmetadata = () => {
          const duration = Math.ceil(audioRef.current.duration);
          setTimeLeft(duration);
          audioRef.current.play();
        };

        audioRef.current.onended = () => {
          setTimeout(() => startPreparation(), 1000);
        };
      }
    } catch (error) {
      console.error('Error generating audio:', error);
      alert('Failed to generate audio. Please try again.');
    }
  };

  const startPreparation = () => {
    setPhase('preparation');
    setTimeLeft(tasks[currentTask].prepTime);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAndEvaluate(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setPhase('recording');
      setTimeLeft(tasks[currentTask].responseTime);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const transcribeAndEvaluate = async (audioBlob) => {
    const task = tasks[currentTask];
    
    setIsTranscribing(true);
    
    try {
      // Transcribe with Whisper
      const formData = new FormData();
      formData.append('file', audioBlob, 'recording.webm');
      formData.append('model', 'whisper-1');
      formData.append('language', 'en');

      const transcribeResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
        },
        body: formData,
      });

      const transcribeData = await transcribeResponse.json();
      const transcript = transcribeData.text;

      setIsTranscribing(false);
      setIsEvaluating(true);

      // Evaluate with GPT-4
      const evaluationPrompt = `You are an expert TOEFL Speaking examiner. Evaluate this TOEFL Speaking response on a scale of 0-4 for each criterion.

Task Type: ${task.type}
Task Question: ${task.question}
${task.readingPassage ? `Reading Passage: ${task.readingPassage}` : ''}
${task.listeningScript ? `Listening Content: ${task.listeningScript}` : ''}

Student's Response (Transcript): ${transcript}

Provide scores (0-4) and feedback for these criteria:
1. Delivery (pronunciation, fluency, pace)
2. Language Use (grammar, vocabulary)
3. Topic Development (completeness, coherence, details)

Format your response as:
DELIVERY: [score]/4
[feedback]

LANGUAGE USE: [score]/4
[feedback]

TOPIC DEVELOPMENT: [score]/4
[feedback]

OVERALL SCORE: [average]/4
[overall feedback]`;

      const evaluateResponse = await fetch('https://api.openai.com/v1/chat/completions', {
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
              content: 'You are an expert TOEFL Speaking examiner. Provide detailed, constructive feedback.' 
            },
            { role: 'user', content: evaluationPrompt }
          ],
          temperature: 0.3,
          max_tokens: 800
        }),
      });

      const evaluateData = await evaluateResponse.json();
      const evaluation = evaluateData.choices[0].message.content;

      setTaskResults(prev => ({
        ...prev,
        [task.id]: {
          transcript,
          evaluation,
          audioBlob: URL.createObjectURL(audioBlob)
        }
      }));

      setIsEvaluating(false);

      // Move to next task or show results
      if (currentTask < tasks.length - 1) {
        setTimeout(() => {
          setCurrentTask(prev => prev + 1);
          setPhase('instructions');
        }, 2000);
      } else {
        submitTest();
      }

    } catch (error) {
      console.error('Error in transcription/evaluation:', error);
      setIsTranscribing(false);
      setIsEvaluating(false);
      alert('Failed to process recording. Please try again.');
    }
  };

  const submitTest = () => {
    const endTime = Date.now();
    const duration = Math.round((endTime - testStartTime) / 60000);

    // Calculate overall score
    const scores = Object.values(taskResults).map(result => {
      const match = result.evaluation.match(/OVERALL SCORE: ([\d.]+)\/4/);
      return match ? parseFloat(match[1]) : 0;
    });
    
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const toeflScore = Math.round(avgScore * 7.5); // Convert to 0-30 scale

    const testResult = {
      id: `sim-${Date.now()}`,
      examType: 'toefl',
      testName: 'TOEFL Speaking Section',
      score: toeflScore,
      maxScore: 30,
      duration: duration,
      date: new Date().toISOString(),
      category: 'speaking',
      tasks: tasks.length,
      taskResults: taskResults
    };

    const history = JSON.parse(localStorage.getItem('simulation_history') || '[]');
    history.push(testResult);
    localStorage.setItem('simulation_history', JSON.stringify(history));

    setShowResults(true);
  };

  const task = tasks[currentTask];

  if (showResults) {
    const scores = Object.values(taskResults).map(result => {
      const match = result.evaluation.match(/OVERALL SCORE: ([\d.]+)\/4/);
      return match ? parseFloat(match[1]) : 0;
    });
    
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    const toeflScore = Math.round(avgScore * 7.5);

    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
        padding: '40px 20px'
      }}>
        <div style={{ padding: '0 20px' }}>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>🎤</div>
            <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1E293B', marginBottom: '10px' }}>
              Test Complete!
            </h1>
            <p style={{ fontSize: '18px', color: '#64748B', marginBottom: '30px' }}>
              Great job! Here are your TOEFL Speaking results.
            </p>

            <div style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              borderRadius: '16px',
              padding: '30px',
              marginBottom: '30px'
            }}>
              <div style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', marginBottom: '10px' }}>
                TOEFL Speaking Score
              </div>
              <div style={{ fontSize: '64px', fontWeight: 'bold', color: 'white' }}>
                {toeflScore}/30
              </div>
              <div style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)' }}>
                Average Score: {avgScore.toFixed(1)}/4.0
              </div>
            </div>

            {Object.entries(taskResults).map(([taskId, result], idx) => {
              const scoreMatch = result.evaluation.match(/OVERALL SCORE: ([\d.]+)\/4/);
              const score = scoreMatch ? scoreMatch[1] : 'N/A';
              
              return (
                <div key={taskId} style={{
                  background: '#F8FAFC',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '15px',
                  textAlign: 'left'
                }}>
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#1E293B', marginBottom: '15px' }}>
                    Task {idx + 1} - Score: {score}/4
                  </h3>
                  <details>
                    <summary style={{ cursor: 'pointer', fontWeight: '600', marginBottom: '10px' }}>
                      View Transcript & Feedback
                    </summary>
                    <div style={{
                      background: 'white',
                      padding: '15px',
                      borderRadius: '8px',
                      marginTop: '10px',
                      fontSize: '14px',
                      lineHeight: '1.6',
                      whiteSpace: 'pre-wrap'
                    }}>
                      <strong>Your Response:</strong><br/>
                      {result.transcript}<br/><br/>
                      <strong>Evaluation:</strong><br/>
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
      <div style={{ padding: '0 20px' }}>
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
                🎤 TOEFL Speaking Test
              </h1>
              <p style={{ fontSize: '16px', color: '#64748B' }}>
                Task {currentTask + 1} of {tasks.length}
              </p>
            </div>
            {phase !== 'instructions' && (
              <div style={{
                background: timeLeft <= 10 ? '#EF4444' : '#3b82f6',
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
              background: 'linear-gradient(90deg, #3b82f6 0%, #1e40af 100%)',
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
          minHeight: '400px'
        }}>
          {phase === 'instructions' && (
            <div>
              <div style={{
                width: '80px',
                height: '80px',
                background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                marginBottom: '20px'
              }}>
                {task.icon}
              </div>
              
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1E293B', marginBottom: '20px' }}>
                {task.title}
              </h2>

              <div style={{
                background: '#F1F5F9',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px'
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', marginBottom: '10px' }}>
                  Task Instructions:
                </h3>
                <p style={{ fontSize: '15px', color: '#64748B', lineHeight: '1.6' }}>
                  {task.question}
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '15px',
                marginBottom: '30px'
              }}>
                {task.readingTime && (
                  <div style={{ textAlign: 'center', padding: '15px', background: '#F8FAFC', borderRadius: '8px' }}>
                    <BookOpen size={24} style={{ color: '#3b82f6', margin: '0 auto 8px' }} />
                    <div style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>Reading</div>
                    <div style={{ fontSize: '12px', color: '#64748B' }}>{task.readingTime}s</div>
                  </div>
                )}
                <div style={{ textAlign: 'center', padding: '15px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <Clock size={24} style={{ color: '#F59E0B', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>Preparation</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{task.prepTime}s</div>
                </div>
                <div style={{ textAlign: 'center', padding: '15px', background: '#F8FAFC', borderRadius: '8px' }}>
                  <Mic size={24} style={{ color: '#EC4899', margin: '0 auto 8px' }} />
                  <div style={{ fontSize: '14px', fontWeight: '600', color: '#1E293B' }}>Response</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{task.responseTime}s</div>
                </div>
              </div>

              <button
                onClick={startTask}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #EC4899 0%, #BE185D 100%)',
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
                <Play size={20} />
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
                    Reading Time: {timeLeft} seconds
                  </h3>
                </div>
                <p style={{ fontSize: '14px', color: '#1E40AF', marginBottom: '15px' }}>
                  Read the following passage. You will have {task.readingTime} seconds.
                </p>
              </div>

              <div style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '25px',
                fontSize: '16px',
                lineHeight: '1.8',
                color: '#1E293B',
                whiteSpace: 'pre-wrap',
                maxHeight: '400px',
                overflowY: 'auto'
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
                Listen Carefully
              </h3>
              <p style={{ fontSize: '16px', color: '#64748B', marginBottom: '30px' }}>
                Time remaining: {timeLeft} seconds
              </p>

              <audio
                ref={audioRef}
                controls
                style={{
                  width: '100%',
                  marginTop: '20px'
                }}
              />
            </div>
          )}

          {phase === 'preparation' && (
            <div>
              <div style={{
                background: '#FEF3C7',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px',
                textAlign: 'center'
              }}>
                <Clock size={40} style={{ color: '#F59E0B', margin: '0 auto 15px' }} />
                <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#92400E', marginBottom: '10px' }}>
                  Preparation Time
                </h3>
                <p style={{ fontSize: '18px', color: '#B45309' }}>
                  {timeLeft} seconds remaining
                </p>
              </div>

              <div style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '25px',
                marginBottom: '20px'
              }}>
                <h4 style={{ fontSize: '16px', fontWeight: '600', color: '#1E293B', marginBottom: '15px' }}>
                  Question:
                </h4>
                <p style={{ fontSize: '16px', color: '#64748B', lineHeight: '1.6' }}>
                  {task.question}
                </p>
              </div>

              <div style={{
                background: '#DBEAFE',
                borderRadius: '12px',
                padding: '15px',
                fontSize: '14px',
                color: '#1E40AF'
              }}>
                💡 Use this time to organize your thoughts and plan your response.
              </div>
            </div>
          )}

          {phase === 'recording' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '120px',
                height: '120px',
                background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 30px',
                animation: 'pulse 1.5s ease-in-out infinite'
              }}>
                <Mic size={60} style={{ color: 'white' }} />
              </div>

              <h3 style={{ fontSize: '24px', fontWeight: 'bold', color: '#DC2626', marginBottom: '15px' }}>
                Recording...
              </h3>
              <p style={{ fontSize: '18px', color: '#64748B', marginBottom: '30px' }}>
                Time remaining: {timeLeft} seconds
              </p>

              <div style={{
                background: '#F8FAFC',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '20px'
              }}>
                <p style={{ fontSize: '16px', color: '#64748B', lineHeight: '1.6' }}>
                  {task.question}
                </p>
              </div>

              <button
                onClick={stopRecording}
                style={{
                  background: '#EF4444',
                  border: 'none',
                  padding: '16px 32px',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  margin: '0 auto'
                }}
              >
                <Square size={20} />
                Stop Recording
              </button>
            </div>
          )}

          {(isTranscribing || isEvaluating) && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{
                width: '80px',
                height: '80px',
                border: '4px solid #E2E8F0',
                borderTopColor: '#3b82f6',
                borderRadius: '50%',
                margin: '0 auto 20px',
                animation: 'spin 1s linear infinite'
              }} />
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1E293B', marginBottom: '10px' }}>
                {isTranscribing ? 'Transcribing your response...' : 'Evaluating your performance...'}
              </h3>
              <p style={{ fontSize: '16px', color: '#64748B' }}>
                This may take a few moments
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