'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Headphones, Clock, Award, Home, Play, Pause, RotateCcw, Volume2, AlertCircle, CheckCircle, Loader, BookOpen } from 'lucide-react';

export default function TOEFLListening() {
  const router = useRouter();
  const [testStarted, setTestStarted] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(41 * 60); // 41 minutes
  const [showResults, setShowResults] = useState(false);
  const [showReview, setShowReview] = useState(false);
  
  // Audio states
  const [audioLoaded, setAudioLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioCache, setAudioCache] = useState({});
  const [hasListened, setHasListened] = useState({});
  
  const audioRef = useRef(null);
  const timerRef = useRef(null);

  // Get API key
  const OPENAI_API_KEY = typeof window !== 'undefined' && window.NEXT_PUBLIC_OPENAI_API_KEY 
    ? window.NEXT_PUBLIC_OPENAI_API_KEY 
    : process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';

  useEffect(() => {
    console.log('API Key found:', OPENAI_API_KEY ? 'Yes' : 'No');
  }, []);

  // TOEFL Listening Test Structure
  const sections = [
    {
      id: 1,
      type: 'conversation',
      title: 'Conversation 1: Student and Academic Advisor',
      description: 'A student discusses course selection with an academic advisor',
      voice: 'nova', // Female
      script: `Student: Hi, Professor Martinez. Thanks for meeting with me. I wanted to discuss my course schedule for next semester.

Advisor: Of course, Sarah. Have a seat. What questions do you have?

Student: Well, I'm planning to major in environmental science, and I've been looking at the course catalog. I noticed that Environmental Chemistry 301 is only offered in the fall semester. Since I'm a sophomore now, should I take it next year or wait?

Advisor: That's a great question. Environmental Chemistry 301 is actually a prerequisite for several upper-level courses. I'd recommend taking it as soon as possible. The course is challenging, but Professor Chen is an excellent instructor. She really helps students understand the material.

Student: I see. The thing is, I'm also interested in taking Marine Biology 205, and both classes meet at the same time on Tuesdays and Thursdays.

Advisor: Hmm, that is tricky. Marine Biology is important for your major too, but it's offered every semester. Environmental Chemistry, on the other hand, is only available once a year. My advice would be to prioritize the chemistry course and take marine biology in the spring.

Student: That makes sense. One more thing - I'm working part-time at the campus library, about 15 hours a week. Do you think taking 16 credits next semester would be too much?

Advisor: It depends on the courses. If you're taking Environmental Chemistry, which is quite demanding, you might want to balance it with some lighter courses. What else are you planning to take?

Student: I still need to complete my humanities requirement, so I was thinking about Introduction to Philosophy or World Literature.

Advisor: Both are good options. Philosophy involves a lot of reading and critical thinking, while World Literature has more emphasis on writing papers. Consider which skill set you'd like to develop more.`,
      questions: [
        {
          id: 1,
          question: "Why does the student go to see her advisor?",
          options: [
            "To discuss her major selection",
            "To plan her course schedule for next semester",
            "To change her work schedule at the library",
            "To drop Environmental Chemistry"
          ],
          answer: 1
        },
        {
          id: 2,
          question: "According to the advisor, why should the student take Environmental Chemistry 301 soon?",
          options: [
            "It is an easy course that will boost her GPA",
            "It is required for graduation",
            "It is a prerequisite for other courses she needs",
            "Professor Chen will retire soon"
          ],
          answer: 2
        },
        {
          id: 3,
          question: "What problem does the student mention about her schedule?",
          options: [
            "She has to work during class time",
            "Two courses she wants meet at the same time",
            "She cannot register for any classes",
            "All the sections are full"
          ],
          answer: 1
        },
        {
          id: 4,
          question: "What does the advisor recommend regarding the student's part-time job?",
          options: [
            "She should quit her job",
            "She should increase her hours",
            "She should balance difficult courses with easier ones",
            "She should only work on weekends"
          ],
          answer: 2
        },
        {
          id: 5,
          question: "What can be inferred about Marine Biology 205?",
          options: [
            "It is more important than Environmental Chemistry",
            "It is offered multiple times during the academic year",
            "It has been cancelled for next semester",
            "It requires Environmental Chemistry as a prerequisite"
          ],
          answer: 1
        }
      ]
    },
    {
      id: 2,
      type: 'lecture',
      title: 'Lecture 1: Biology - Photosynthesis',
      description: 'A professor discusses the process of photosynthesis in plants',
      voice: 'onyx', // Male
      script: `Professor: Alright everyone, today we're going to delve into one of the most important biological processes on Earth: photosynthesis. Now, I know many of you learned about this in high school, but we're going to examine it in much greater detail.

Photosynthesis is the process by which plants, algae, and some bacteria convert light energy, usually from the sun, into chemical energy stored in glucose molecules. This process is absolutely crucial for life on Earth because it's the primary source of oxygen in our atmosphere and the foundation of most food chains.

The process occurs mainly in the chloroplasts of plant cells. Chloroplasts contain a green pigment called chlorophyll, which absorbs light energy. Now, here's something interesting: chlorophyll actually absorbs red and blue light very efficiently, but reflects green light. That's why plants appear green to us.

Photosynthesis can be divided into two main stages: the light-dependent reactions and the light-independent reactions, also known as the Calvin cycle. The light-dependent reactions occur in the thylakoid membranes of the chloroplasts. During this stage, light energy is used to split water molecules into hydrogen and oxygen. The oxygen is released as a waste product - which is great for us! - while the hydrogen is used in the next stage.

The Calvin cycle takes place in the stroma of the chloroplast. This is where carbon dioxide from the atmosphere is fixed into organic molecules, eventually forming glucose. This process doesn't directly require light, hence the name light-independent reactions, but it does depend on products from the light-dependent stage.

One factor that affects the rate of photosynthesis is light intensity. Generally, as light intensity increases, so does the rate of photosynthesis, but only up to a point. Beyond a certain intensity, the rate plateaus because other factors become limiting.

Understanding photosynthesis isn't just academically interesting - it has real-world applications. Scientists are working on artificial photosynthesis to create renewable energy sources, and improving photosynthetic efficiency in crops could help address global food security challenges.`,
      questions: [
        {
          id: 6,
          question: "What is the main topic of the lecture?",
          options: [
            "The structure of plant cells",
            "The process of photosynthesis",
            "Different types of chlorophyll",
            "Renewable energy sources"
          ],
          answer: 1
        },
        {
          id: 7,
          question: "According to the professor, why do plants appear green?",
          options: [
            "Chlorophyll absorbs green light",
            "Chlorophyll produces green light",
            "Chlorophyll reflects green light",
            "Green light damages chlorophyll"
          ],
          answer: 2
        },
        {
          id: 8,
          question: "Where do the light-dependent reactions occur?",
          options: [
            "In the stroma",
            "In the thylakoid membranes",
            "In the cell nucleus",
            "In the cell wall"
          ],
          answer: 1
        },
        {
          id: 9,
          question: "What happens during the Calvin cycle?",
          options: [
            "Water molecules are split",
            "Oxygen is released",
            "Carbon dioxide is converted into organic molecules",
            "Light energy is absorbed"
          ],
          answer: 2
        },
        {
          id: 10,
          question: "What does the professor imply about light intensity and photosynthesis?",
          options: [
            "More light always means faster photosynthesis",
            "Light intensity has no effect on photosynthesis",
            "There is a limit to how much light can increase the rate",
            "Plants cannot photosynthesize in high light"
          ],
          answer: 2
        },
        {
          id: 11,
          question: "Why does the professor mention artificial photosynthesis?",
          options: [
            "To show a practical application of understanding photosynthesis",
            "To explain how plants evolved",
            "To criticize current energy sources",
            "To introduce the next topic"
          ],
          answer: 0
        }
      ]
    },
    {
      id: 3,
      type: 'conversation',
      title: 'Conversation 2: Student and Professor',
      description: 'A student asks about a research paper assignment',
      voice: 'alloy', // Neutral
      script: `Student: Professor Anderson, do you have a minute? I wanted to clarify something about the research paper assignment.

Professor: Sure, James. What's your question?

Student: Well, you mentioned we should use primary sources for our research. I'm writing about the Civil Rights Movement, and I found several books written by historians who studied this period. Would those count as primary sources?

Professor: That's a common misunderstanding. Those books would actually be secondary sources. Primary sources are original materials from the time period you're studying - things like letters, speeches, photographs, newspaper articles from that era, or interview transcripts with people who were actually involved in the movement.

Student: Oh, I see. So if I wanted to write about Martin Luther King Jr.'s "I Have a Dream" speech, the actual speech transcript would be a primary source?

Professor: Exactly! And a book analyzing that speech written by a modern historian would be a secondary source. Both are valuable, but they serve different purposes. Primary sources give you direct evidence, while secondary sources provide analysis and interpretation.

Student: That makes sense. So for this paper, should I focus more on primary sources or secondary sources?

Professor: I want you to use both. Start with secondary sources to understand the broader context and what scholars have already said about your topic. Then, support your arguments with evidence from primary sources. This shows you can engage with original materials and think critically about them.

Student: Okay, and one more thing - you said the paper should be 10 to 12 pages. Does that include the bibliography?

Professor: No, the bibliography is separate. The 10 to 12 pages refers to the body of your paper - introduction, main arguments, and conclusion. And remember, I'll be looking at your thesis statement very carefully. Make sure it's specific and arguable.

Student: Got it. Thanks for clarifying, Professor.

Professor: You're welcome. Feel free to come by my office hours if you have more questions as you work on it.`,
      questions: [
        {
          id: 12,
          question: "What is the student's main purpose in talking to the professor?",
          options: [
            "To ask for an extension on the paper",
            "To clarify what counts as a primary source",
            "To change his research topic",
            "To discuss his grade"
          ],
          answer: 1
        },
        {
          id: 13,
          question: "According to the professor, which of the following would be a primary source for a paper on the Civil Rights Movement?",
          options: [
            "A modern historian's book about the movement",
            "A documentary film made in 2020",
            "A newspaper article written during the 1960s",
            "A textbook chapter on the movement"
          ],
          answer: 2
        },
        {
          id: 14,
          question: "What does the professor recommend about using sources?",
          options: [
            "Use only primary sources",
            "Use only secondary sources",
            "Use both primary and secondary sources",
            "Avoid using any sources"
          ],
          answer: 2
        },
        {
          id: 15,
          question: "What does the professor say about the page requirement?",
          options: [
            "It includes the bibliography",
            "It refers only to the body of the paper",
            "It can be less than 10 pages",
            "It must be exactly 12 pages"
          ],
          answer: 1
        },
        {
          id: 16,
          question: "What can be inferred about the professor's expectations?",
          options: [
            "She values critical thinking and proper use of sources",
            "She prefers short papers with few sources",
            "She doesn't care about thesis statements",
            "She only wants secondary sources used"
          ],
          answer: 0
        }
      ]
    },
    {
      id: 4,
      type: 'lecture',
      title: 'Lecture 2: Art History - Renaissance Architecture',
      description: 'A professor discusses key features of Renaissance architecture',
      voice: 'echo', // Male
      script: `Professor: Today we're going to explore one of the most influential periods in architectural history: the Renaissance. The Renaissance, which began in Italy in the 14th century, marked a revival of classical Greek and Roman principles in art and architecture.

One of the defining characteristics of Renaissance architecture is symmetry and proportion. Architects of this period were obsessed with mathematical ratios and geometric forms. They believed that these mathematical relationships reflected the divine order of the universe. You can see this in buildings like the Palazzo Rucellai in Florence, where the facade is organized into perfectly proportioned sections.

Another key feature is the use of classical elements. Renaissance architects revived the use of columns, pilasters, arches, and domes - all elements borrowed from ancient Roman architecture. But they didn't just copy these elements; they adapted and refined them. The dome of Florence Cathedral, designed by Filippo Brunelleschi, is a perfect example. Brunelleschi studied Roman architecture, particularly the Pantheon, but he created something entirely new - a double-shelled dome that was an engineering marvel for its time.

Let's talk about one of the most important Renaissance architects: Andrea Palladio. Palladio worked primarily in the Veneto region of Italy in the 16th century. His influence on Western architecture cannot be overstated. He developed what's known as the Palladian style, characterized by symmetrical facades, temple-front porticos, and carefully proportioned rooms. His villa designs, like the Villa Rotonda, became models that were copied throughout Europe and even in America. In fact, Thomas Jefferson was heavily influenced by Palladio when he designed Monticello.

What made Palladio particularly influential was that he wrote about his architectural principles in a treatise called "The Four Books of Architecture." This book spread his ideas far beyond Italy and influenced architects for centuries.

It's worth noting that Renaissance architecture wasn't just about aesthetics. It also reflected the cultural and intellectual changes of the period - the emphasis on humanism, the revival of learning, and the growing wealth of merchant families who commissioned these buildings.`,
      questions: [
        {
          id: 17,
          question: "What is the lecture mainly about?",
          options: [
            "Ancient Roman architecture",
            "Modern architectural styles",
            "Renaissance architecture characteristics",
            "How to become an architect"
          ],
          answer: 2
        },
        {
          id: 18,
          question: "According to the professor, why did Renaissance architects focus on mathematical ratios?",
          options: [
            "To save money on construction",
            "Because they believed it reflected divine order",
            "To make buildings taller",
            "To compete with other architects"
          ],
          answer: 1
        },
        {
          id: 19,
          question: "What does the professor say about Brunelleschi's dome?",
          options: [
            "It was an exact copy of the Pantheon",
            "It collapsed shortly after construction",
            "It was an innovative double-shelled design",
            "It was never completed"
          ],
          answer: 2
        },
        {
          id: 20,
          question: "What is mentioned as a characteristic of Palladian style?",
          options: [
            "Asymmetrical facades",
            "Absence of columns",
            "Symmetrical facades with temple-front porticos",
            "Gothic arches"
          ],
          answer: 2
        },
        {
          id: 21,
          question: "How did Palladio's ideas spread beyond Italy?",
          options: [
            "He traveled extensively teaching architecture",
            "He built buildings all over Europe",
            "He wrote a treatise on architectural principles",
            "His students spread his ideas"
          ],
          answer: 2
        },
        {
          id: 22,
          question: "What does the professor imply about Thomas Jefferson?",
          options: [
            "He studied under Palladio",
            "He was influenced by Palladian architecture",
            "He rejected Renaissance principles",
            "He invented a new architectural style"
          ],
          answer: 1
        }
      ]
    }
  ];

  // Auto-generate first section audio on load (only after test starts)
  useEffect(() => {
    if (!testStarted || currentQuestion !== 0) return;
    
    const autoGenerateFirstAudio = async () => {
      if (!OPENAI_API_KEY) return;
      
      const section = sections[currentSection];
      const cacheKey = `section-${section.id}`;
      
      // Only generate if not already cached and audio element exists
      if (!audioCache[cacheKey] && audioRef.current) {
        console.log('🎵 Auto-generating audio for section', section.id);
        await generateAudio();
      } else if (audioCache[cacheKey] && audioRef.current) {
        console.log('✅ Loading cached audio for section', section.id);
        audioRef.current.src = audioCache[cacheKey];
        setAudioLoaded(true);
      }
    };
    
    // Wait for component to fully mount
    const timer = setTimeout(() => {
      autoGenerateFirstAudio();
    }, 500);
    
    return () => clearTimeout(timer);
  }, [testStarted, currentSection, currentQuestion]);

  // Timer effect
  useEffect(() => {
    if (testStarted && !showResults) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timerRef.current);
    }
  }, [testStarted, showResults]);

  // Audio progress tracking
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateProgress = () => {
      if (audio.duration) {
        setAudioProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setAudioProgress(100);
      setHasListened(prev => ({ ...prev, [sections[currentSection].id]: true }));
    };

    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [currentSection]);

  const generateAudio = async () => {
    console.log('🔍 Checking API Key...');
    console.log('API Key exists:', !!OPENAI_API_KEY);
    console.log('API Key length:', OPENAI_API_KEY?.length);
    console.log('API Key starts with:', OPENAI_API_KEY?.substring(0, 10));
    
    if (!OPENAI_API_KEY) {
      alert('⚠️ OpenAI API key not found. Please add it to your .env.local file and restart the server.');
      return;
    }

    const section = sections[currentSection];
    const cacheKey = `section-${section.id}`;

    // Check cache first
    if (audioCache[cacheKey]) {
      console.log('✅ Using cached audio for section', section.id);
      if (audioRef.current) {
        audioRef.current.src = audioCache[cacheKey];
        setAudioLoaded(true);
      }
      return;
    }

    setIsGenerating(true);
    setAudioLoaded(false);

    try {
      console.log(`🎤 Generating audio for ${section.title}...`);
      console.log('Voice:', section.voice);
      console.log('Script length:', section.script.length, 'characters');
      
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: section.script,
          voice: section.voice,
          speed: 0.95
        }),
      });

      console.log('API Response status:', response.status);
      console.log('API Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error Response:', errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const audioBlob = await response.blob();
      console.log('✅ Audio generated successfully!');
      console.log('Audio blob size:', audioBlob.size, 'bytes');
      console.log('Audio blob type:', audioBlob.type);
      
      const audioUrl = URL.createObjectURL(audioBlob);
      console.log('Audio URL created:', audioUrl);
      
      // Cache the audio
      setAudioCache(prev => ({ ...prev, [cacheKey]: audioUrl }));
      
      // Set audio source only if ref exists
      if (audioRef.current) {
        audioRef.current.src = audioUrl;
        setAudioLoaded(true);
        console.log('✅ Audio loaded into player');
      } else {
        console.error('❌ Audio ref is null');
      }
      setIsGenerating(false);

    } catch (error) {
      console.error('❌ Error generating audio:');
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Full error:', error);
      
      let errorMessage = 'Failed to generate audio. ';
      
      if (error.message.includes('401')) {
        errorMessage += 'Invalid API key. Please check your OpenAI API key.';
      } else if (error.message.includes('429')) {
        errorMessage += 'Rate limit exceeded or insufficient credits. Please check your OpenAI account.';
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage += 'Network error. Please check your internet connection.';
      } else {
        errorMessage += error.message;
      }
      
      alert(errorMessage);
      setIsGenerating(false);
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current || !audioLoaded) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const replayAudio = () => {
    if (!audioRef.current || !audioLoaded) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play();
    setIsPlaying(true);
    setAudioProgress(0);
  };

  const handleAnswerSelect = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const calculateScore = () => {
    let correct = 0;
    let total = 0;

    sections.forEach(section => {
      section.questions.forEach(q => {
        total++;
        if (answers[q.id] === q.answer) {
          correct++;
        }
      });
    });

    return { correct, total, percentage: ((correct / total) * 100).toFixed(1) };
  };

  const handleSubmit = () => {
    clearInterval(timerRef.current);
    const { correct, total, percentage } = calculateScore();
    
    // Convert to TOEFL score (0-30)
    const toeflScore = Math.round((correct / total) * 30);

    // Save to localStorage
    const history = JSON.parse(localStorage.getItem('simulation_history') || '[]');
    history.push({
      id: `sim-${Date.now()}`,
      examType: 'toefl',
      testName: 'TOEFL Listening Section',
      score: toeflScore,
      maxScore: 30,
      duration: Math.floor((41 * 60 - timeRemaining) / 60),
      date: new Date().toISOString(),
      category: 'listening',
      correct,
      total,
      percentage,
      rawScore: `${correct}/${total}`
    });
    localStorage.setItem('simulation_history', JSON.stringify(history));

    setShowResults(true);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreLevel = (score) => {
    if (score >= 24) return { label: 'Advanced', color: '#10b981', description: 'Excellent listening comprehension' };
    if (score >= 18) return { label: 'High-Intermediate', color: '#22c55e', description: 'Good listening skills' };
    if (score >= 13) return { label: 'Low-Intermediate', color: '#eab308', description: 'Developing listening skills' };
    return { label: 'Below Low-Intermediate', color: '#f59e0b', description: 'Needs improvement' };
  };

  // Results Screen
  if (showResults) {
    const { correct, total, percentage } = calculateScore();
    const toeflScore = Math.round((correct / total) * 30);
    const level = getScoreLevel(toeflScore);

    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', padding: '40px 20px' }}>
        <div style={{ padding: '0 20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <Award style={{ width: '60px', height: '60px', color: level.color, margin: '0 auto 20px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                Test Complete!
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                TOEFL Listening Section Results
              </p>
            </div>

            {/* Score Card */}
            <div style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', borderRadius: '12px', padding: '30px', marginBottom: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: 'white', fontSize: '16px', marginBottom: '10px', opacity: 0.9 }}>
                    TOEFL Score
                  </div>
                  <div style={{ color: 'white', fontSize: '64px', fontWeight: 'bold' }}>
                    {toeflScore}
                  </div>
                  <div style={{ color: 'white', fontSize: '18px' }}>
                    out of 30
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: 'white', fontSize: '16px', marginBottom: '10px', opacity: 0.9 }}>
                    Accuracy
                  </div>
                  <div style={{ color: 'white', fontSize: '64px', fontWeight: 'bold' }}>
                    {percentage}%
                  </div>
                  <div style={{ color: 'white', fontSize: '18px' }}>
                    {correct} of {total} correct
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: '20px', padding: '15px', background: 'rgba(255,255,255,0.2)', borderRadius: '8px' }}>
                <div style={{ color: 'white', fontSize: '20px', fontWeight: '600' }}>
                  {level.label}
                </div>
                <div style={{ color: 'white', fontSize: '14px', opacity: 0.9, marginTop: '5px' }}>
                  {level.description}
                </div>
              </div>
            </div>

            {/* Section Performance */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                Performance by Section
              </h3>
              {sections.map((section, idx) => {
                const sectionCorrect = section.questions.filter(q => answers[q.id] === q.answer).length;
                const sectionTotal = section.questions.length;
                const sectionPercent = ((sectionCorrect / sectionTotal) * 100).toFixed(0);

                return (
                  <div key={section.id} style={{ background: '#f9fafb', borderRadius: '8px', padding: '20px', marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                          {section.title}
                        </div>
                        <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                          {sectionCorrect} of {sectionTotal} correct ({sectionPercent}%)
                        </div>
                      </div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#06b6d4' }}>
                        {sectionPercent}%
                      </div>
                    </div>
                    <div style={{ marginTop: '10px', background: '#e5e7eb', borderRadius: '8px', height: '8px', overflow: 'hidden' }}>
                      <div style={{ 
                        background: sectionPercent >= 70 ? '#10b981' : sectionPercent >= 50 ? '#eab308' : '#ef4444',
                        height: '100%',
                        width: `${sectionPercent}%`,
                        transition: 'width 0.3s'
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '15px' }}>
              <button
                onClick={() => setShowReview(true)}
                style={{
                  flex: 1,
                  background: 'white',
                  color: '#06b6d4',
                  border: '2px solid #06b6d4',
                  borderRadius: '8px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Review Answers
              </button>
              <button
                onClick={() => router.push('/simulation')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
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
                Back to Tests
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
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', padding: '40px 20px' }}>
        <div style={{ padding: '0 20px' }}>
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
              marginBottom: '20px'
            }}
          >
            ← Back
          </button>

          <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <Headphones style={{ width: '60px', height: '60px', color: '#06b6d4', margin: '0 auto 20px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                TOEFL Listening Section
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                AI-Generated Speech • 4 Sections • 28 Questions • 41 Minutes
              </p>
            </div>

            <div style={{ background: '#cffafe', borderLeft: '4px solid #06b6d4', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <AlertCircle style={{ width: '20px', height: '20px', color: '#06b6d4' }} />
                <strong style={{ color: '#164e63' }}>Test Instructions</strong>
              </div>
              <ul style={{ marginLeft: '28px', color: '#164e63', lineHeight: '1.8' }}>
                <li>Listen to 2 conversations and 2 lectures with real AI-generated speech</li>
                <li>Answer 5-6 questions per audio clip (28 total)</li>
                <li>You can replay each audio as many times as needed</li>
                <li>Take notes while listening (recommended)</li>
                <li>You have 41 minutes for the entire section</li>
                <li>Your score will be on a scale of 0-30</li>
              </ul>
            </div>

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

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '15px' }}>
                Test Sections
              </h3>
              {sections.map((section, idx) => (
                <div key={section.id} style={{ background: '#f9fafb', borderRadius: '8px', padding: '15px', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '5px' }}>
                    {section.type === 'conversation' ? (
                      <Volume2 style={{ width: '20px', height: '20px', color: '#06b6d4' }} />
                    ) : (
                      <BookOpen style={{ width: '20px', height: '20px', color: '#06b6d4' }} />
                    )}
                    <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                      {section.title}
                    </div>
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginLeft: '30px' }}>
                    {section.description} • {section.questions.length} questions
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setTestStarted(true)}
              disabled={!OPENAI_API_KEY}
              style={{
                width: '100%',
                background: OPENAI_API_KEY ? 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)' : '#9ca3af',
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
                gap: '10px'
              }}
            >
              <Play style={{ width: '24px', height: '24px' }} />
              Begin Listening Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Test Screen
  const section = sections[currentSection];
  const question = section.questions[currentQuestion];

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6', padding: '20px' }}>
      <div style={{ padding: '0 20px' }}>
        {/* Header */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937' }}>
              TOEFL Listening Section
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
              Section {currentSection + 1} of {sections.length} • Question {currentQuestion + 1} of {section.questions.length}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock style={{ width: '20px', height: '20px', color: timeRemaining < 300 ? '#dc2626' : '#06b6d4' }} />
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: timeRemaining < 300 ? '#dc2626' : '#1f2937' }}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <button
              onClick={handleSubmit}
              style={{
                background: '#06b6d4',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                padding: '10px 20px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Submit Test
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Left Side - Audio Player (Always Visible) */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', maxHeight: '600px', overflow: 'auto' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Headphones style={{ width: '24px', height: '24px', color: '#06b6d4' }} />
              {section.title}
            </h3>
            <p style={{ fontSize: '15px', color: '#6b7280', marginBottom: '20px' }}>
              {section.description}
            </p>

            {/* Audio element - always render */}
            <audio 
              ref={audioRef} 
              style={{ width: '100%', marginBottom: '15px', display: audioLoaded ? 'block' : 'none' }} 
              controls 
              preload="auto"
            />

            {!audioLoaded && !isGenerating && (
              <button
                onClick={generateAudio}
                style={{
                  width: '100%',
                  background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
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
                <Volume2 style={{ width: '20px', height: '20px' }} />
                Generate Audio with Real Speech
              </button>
            )}

            {isGenerating && (
              <div style={{ textAlign: 'center', padding: '30px' }}>
                <Loader style={{ width: '40px', height: '40px', color: '#06b6d4', margin: '0 auto 15px', animation: 'spin 1s linear infinite' }} />
                <div style={{ fontSize: '16px', color: '#6b7280', marginBottom: '5px' }}>
                  🎤 Generating Real AI Speech...
                </div>
                <div style={{ fontSize: '14px', color: '#9ca3af' }}>
                  Using OpenAI TTS (This may take 3-5 seconds)
                </div>
              </div>
            )}

            {audioLoaded && (
              <div>
                <div style={{ background: '#f9fafb', borderRadius: '8px', padding: '15px', marginBottom: '15px' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px', fontWeight: '600' }}>
                    Audio Progress
                  </div>
                  <div style={{ background: '#e5e7eb', borderRadius: '8px', height: '8px', overflow: 'hidden' }}>
                    <div style={{
                      background: '#06b6d4',
                      height: '100%',
                      width: `${audioProgress}%`,
                      transition: 'width 0.1s'
                    }} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                  <button
                    onClick={togglePlayPause}
                    style={{
                      flex: 1,
                      background: '#06b6d4',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    {isPlaying ? <Pause style={{ width: '20px', height: '20px' }} /> : <Play style={{ width: '20px', height: '20px' }} />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                  <button
                    onClick={replayAudio}
                    style={{
                      flex: 1,
                      background: 'white',
                      color: '#06b6d4',
                      border: '2px solid #06b6d4',
                      borderRadius: '8px',
                      padding: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}
                  >
                    <RotateCcw style={{ width: '20px', height: '20px' }} />
                    Replay
                  </button>
                </div>

                <div style={{ padding: '12px', background: '#ecfdf5', borderRadius: '8px', fontSize: '14px', color: '#065f46', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle style={{ width: '16px', height: '16px' }} />
                  <div>
                    <strong>Real AI Speech Generated!</strong> Listen while answering questions.
                  </div>
                </div>

                <div style={{ marginTop: '15px', padding: '12px', background: '#fef3c7', borderRadius: '8px', fontSize: '14px', color: '#92400e' }}>
                  💡 Tip: You can listen to the audio as many times as you need while answering all questions.
                </div>
              </div>
            )}
          </div>

          {/* Right Side - Question */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', maxHeight: '600px', overflow: 'auto' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '10px' }}>
                Question {currentQuestion + 1} of {section.questions.length}
              </div>
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '15px' }}>
                {question.question}
              </div>
            </div>

            {/* Answer Options */}
            <div style={{ marginBottom: '30px' }}>
              {question.options.map((option, idx) => (
                <div
                  key={idx}
                  onClick={() => handleAnswerSelect(question.id, idx)}
                  style={{
                    padding: '15px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: answers[question.id] === idx ? '2px solid #06b6d4' : '2px solid #e5e7eb',
                    background: answers[question.id] === idx ? '#cffafe' : 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                    <div style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '50%',
                      border: '2px solid ' + (answers[question.id] === idx ? '#06b6d4' : '#d1d5db'),
                      flexShrink: 0,
                      marginTop: '2px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {answers[question.id] === idx && (
                        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#06b6d4' }} />
                      )}
                    </div>
                    <div style={{ fontSize: '15px', color: '#1f2937', lineHeight: '1.6' }}>
                      {option}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Navigation */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  if (currentQuestion > 0) {
                    setCurrentQuestion(prev => prev - 1);
                  } else if (currentSection > 0) {
                    setCurrentSection(prev => prev - 1);
                    setCurrentQuestion(sections[currentSection - 1].questions.length - 1);
                    setAudioLoaded(false);
                    setIsPlaying(false);
                    setAudioProgress(0);
                  }
                }}
                disabled={currentSection === 0 && currentQuestion === 0}
                style={{
                  flex: 1,
                  background: 'white',
                  color: '#06b6d4',
                  border: '2px solid #06b6d4',
                  borderRadius: '8px',
                  padding: '12px',
                  fontWeight: '600',
                  cursor: currentSection === 0 && currentQuestion === 0 ? 'not-allowed' : 'pointer',
                  opacity: currentSection === 0 && currentQuestion === 0 ? 0.5 : 1
                }}
              >
                Previous
              </button>
              <button
                onClick={() => {
                  if (currentQuestion < section.questions.length - 1) {
                    setCurrentQuestion(prev => prev + 1);
                  } else if (currentSection < sections.length - 1) {
                    setCurrentSection(prev => prev + 1);
                    setCurrentQuestion(0);
                    setAudioLoaded(false);
                    setIsPlaying(false);
                    setAudioProgress(0);
                  }
                }}
                disabled={currentSection === sections.length - 1 && currentQuestion === section.questions.length - 1}
                style={{
                  flex: 1,
                  background: '#06b6d4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontWeight: '600',
                  cursor: currentSection === sections.length - 1 && currentQuestion === section.questions.length - 1 ? 'not-allowed' : 'pointer',
                  opacity: currentSection === sections.length - 1 && currentQuestion === section.questions.length - 1 ? 0.5 : 1
                }}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}