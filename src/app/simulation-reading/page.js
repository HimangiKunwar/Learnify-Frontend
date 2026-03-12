'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, BookOpen, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
// CRITICAL IMPORT: User-scoped localStorage
import { getUserItem, setUserItem } from '@/utils/localStorage';

export default function IELTSReadingTest() {
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(3600); // 60 minutes
  const [currentPassage, setCurrentPassage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const passages = [
    {
      id: 1,
      title: "The Rise of Artificial Intelligence in Healthcare",
      difficulty: "Academic",
      text: `Artificial Intelligence (AI) has emerged as a transformative force in modern healthcare, revolutionizing diagnostic accuracy, treatment protocols, and patient care management. The integration of machine learning algorithms into medical imaging has demonstrated unprecedented precision in detecting anomalies that might escape human observation. Radiologists now work in tandem with AI systems that can analyze thousands of scans in minutes, identifying patterns indicative of conditions ranging from early-stage cancers to neurological disorders.

The pharmaceutical industry has witnessed a paradigm shift through AI-driven drug discovery. Traditional methods of developing new medications could take upward of a decade and cost billions of dollars. Contemporary AI platforms can simulate molecular interactions, predict drug efficacy, and identify potential side effects in silico, dramatically reducing both development time and associated costs. This acceleration has proven particularly crucial during global health crises, where rapid vaccine and treatment development becomes paramount.

However, the implementation of AI in healthcare is not without considerable challenges. Data privacy concerns loom large, as these systems require access to vast quantities of sensitive patient information to function effectively. The algorithmic bias represents another significant concern; if training data lacks diversity, AI systems may perpetuate or even amplify existing healthcare disparities. Furthermore, the question of accountability in AI-assisted medical decisions remains contentious—when an AI system contributes to a misdiagnosis, determining liability becomes increasingly complex.

Despite these challenges, the potential benefits of AI in healthcare are substantial. Predictive analytics can identify patients at high risk for certain conditions, enabling preventive interventions before diseases manifest. Natural language processing assists in managing electronic health records, reducing administrative burden on healthcare providers. Remote monitoring systems powered by AI can track patient vital signs continuously, alerting medical staff to concerning changes in real-time.`,
      questions: [
        {
          id: 1,
          type: "true-false-not-given",
          question: "AI systems can analyze medical scans faster than human radiologists.",
          answer: "TRUE"
        },
        {
          id: 2,
          type: "true-false-not-given",
          question: "Traditional drug development typically costs less than AI-driven methods.",
          answer: "FALSE"
        },
        {
          id: 3,
          type: "true-false-not-given",
          question: "All hospitals worldwide have implemented AI systems.",
          answer: "NOT GIVEN"
        },
        {
          id: 4,
          type: "multiple-choice",
          question: "According to the passage, what is the main advantage of AI in drug discovery?",
          options: [
            "A) It eliminates the need for clinical trials",
            "B) It reduces development time and costs",
            "C) It guarantees 100% drug efficacy",
            "D) It requires less training data"
          ],
          answer: "B"
        },
        {
          id: 5,
          type: "multiple-choice",
          question: "Which challenge related to AI in healthcare is mentioned in the passage?",
          options: [
            "A) Lack of computing power",
            "B) Resistance from patients",
            "C) Algorithmic bias and data diversity",
            "D) High electricity costs"
          ],
          answer: "C"
        },
        {
          id: 6,
          type: "sentence-completion",
          question: "Natural language processing in healthcare helps reduce the _______ on healthcare providers.",
          answer: "administrative burden"
        },
        {
          id: 7,
          type: "matching",
          question: "AI systems can identify patients at high risk through:",
          options: [
            "A) Predictive analytics",
            "B) Remote surgery",
            "C) Gene editing",
            "D) Telemedicine"
          ],
          answer: "A"
        }
      ]
    },
    {
      id: 2,
      title: "Climate Change and Arctic Ecosystems",
      difficulty: "Academic",
      text: `The Arctic region is experiencing climate change at twice the global average rate, a phenomenon known as Arctic amplification. This accelerated warming has profound implications for the delicate ecosystems that have evolved over millennia to thrive in extreme cold conditions. The most visible manifestation of this change is the rapid decline in sea ice extent, which has decreased by approximately 13% per decade since satellite measurements began in 1979.

Polar bears, the iconic apex predators of the Arctic, face an existential threat as their primary hunting platform—sea ice—diminishes. These magnificent creatures rely on ice floes to hunt seals, their main prey. As the ice-free season lengthens, polar bears are forced to spend more time on land, where food sources are scarce and insufficient to sustain their massive bodies. Scientists have documented declining body conditions, reduced reproductive success, and increased mortality rates among polar bear populations across the Arctic.

The ramifications extend far beyond charismatic megafauna. Phytoplankton, microscopic organisms forming the foundation of Arctic marine food webs, are experiencing shifts in their seasonal blooms due to changing ice conditions and ocean temperatures. These shifts cascade through the entire ecosystem, affecting zooplankton, fish populations, seabirds, and marine mammals. Indigenous communities, whose traditional ways of life have been intimately connected with Arctic ecosystems for thousands of years, face unprecedented challenges as hunting patterns, migration routes, and ice conditions become increasingly unpredictable.

Permafrost thaw presents another critical concern. This permanently frozen ground stores vast quantities of organic carbon accumulated over thousands of years. As temperatures rise, permafrost degrades, releasing methane and carbon dioxide—potent greenhouse gases—into the atmosphere. This creates a positive feedback loop, where warming causes permafrost thaw, which releases greenhouse gases, which causes further warming. Recent studies suggest that permafrost thaw could release as much carbon as all human activities combined, potentially overwhelming efforts to mitigate climate change.`,
      questions: [
        {
          id: 8,
          type: "true-false-not-given",
          question: "The Arctic is warming at the same rate as the rest of the planet.",
          answer: "FALSE"
        },
        {
          id: 9,
          type: "true-false-not-given",
          question: "Sea ice extent has decreased by 13% per decade since 1979.",
          answer: "TRUE"
        },
        {
          id: 10,
          type: "true-false-not-given",
          question: "All polar bear populations have migrated to Russia.",
          answer: "NOT GIVEN"
        },
        {
          id: 11,
          type: "multiple-choice",
          question: "What is the primary threat to polar bears mentioned in the passage?",
          options: [
            "A) Hunting by humans",
            "B) Loss of sea ice hunting platforms",
            "C) Pollution in the ocean",
            "D) Competition with other predators"
          ],
          answer: "B"
        },
        {
          id: 12,
          type: "multiple-choice",
          question: "According to the passage, permafrost thaw creates:",
          options: [
            "A) A negative feedback loop",
            "B) More ice formation",
            "C) A positive feedback loop",
            "D) Stable temperatures"
          ],
          answer: "C"
        },
        {
          id: 13,
          type: "sentence-completion",
          question: "Phytoplankton form the _______ of Arctic marine food webs.",
          answer: "foundation"
        },
        {
          id: 14,
          type: "matching",
          question: "Indigenous communities face challenges because:",
          options: [
            "A) Ice conditions are becoming unpredictable",
            "B) They refuse to adapt",
            "C) They lack modern technology",
            "D) Food is too expensive"
          ],
          answer: "A"
        }
      ]
    },
    {
      id: 3,
      title: "The Evolution of Urban Planning",
      difficulty: "Academic",
      text: `Urban planning has undergone a remarkable transformation since the Industrial Revolution, evolving from rudimentary sanitation concerns to sophisticated, data-driven approaches that prioritize sustainability, livability, and social equity. The 19th century witnessed the birth of modern urban planning as a response to the squalid conditions that characterized rapidly industrializing cities. Visionaries like Baron Haussmann in Paris and Frederick Law Olmsted in New York pioneered comprehensive approaches to urban design, introducing wide boulevards, public parks, and improved sanitation systems.

The 20th century brought new paradigms, with the Garden City movement advocating for planned communities that balanced urban and rural elements. Le Corbusier's modernist vision of "towers in the park" influenced urban development worldwide, though its legacy remains controversial. Critics argue that this approach created sterile, inhuman environments that prioritized vehicular traffic over pedestrian experience and destroyed the social fabric of traditional neighborhoods.

Contemporary urban planning embraces complexity and interconnectedness. Smart city initiatives leverage Internet of Things (IoT) sensors, big data analytics, and artificial intelligence to optimize everything from traffic flow to energy consumption. Copenhagen's bike-friendly infrastructure, Singapore's vertical gardens, and Barcelona's superblocks demonstrate how cities can reimagine urban spaces to enhance quality of life while reducing environmental impact. These innovations reflect a shift toward human-centric design that prioritizes walkability, mixed-use development, and community engagement.

However, challenges persist. Gentrification—the process whereby affluent residents move into traditionally working-class neighborhoods, driving up costs and displacing long-term residents—remains a contentious issue in many cities worldwide. Balancing urban density with livability, ensuring equitable access to public amenities, and adapting to climate change while preserving cultural heritage requires nuanced, context-sensitive approaches that resist one-size-fits-all solutions. The COVID-19 pandemic has further complicated urban planning, highlighting the need for flexible spaces that can accommodate remote work, outdoor dining, and social distancing while maintaining urban vitality.`,
      questions: [
        {
          id: 15,
          type: "true-false-not-given",
          question: "Urban planning emerged as a response to poor conditions during industrialization.",
          answer: "TRUE"
        },
        {
          id: 16,
          type: "true-false-not-given",
          question: "Le Corbusier's modernist vision is universally praised by critics.",
          answer: "FALSE"
        },
        {
          id: 17,
          type: "true-false-not-given",
          question: "All cities worldwide have adopted smart city initiatives.",
          answer: "NOT GIVEN"
        },
        {
          id: 18,
          type: "multiple-choice",
          question: "According to the passage, what is a key feature of contemporary urban planning?",
          options: [
            "A) Focus only on vehicular traffic",
            "B) Human-centric design and walkability",
            "C) Elimination of all parks",
            "D) Isolation of residential areas"
          ],
          answer: "B"
        },
        {
          id: 19,
          type: "multiple-choice",
          question: "What challenge does the passage associate with gentrification?",
          options: [
            "A) Increased crime rates",
            "B) Improved public transport",
            "C) Displacement of long-term residents",
            "D) Better air quality"
          ],
          answer: "C"
        },
        {
          id: 20,
          type: "sentence-completion",
          question: "Smart city initiatives use IoT sensors and _______ to optimize urban functions.",
          answer: "big data analytics"
        },
        {
          id: 21,
          type: "matching",
          question: "The COVID-19 pandemic highlighted the need for:",
          options: [
            "A) Flexible spaces for remote work",
            "B) More shopping malls",
            "C) Wider highways",
            "D) Taller skyscrapers"
          ],
          answer: "A"
        }
      ]
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const calculateScore = () => {
    let correct = 0;
    passages.forEach(passage => {
      passage.questions.forEach(q => {
        const userAnswer = answers[q.id]?.trim().toLowerCase();
        const correctAnswer = q.answer.trim().toLowerCase();
        
        if (userAnswer === correctAnswer) {
          correct++;
        }
      });
    });
    return correct;
  };

  // FIXED: Use user-scoped localStorage for saving scores
  const handleSubmit = () => {
    const finalScore = calculateScore();
    setScore(finalScore);
    setShowResults(true);

    // Save to USER-SPECIFIC localStorage
    if (typeof window !== 'undefined') {
      const bandScore = getBandScore(finalScore);
      
      // Save to assessment scores (user-scoped)
      const scores = getUserItem('assessment_scores', {});
      scores.reading = parseFloat(bandScore);
      setUserItem('assessment_scores', scores);
      
      // Save date (user-scoped)
      setUserItem('assessment_date_reading', new Date().toISOString());
      
      // Save to simulation history (user-scoped)
      const simulationHistory = getUserItem('simulation_history', []);
      const newTest = {
        id: `sim-${Date.now()}`,
        examType: 'ielts',
        testName: 'IELTS Reading Test',
        score: bandScore,
        maxScore: 9.0,
        duration: 60,
        date: new Date().toISOString(),
        category: 'reading',
        questionsCorrect: finalScore,
        totalQuestions: 21
      };
      
      simulationHistory.push(newTest);
      setUserItem('simulation_history', simulationHistory);
      
      console.log('✅ Saved IELTS Reading score:', bandScore);
      console.log('   User-scoped simulation history updated');
    }
  };

  const getBandScore = (score) => {
    const percentage = (score / 21) * 100;
    if (percentage >= 90) return 9.0;
    if (percentage >= 85) return 8.5;
    if (percentage >= 80) return 8.0;
    if (percentage >= 75) return 7.5;
    if (percentage >= 70) return 7.0;
    if (percentage >= 65) return 6.5;
    if (percentage >= 60) return 6.0;
    if (percentage >= 55) return 5.5;
    if (percentage >= 50) return 5.0;
    return 4.5;
  };

  if (showResults) {
    const bandScore = getBandScore(score);
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '40px 20px'
      }}>
        <div style={{
          padding: '0 20px'
        }}>
          <div style={{
            background: 'white',
            borderRadius: '24px',
            padding: '60px 40px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
            textAlign: 'center'
          }}>
          <div style={{ fontSize: '80px', marginBottom: '20px' }}>
            {bandScore >= 7.0 ? '🎉' : bandScore >= 6.0 ? '👍' : '📚'}
          </div>
          <h1 style={{
            fontSize: '36px',
            fontWeight: 'bold',
            color: '#1E293B',
            marginBottom: '20px'
          }}>
            Test Complete!
          </h1>
          
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '20px',
            padding: '40px',
            marginBottom: '30px',
            color: 'white'
          }}>
            <div style={{ fontSize: '18px', marginBottom: '10px', opacity: 0.9 }}>
              Your Score
            </div>
            <div style={{ fontSize: '64px', fontWeight: 'bold', marginBottom: '10px' }}>
              {score}/21
            </div>
            <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
              Band Score: {bandScore}
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '20px',
            marginBottom: '30px'
          }}>
            <div style={{
              background: '#F0F9FF',
              padding: '20px',
              borderRadius: '12px'
            }}>
              <CheckCircle size={32} style={{ color: '#10B981', marginBottom: '10px' }} />
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1E293B' }}>
                {score}
              </div>
              <div style={{ fontSize: '14px', color: '#64748B' }}>Correct</div>
            </div>

            <div style={{
              background: '#FEF2F2',
              padding: '20px',
              borderRadius: '12px'
            }}>
              <AlertCircle size={32} style={{ color: '#EF4444', marginBottom: '10px' }} />
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1E293B' }}>
                {21 - score}
              </div>
              <div style={{ fontSize: '14px', color: '#64748B' }}>Incorrect</div>
            </div>
          </div>

          <div style={{
            background: '#FEF3C7',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '30px',
            textAlign: 'left'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#92400E', marginBottom: '10px' }}>
              Band Score Guide:
            </h3>
            <ul style={{ fontSize: '14px', color: '#78350F', lineHeight: '1.8' }}>
              <li><strong>9.0:</strong> Expert user - full operational command</li>
              <li><strong>7.0-8.5:</strong> Good to Very Good user - operational command</li>
              <li><strong>5.5-6.5:</strong> Competent to Modest user - partial command</li>
              <li><strong>Below 5.0:</strong> Needs significant improvement</li>
            </ul>
          </div>

          <div style={{
            display: 'flex',
            gap: '15px',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <button
              onClick={() => router.push('/dashboard')}
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                padding: '16px 40px',
                borderRadius: '12px',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(102,126,234,0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Dashboard
            </button>

            <button
              onClick={() => router.push('/simulation')}
              style={{
                background: 'white',
                border: '2px solid #667eea',
                padding: '16px 40px',
                borderRadius: '12px',
                color: '#667eea',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#667eea';
                e.currentTarget.style.color = 'white';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
                e.currentTarget.style.color = '#667eea';
              }}
            >
              More Tests
            </button>
          </div>
        </div>
      </div>
      </div>
    );
  }

  const currentPassageData = passages[currentPassage];

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      {/* Header */}
      <div style={{
        width: '100%',
        margin: '0 0 20px 0',
        padding: '20px',
        background: 'white',
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <BookOpen size={32} style={{ color: '#667eea' }} />
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1E293B' }}>
              IELTS Reading Test
            </h1>
            <p style={{ fontSize: '14px', color: '#64748B' }}>
              Passage {currentPassage + 1} of 3
            </p>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: timeLeft < 300 ? '#FEE2E2' : '#DBEAFE',
          padding: '12px 20px',
          borderRadius: '12px'
        }}>
          <Clock size={24} style={{ color: timeLeft < 300 ? '#EF4444' : '#3B82F6' }} />
          <span style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: timeLeft < 300 ? '#EF4444' : '#1E40AF'
          }}>
            {formatTime(timeLeft)}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        width: '100%',
        padding: '0 20px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px'
      }}>
        {/* Passage */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          maxHeight: 'calc(100vh - 200px)',
          overflowY: 'auto'
        }}>
          <div style={{
            background: 'linear-gradient(135deg, #F0F9FF 0%, #E0F2FE 100%)',
            padding: '15px',
            borderRadius: '10px',
            marginBottom: '20px'
          }}>
            <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#0C4A6E', marginBottom: '5px' }}>
              {currentPassageData.title}
            </h2>
            <p style={{ fontSize: '14px', color: '#0369A1' }}>
              Difficulty: {currentPassageData.difficulty}
            </p>
          </div>

          <div style={{
            fontSize: '16px',
            lineHeight: '1.8',
            color: '#1E293B',
            textAlign: 'justify'
          }}>
            {currentPassageData.text.split('\n\n').map((paragraph, idx) => (
              <p key={idx} style={{ marginBottom: '20px' }}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Questions */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          maxHeight: 'calc(100vh - 200px)',
          overflowY: 'auto'
        }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1E293B',
            marginBottom: '20px'
          }}>
            Questions {currentPassageData.questions[0].id} - {currentPassageData.questions[currentPassageData.questions.length - 1].id}
          </h3>

          {currentPassageData.questions.map((q, idx) => (
            <div key={q.id} style={{
              background: '#F8FAFC',
              padding: '20px',
              borderRadius: '12px',
              marginBottom: '20px',
              border: '2px solid #E2E8F0'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: 'bold',
                color: '#667eea',
                marginBottom: '10px',
                textTransform: 'uppercase'
              }}>
                Question {q.id} • {q.type.replace(/-/g, ' ')}
              </div>

              <p style={{
                fontSize: '16px',
                color: '#1E293B',
                marginBottom: '15px',
                fontWeight: '500'
              }}>
                {q.question}
              </p>

              {q.type === 'multiple-choice' || q.type === 'matching' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {q.options.map((option, optIdx) => (
                    <label
                      key={optIdx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px',
                        background: 'white',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        border: '2px solid',
                        borderColor: answers[q.id] === option[0] ? '#667eea' : '#E2E8F0',
                        transition: 'all 0.3s'
                      }}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        value={option[0]}
                        checked={answers[q.id] === option[0]}
                        onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                        style={{ marginRight: '10px' }}
                      />
                      <span style={{ fontSize: '15px', color: '#1E293B' }}>{option}</span>
                    </label>
                  ))}
                </div>
              ) : q.type === 'true-false-not-given' ? (
                <div style={{ display: 'flex', gap: '10px' }}>
                  {['TRUE', 'FALSE', 'NOT GIVEN'].map((option) => (
                    <button
                      key={option}
                      onClick={() => handleAnswerChange(q.id, option)}
                      style={{
                        flex: 1,
                        padding: '10px',
                        borderRadius: '8px',
                        border: '2px solid',
                        borderColor: answers[q.id] === option ? '#667eea' : '#E2E8F0',
                        background: answers[q.id] === option ? '#667eea' : 'white',
                        color: answers[q.id] === option ? 'white' : '#64748B',
                        fontSize: '14px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s'
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="Type your answer here..."
                  value={answers[q.id] || ''}
                  onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid #E2E8F0',
                    fontSize: '15px',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.currentTarget.style.borderColor = '#667eea'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#E2E8F0'}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <div style={{
        width: '100%',
        margin: '20px 0 0 0',
        padding: '0 20px',
        display: 'flex',
        justifyContent: 'space-between',
        gap: '15px'
      }}>
        {currentPassage > 0 && (
          <button
            onClick={() => setCurrentPassage(currentPassage - 1)}
            style={{
              background: 'white',
              border: '2px solid #667eea',
              padding: '14px 30px',
              borderRadius: '12px',
              color: '#667eea',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#667eea';
              e.currentTarget.style.color = 'white';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'white';
              e.currentTarget.style.color = '#667eea';
            }}
          >
            Previous Passage
          </button>
        )}

        <div style={{ flex: 1 }} />

        {currentPassage < passages.length - 1 ? (
          <button
            onClick={() => setCurrentPassage(currentPassage + 1)}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
              padding: '14px 30px',
              borderRadius: '12px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
          >
            Next Passage
            <ArrowRight size={20} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            style={{
              background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
              border: 'none',
              padding: '14px 40px',
              borderRadius: '12px',
              color: 'white',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 10px 30px rgba(16,185,129,0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            Submit Test
          </button>
        )}
      </div>
    </div>
  );
}