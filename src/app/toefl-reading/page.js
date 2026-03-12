'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BookOpen, Clock, Award, Home, ArrowRight, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

export default function TOEFLReading() {
  const router = useRouter();
  const [testStarted, setTestStarted] = useState(false);
  const [currentPassage, setCurrentPassage] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(54 * 60); // 54 minutes
  const [showResults, setShowResults] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const timerRef = useRef(null);

  // TOEFL Reading passages and questions
  const passages = [
    {
      id: 1,
      title: "The Industrial Revolution",
      text: `The Industrial Revolution, which began in Britain in the late 18th century, marked a major turning point in human history. It transformed economies that had been based on agriculture and handicrafts into economies based on large-scale industry, mechanized manufacturing, and the factory system. This period saw the introduction of new manufacturing processes, including the transition from hand production methods to machines, new chemical manufacturing and iron production processes, and the increasing use of steam power.

The textile industry was one of the first to undergo industrialization. The invention of the spinning jenny by James Hargreaves in 1764 and the water frame by Richard Arkwright in 1769 revolutionized the production of thread and yarn. These inventions allowed for mass production and significantly reduced the cost of cotton cloth. The power loom, invented by Edmund Cartwright in 1785, further mechanized the weaving process.

The development of the steam engine by James Watt in the 1770s provided a new source of power that could be used in various industries. Unlike water power, which required factories to be located near rivers, steam power allowed factories to be built anywhere. This led to the growth of industrial cities and a massive shift of population from rural areas to urban centers.

The Industrial Revolution had profound social and economic effects. It created a new class of wealthy industrialists and a larger middle class. However, it also led to harsh working conditions for factory workers, including long hours, low wages, and dangerous environments. Child labor was common, and workers had few legal protections. These conditions eventually led to the labor movement and reforms in working conditions.

The revolution also had significant environmental impacts. The burning of coal to power steam engines and factories led to air pollution in industrial cities. The rapid growth of urban areas often outpaced the development of adequate sanitation systems, leading to public health problems.

Despite these challenges, the Industrial Revolution ultimately raised living standards and led to unprecedented economic growth. It laid the foundation for the modern industrial economy and continues to influence how we live and work today.`,
      questions: [
        {
          id: 1,
          type: "multiple-choice",
          question: "According to paragraph 1, what was the primary change brought about by the Industrial Revolution?",
          options: [
            "The introduction of new agricultural techniques",
            "The shift from agriculture-based economies to industrial economies",
            "The development of better handicraft methods",
            "The improvement of chemical manufacturing only"
          ],
          answer: 1
        },
        {
          id: 2,
          type: "multiple-choice",
          question: "The word 'revolutionized' in paragraph 2 is closest in meaning to",
          options: [
            "Slightly modified",
            "Completely transformed",
            "Carefully studied",
            "Gradually changed"
          ],
          answer: 1
        },
        {
          id: 3,
          type: "multiple-choice",
          question: "Why does the author mention that steam power 'allowed factories to be built anywhere'?",
          options: [
            "To explain why water power was no longer used",
            "To show the advantage of steam power over water power",
            "To describe how James Watt invented the steam engine",
            "To illustrate the growth of rural communities"
          ],
          answer: 1
        },
        {
          id: 4,
          type: "insert-text",
          question: "Look at the four squares [■] that indicate where the following sentence could be added to paragraph 4: 'Workers often lived in crowded tenements with poor sanitation.' Where would the sentence best fit?",
          options: [
            "After sentence 1",
            "After sentence 2",
            "After sentence 3",
            "After sentence 4"
          ],
          answer: 2
        },
        {
          id: 5,
          type: "inference",
          question: "What can be inferred from paragraph 5 about the environmental consequences of the Industrial Revolution?",
          options: [
            "They were completely preventable with proper planning",
            "They were not recognized until much later",
            "They resulted from rapid industrialization and urbanization",
            "They affected only rural areas"
          ],
          answer: 2
        },
        {
          id: 6,
          type: "vocabulary",
          question: "The word 'profound' in paragraph 4 is closest in meaning to",
          options: [
            "Temporary",
            "Deep and significant",
            "Obvious",
            "Minimal"
          ],
          answer: 1
        },
        {
          id: 7,
          type: "factual",
          question: "According to the passage, which of the following is true about the textile industry?",
          options: [
            "It was the last industry to be mechanized",
            "It was one of the first industries to undergo industrialization",
            "It relied entirely on water power",
            "It did not use any new inventions"
          ],
          answer: 1
        },
        {
          id: 8,
          type: "negative-factual",
          question: "According to the passage, all of the following were effects of the Industrial Revolution EXCEPT:",
          options: [
            "Creation of a new class of wealthy industrialists",
            "Improvement in working conditions for all workers",
            "Growth of industrial cities",
            "Air pollution in urban areas"
          ],
          answer: 1
        },
        {
          id: 9,
          type: "summary",
          question: "Which of the following best summarizes the main idea of the passage?",
          options: [
            "The Industrial Revolution introduced new machines but had little impact on society",
            "The Industrial Revolution transformed economies and society, bringing both progress and challenges",
            "The Industrial Revolution only affected the textile industry in Britain",
            "The Industrial Revolution solved all economic problems of the time"
          ],
          answer: 1
        },
        {
          id: 10,
          type: "prose-summary",
          question: "An introductory sentence for a brief summary of the passage is provided below. Complete the summary by selecting THREE answer choices that express the most important ideas. (Select 3 answers)",
          instruction: "The Industrial Revolution fundamentally changed human society in multiple ways.",
          options: [
            "New inventions like the spinning jenny and steam engine revolutionized manufacturing processes",
            "James Hargreaves was the most important inventor of the Industrial Revolution",
            "The revolution led to urbanization and the growth of industrial cities",
            "All workers immediately benefited from improved working conditions",
            "The revolution created both economic growth and social challenges, including poor working conditions",
            "Water power was completely replaced by steam power overnight"
          ],
          correctAnswers: [0, 2, 4],
          answer: []
        }
      ]
    },
    {
      id: 2,
      title: "The Formation of the Solar System",
      text: `The solar system formed approximately 4.6 billion years ago from a giant rotating cloud of gas and dust known as the solar nebula. Understanding how this process occurred has been one of the central questions in astronomy and planetary science. The most widely accepted theory is the nebular hypothesis, which was first proposed by Immanuel Kant in 1755 and later refined by Pierre-Simon Laplace.

According to the nebular hypothesis, the solar nebula was initially a cold, diffuse cloud composed primarily of hydrogen and helium, with small amounts of heavier elements. This cloud may have been part of a larger molecular cloud complex. The collapse of the nebula was likely triggered by a nearby supernova explosion, which sent shock waves through the region. These shock waves compressed the nebula, causing it to become gravitationally unstable.

As the nebula collapsed under its own gravity, it began to spin faster due to the conservation of angular momentum. The material in the nebula was pulled toward the center, where it became increasingly dense and hot. Eventually, the temperature and pressure at the core became so high that nuclear fusion began, and the Sun was born. This process is estimated to have taken about 100,000 years.

While the Sun was forming at the center, the remaining material in the nebula formed a flattened, rotating disk around it. Within this disk, particles began to collide and stick together through a process called accretion. Small particles gradually grew into larger bodies called planetesimals, which ranged from one to several kilometers in diameter. These planetesimals continued to collide and merge, eventually forming the planets we see today.

The inner planets—Mercury, Venus, Earth, and Mars—are small and rocky because they formed in the warmer inner regions of the solar nebula, where only materials with high melting points, such as rocks and metals, could exist in solid form. Lighter elements like hydrogen and helium remained in gaseous form and were blown away by the solar wind from the young Sun.

In contrast, the outer planets—Jupiter, Saturn, Uranus, and Neptune—are large gas giants because they formed in the colder outer regions of the nebula. At these greater distances from the Sun, temperatures were low enough for volatile substances like water, ammonia, and methane to condense into ice. These icy materials, combined with captured hydrogen and helium gas, allowed the outer planets to grow much larger than the inner planets.

The formation of the solar system was not without violence. The early solar system was a chaotic place, with numerous collisions between planetesimals and protoplanets. One such collision is believed to have led to the formation of Earth's Moon. According to the giant impact hypothesis, a Mars-sized body called Theia collided with the early Earth about 4.5 billion years ago. The debris from this impact eventually coalesced to form the Moon.`,
      questions: [
        {
          id: 11,
          type: "multiple-choice",
          question: "What is the main purpose of paragraph 1?",
          options: [
            "To describe the composition of the solar nebula",
            "To introduce the topic and the main theory explaining solar system formation",
            "To explain who Immanuel Kant and Pierre-Simon Laplace were",
            "To argue against alternative theories of solar system formation"
          ],
          answer: 1
        },
        {
          id: 12,
          type: "factual",
          question: "According to paragraph 2, what likely triggered the collapse of the solar nebula?",
          options: [
            "The Sun's gravitational pull",
            "A nearby supernova explosion",
            "Extreme temperatures",
            "The rotation of the galaxy"
          ],
          answer: 1
        },
        {
          id: 13,
          type: "vocabulary",
          question: "The word 'diffuse' in paragraph 2 is closest in meaning to",
          options: [
            "Dense and compact",
            "Spread out and scattered",
            "Hot and bright",
            "Heavy and solid"
          ],
          answer: 1
        },
        {
          id: 14,
          type: "inference",
          question: "What can be inferred from paragraph 3 about the formation of the Sun?",
          options: [
            "It took millions of years to complete",
            "It occurred before the nebula collapsed",
            "It was a relatively rapid process in astronomical terms",
            "It did not involve nuclear fusion"
          ],
          answer: 2
        },
        {
          id: 15,
          type: "multiple-choice",
          question: "The word 'accretion' in paragraph 4 refers to",
          options: [
            "The process of particles breaking apart",
            "The gradual growth of bodies through collisions and merging",
            "The rotation of the disk around the Sun",
            "The formation of nuclear fusion"
          ],
          answer: 1
        },
        {
          id: 16,
          type: "factual",
          question: "According to paragraph 5, why are the inner planets rocky?",
          options: [
            "They captured more rocky material from space",
            "They formed where only high-melting-point materials could remain solid",
            "They were closer to other rocky planets",
            "They had stronger gravitational fields"
          ],
          answer: 1
        },
        {
          id: 17,
          type: "comparison",
          question: "How do the outer planets differ from the inner planets?",
          options: [
            "The outer planets are smaller and rockier",
            "The outer planets are larger and composed mainly of gas and ice",
            "The outer planets formed first",
            "The outer planets have no moons"
          ],
          answer: 1
        },
        {
          id: 18,
          type: "reference",
          question: "The word 'volatile' in paragraph 6 is closest in meaning to",
          options: [
            "Easily changing from liquid to gas",
            "Extremely dangerous",
            "Very heavy",
            "Highly radioactive"
          ],
          answer: 0
        },
        {
          id: 19,
          type: "factual",
          question: "According to paragraph 7, how did Earth's Moon form?",
          options: [
            "It was captured from space by Earth's gravity",
            "It formed from debris after a massive collision with Earth",
            "It split off from Earth as the planet rotated",
            "It formed at the same time as Earth from the same material"
          ],
          answer: 1
        },
        {
          id: 20,
          type: "prose-summary",
          question: "Complete the summary by selecting THREE answer choices that express the most important ideas.",
          instruction: "The solar system formed from a collapsing cloud of gas and dust about 4.6 billion years ago.",
          options: [
            "The Sun formed at the center of the nebula when temperatures and pressure became high enough for nuclear fusion",
            "Immanuel Kant was the first person to study the solar system",
            "Planets formed through accretion in a disk of material around the young Sun",
            "All planets in the solar system are exactly the same size",
            "Inner planets are rocky while outer planets are gas giants due to temperature differences in the nebula",
            "The Moon formed instantly when Earth was created"
          ],
          correctAnswers: [0, 2, 4],
          answer: []
        }
      ]
    },
    {
      id: 3,
      title: "Animal Communication",
      text: `Communication among animals takes many forms and serves various functions essential to survival and reproduction. While human language is the most complex communication system known, animals have evolved sophisticated methods of conveying information to members of their own species and sometimes to other species as well. These communication systems range from simple chemical signals to elaborate visual displays and complex vocalizations.

Chemical communication, or the use of pheromones, is widespread in the animal kingdom. Pheromones are chemical substances produced and released by an animal that affect the behavior or physiology of other members of the same species. Insects, in particular, rely heavily on chemical communication. Ants, for example, lay down pheromone trails to guide other colony members to food sources. When a scout ant discovers food, it returns to the nest while depositing a chemical trail. Other ants follow this trail to the food, and they too reinforce the trail with their own pheromones, creating a positive feedback loop.

Visual communication is another important modality, especially among animals with good eyesight. Many animals use body postures, facial expressions, and movements to convey information. The elaborate courtship displays of many bird species are prime examples of visual communication. Male peacocks, for instance, spread their ornate tail feathers in a fan-like display to attract females. The size, symmetry, and color intensity of the display provide females with information about the male's health and genetic quality.

Color changes can also serve as a form of visual communication. Cephalopods, such as octopuses and cuttlefish, are masters of rapid color change. They can alter their appearance in seconds by controlling specialized skin cells called chromatophores. These color changes serve multiple purposes: they can be used for camouflage, to signal mood or intentions to other members of their species, or to startle potential predators.

Acoustic communication, or the use of sound, is perhaps the most familiar form of animal communication to humans. Bird songs are a well-studied example. Male birds often sing to establish territories and attract mates. Each species has its own characteristic song, and some birds can even learn new songs or modify their songs based on what they hear from other birds. This ability to learn vocalizations is relatively rare in the animal kingdom and represents a form of cultural transmission.

Dolphins and whales use complex acoustic signals for communication and echolocation. These marine mammals produce a variety of clicks, whistles, and calls. Some of their vocalizations carry over vast distances in the ocean, allowing individuals to communicate even when they are separated by many kilometers. Research has shown that different dolphin populations have distinct "dialects," suggesting that their communication system has a learned component similar to human language.

Tactile communication, or communication through touch, is important in many social animals. Primates, for example, engage in grooming behaviors that serve both hygienic and social functions. Grooming helps remove parasites and dirt from fur, but it also reinforces social bonds and helps maintain group cohesion. The amount of time individuals spend grooming each other often reflects the strength of their social relationship.

Honeybees have evolved one of the most remarkable communication systems in the animal kingdom: the waggle dance. When a forager bee discovers a rich source of nectar or pollen, it returns to the hive and performs a figure-eight dance on the vertical surface of the honeycomb. The angle of the dance relative to the vertical indicates the direction of the food source relative to the sun, while the duration of the waggle portion of the dance indicates the distance to the food. This symbolic representation of location is considered one of the most sophisticated forms of non-human communication.`,
      questions: [
        {
          id: 21,
          type: "main-idea",
          question: "What is the main purpose of the passage?",
          options: [
            "To argue that animal communication is as complex as human language",
            "To describe various forms and functions of animal communication",
            "To explain why humans cannot understand animal communication",
            "To prove that only mammals can communicate effectively"
          ],
          answer: 1
        },
        {
          id: 22,
          type: "vocabulary",
          question: "The word 'elaborate' in paragraph 1 is closest in meaning to",
          options: [
            "Simple",
            "Detailed and complex",
            "Brief",
            "Confusing"
          ],
          answer: 1
        },
        {
          id: 23,
          type: "factual",
          question: "According to paragraph 2, how do ants use pheromones?",
          options: [
            "To mark their territory against other colonies",
            "To create trails leading to food sources",
            "To communicate with other insect species",
            "To defend against predators"
          ],
          answer: 1
        },
        {
          id: 24,
          type: "inference",
          question: "What can be inferred about the peacock's tail display from paragraph 3?",
          options: [
            "It is used primarily for protection against predators",
            "It serves no practical purpose",
            "It provides females with information to help them choose mates",
            "It is performed only during certain seasons"
          ],
          answer: 2
        },
        {
          id: 25,
          type: "vocabulary",
          question: "The word 'startle' in paragraph 4 is closest in meaning to",
          options: [
            "Attract",
            "Frighten suddenly",
            "Please",
            "Ignore"
          ],
          answer: 1
        },
        {
          id: 26,
          type: "factual",
          question: "According to the passage, what is unique about bird songs?",
          options: [
            "They are identical across all bird species",
            "They cannot be modified once learned",
            "Some birds can learn and modify their songs",
            "They are used only for territorial purposes"
          ],
          answer: 2
        },
        {
          id: 27,
          type: "comparison",
          question: "How is dolphin communication similar to human language?",
          options: [
            "It uses the same grammatical structures",
            "It has learned components and distinct dialects",
            "It can only express simple concepts",
            "It requires writing systems"
          ],
          answer: 1
        },
        {
          id: 28,
          type: "purpose",
          question: "Why does the author mention grooming behavior in primates?",
          options: [
            "To show that primates are cleaner than other animals",
            "To demonstrate how tactile communication serves social functions",
            "To prove that primates are more intelligent than other species",
            "To explain how diseases spread among primates"
          ],
          answer: 1
        },
        {
          id: 29,
          type: "factual",
          question: "According to paragraph 8, what information does the honeybee waggle dance convey?",
          options: [
            "Only the type of food available",
            "Only how much food is available",
            "The direction and distance to food sources",
            "The quality and quantity of the food"
          ],
          answer: 2
        },
        {
          id: 30,
          type: "prose-summary",
          question: "Complete the summary by selecting THREE answer choices that express the most important ideas.",
          instruction: "Animals have evolved diverse communication systems that serve essential survival and reproductive functions.",
          options: [
            "Chemical, visual, acoustic, and tactile communication are major forms used by different animal species",
            "All animals communicate in exactly the same way regardless of species",
            "Specific examples include ant pheromone trails, peacock displays, and honeybee waggle dances",
            "Only primates are capable of any form of communication",
            "Some animal communication systems, like bird songs and dolphin vocalizations, have learned components",
            "Animals never use communication for social bonding"
          ],
          correctAnswers: [0, 2, 4],
          answer: []
        }
      ]
    }
  ];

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

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleMultipleAnswers = (questionId, optionIndex) => {
    const currentAnswers = answers[questionId] || [];
    const newAnswers = currentAnswers.includes(optionIndex)
      ? currentAnswers.filter(idx => idx !== optionIndex)
      : [...currentAnswers, optionIndex];
    
    setAnswers(prev => ({ ...prev, [questionId]: newAnswers }));
  };

  const calculateScore = () => {
    let correct = 0;
    let total = 0;

    passages.forEach(passage => {
      passage.questions.forEach(q => {
        total++;
        if (q.type === 'prose-summary') {
          const userAnswer = answers[q.id] || [];
          const correctAnswer = q.correctAnswers;
          if (userAnswer.length === correctAnswer.length &&
              userAnswer.every(ans => correctAnswer.includes(ans))) {
            correct++;
          }
        } else {
          if (answers[q.id] === q.answer) {
            correct++;
          }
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
      testName: 'TOEFL Reading Section',
      score: toeflScore,
      maxScore: 30,
      duration: Math.floor((54 * 60 - timeRemaining) / 60),
      date: new Date().toISOString(),
      category: 'reading',
      correct,
      total,
      percentage,
      rawScore: `${correct}/${total}`
    });
    localStorage.setItem('simulation_history', JSON.stringify(history));

    setShowResults(true);
  };

  const getScoreLevel = (score) => {
    if (score >= 24) return { label: 'Advanced', color: '#10b981', description: 'Excellent performance' };
    if (score >= 18) return { label: 'High-Intermediate', color: '#22c55e', description: 'Good performance' };
    if (score >= 13) return { label: 'Low-Intermediate', color: '#eab308', description: 'Fair performance' };
    return { label: 'Below Low-Intermediate', color: '#f59e0b', description: 'Needs improvement' };
  };

  // Answer Review Screen
  if (showReview) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', padding: '40px 20px' }}>
        <div style={{ padding: '0 20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ marginBottom: '30px' }}>
              <button
                onClick={() => setShowReview(false)}
                style={{
                  background: '#e5e7eb',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 20px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginBottom: '20px'
                }}
              >
                ← Back to Results
              </button>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                Answer Review
              </h1>
              <p style={{ fontSize: '16px', color: '#6b7280' }}>
                Review all questions and see the correct answers
              </p>
            </div>

            {passages.map((passage, passageIdx) => (
              <div key={passage.id} style={{ marginBottom: '40px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px', paddingBottom: '10px', borderBottom: '2px solid #e5e7eb' }}>
                  Passage {passageIdx + 1}: {passage.title}
                </h2>

                {passage.questions.map((question, qIdx) => {
                  const isCorrect = question.type === 'prose-summary'
                    ? (answers[question.id] || []).length === question.correctAnswers.length &&
                      (answers[question.id] || []).every(ans => question.correctAnswers.includes(ans))
                    : answers[question.id] === question.answer;

                  return (
                    <div key={question.id} style={{
                      background: isCorrect ? '#f0fdf4' : '#fef2f2',
                      border: `2px solid ${isCorrect ? '#86efac' : '#fca5a5'}`,
                      borderRadius: '12px',
                      padding: '25px',
                      marginBottom: '20px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'start', gap: '15px', marginBottom: '15px' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          background: isCorrect ? '#22c55e' : '#ef4444',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px',
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}>
                          {isCorrect ? '✓' : '✗'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>
                            Question {qIdx + 1}
                          </div>
                          <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '10px' }}>
                            {question.question}
                          </div>
                        </div>
                      </div>

                      {question.type === 'prose-summary' ? (
                        <div style={{ marginTop: '15px' }}>
                          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '10px', fontWeight: '600' }}>
                            Your selections:
                          </div>
                          {question.options.map((option, idx) => {
                            const userSelected = (answers[question.id] || []).includes(idx);
                            const shouldBeSelected = question.correctAnswers.includes(idx);
                            
                            return (
                              <div
                                key={idx}
                                style={{
                                  padding: '12px',
                                  marginBottom: '8px',
                                  borderRadius: '8px',
                                  background: shouldBeSelected ? '#dcfce7' : (userSelected ? '#fee2e2' : '#f9fafb'),
                                  border: shouldBeSelected ? '2px solid #22c55e' : (userSelected ? '2px solid #ef4444' : '1px solid #e5e7eb')
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                                  {shouldBeSelected && (
                                    <span style={{ color: '#22c55e', fontWeight: 'bold', fontSize: '18px' }}>✓</span>
                                  )}
                                  {userSelected && !shouldBeSelected && (
                                    <span style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '18px' }}>✗</span>
                                  )}
                                  <div style={{ fontSize: '15px', color: '#1f2937' }}>
                                    {option}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div style={{ marginTop: '15px' }}>
                          <div style={{ marginBottom: '15px' }}>
                            <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px', fontWeight: '600' }}>
                              Your answer:
                            </div>
                            <div style={{
                              padding: '12px',
                              borderRadius: '8px',
                              background: isCorrect ? '#dcfce7' : '#fee2e2',
                              border: `2px solid ${isCorrect ? '#22c55e' : '#ef4444'}`,
                              fontSize: '15px',
                              color: '#1f2937'
                            }}>
                              {answers[question.id] !== undefined ? question.options[answers[question.id]] : 'Not answered'}
                            </div>
                          </div>

                          {!isCorrect && (
                            <div>
                              <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px', fontWeight: '600' }}>
                                Correct answer:
                              </div>
                              <div style={{
                                padding: '12px',
                                borderRadius: '8px',
                                background: '#dcfce7',
                                border: '2px solid #22c55e',
                                fontSize: '15px',
                                color: '#1f2937'
                              }}>
                                {question.options[question.answer]}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}

            <div style={{ display: 'flex', gap: '15px', marginTop: '30px' }}>
              <button
                onClick={() => setShowReview(false)}
                style={{
                  flex: 1,
                  background: 'white',
                  color: '#3b82f6',
                  border: '2px solid #3b82f6',
                  borderRadius: '8px',
                  padding: '14px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Back to Results
              </button>
              <button
                onClick={() => router.push('/simulation')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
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

  // Results Screen
  if (showResults) {
    const { correct, total, percentage } = calculateScore();
    const toeflScore = Math.round((correct / total) * 30);
    const level = getScoreLevel(toeflScore);

    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', padding: '40px 20px' }}>
        <div style={{ padding: '0 20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}>
            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
              <Award style={{ width: '60px', height: '60px', color: level.color, margin: '0 auto 20px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                Test Complete!
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                TOEFL Reading Section Results
              </p>
            </div>

            {/* Score Card */}
            <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '12px', padding: '30px', marginBottom: '30px' }}>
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

            {/* Passage Performance */}
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '20px' }}>
                Performance by Passage
              </h3>
              {passages.map((passage, idx) => {
                const passageCorrect = passage.questions.filter(q => {
                  if (q.type === 'prose-summary') {
                    const userAnswer = answers[q.id] || [];
                    return userAnswer.length === q.correctAnswers.length &&
                           userAnswer.every(ans => q.correctAnswers.includes(ans));
                  }
                  return answers[q.id] === q.answer;
                }).length;
                const passageTotal = passage.questions.length;
                const passagePercent = ((passageCorrect / passageTotal) * 100).toFixed(0);

                return (
                  <div key={passage.id} style={{ background: '#f9fafb', borderRadius: '8px', padding: '20px', marginBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                          Passage {idx + 1}: {passage.title}
                        </div>
                        <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                          {passageCorrect} of {passageTotal} correct ({passagePercent}%)
                        </div>
                      </div>
                      <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#3b82f6' }}>
                        {passagePercent}%
                      </div>
                    </div>
                    <div style={{ marginTop: '10px', background: '#e5e7eb', borderRadius: '8px', height: '8px', overflow: 'hidden' }}>
                      <div style={{ 
                        background: passagePercent >= 70 ? '#10b981' : passagePercent >= 50 ? '#eab308' : '#ef4444',
                        height: '100%',
                        width: `${passagePercent}%`,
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
                  color: '#3b82f6',
                  border: '2px solid #3b82f6',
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
                  background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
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
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', padding: '40px 20px' }}>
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
              <BookOpen style={{ width: '60px', height: '60px', color: '#3b82f6', margin: '0 auto 20px' }} />
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                TOEFL Reading Section
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                3-4 Academic Passages • 30 Questions • 54 Minutes
              </p>
            </div>

            <div style={{ background: '#dbeafe', borderLeft: '4px solid #3b82f6', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <AlertCircle style={{ width: '20px', height: '20px', color: '#3b82f6' }} />
                <strong style={{ color: '#1e40af' }}>Test Instructions</strong>
              </div>
              <ul style={{ marginLeft: '28px', color: '#1e40af', lineHeight: '1.8' }}>
                <li>Read 3 academic passages on various topics</li>
                <li>Answer 10 questions per passage (30 total)</li>
                <li>Question types include: factual, inference, vocabulary, and summary</li>
                <li>You have 54 minutes for the entire section</li>
                <li>You can navigate between passages and questions</li>
                <li>Your score will be on a scale of 0-30</li>
              </ul>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '600', color: '#1f2937', marginBottom: '15px' }}>
                Passages in This Test
              </h3>
              {passages.map((passage, idx) => (
                <div key={passage.id} style={{ background: '#f9fafb', borderRadius: '8px', padding: '15px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937' }}>
                    Passage {idx + 1}: {passage.title}
                  </div>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
                    {passage.questions.length} questions
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setTestStarted(true)}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                padding: '16px',
                fontSize: '18px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px'
              }}
            >
              <Clock style={{ width: '24px', height: '24px' }} />
              Begin Reading Test
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Test Screen
  const passage = passages[currentPassage];
  const question = passage.questions[currentQuestion];

  return (
    <div style={{ minHeight: '100vh', background: '#f3f4f6', padding: '20px' }}>
      <div style={{ padding: '0 20px' }}>
        {/* Header */}
        <div style={{ background: 'white', borderRadius: '12px', padding: '20px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937' }}>
              TOEFL Reading Section
            </div>
            <div style={{ fontSize: '14px', color: '#6b7280', marginTop: '5px' }}>
              Passage {currentPassage + 1} of {passages.length} • Question {currentQuestion + 1} of {passage.questions.length}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock style={{ width: '20px', height: '20px', color: timeRemaining < 300 ? '#dc2626' : '#3b82f6' }} />
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: timeRemaining < 300 ? '#dc2626' : '#1f2937' }}>
                {formatTime(timeRemaining)}
              </span>
            </div>
            <button
              onClick={handleSubmit}
              style={{
                background: '#3b82f6',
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

        {/* Main Content */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          {/* Passage */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', maxHeight: '700px', overflow: 'auto' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#1f2937', marginBottom: '20px' }}>
              {passage.title}
            </h2>
            <div style={{ fontSize: '16px', lineHeight: '1.8', color: '#374151', whiteSpace: 'pre-line' }}>
              {passage.text}
            </div>
          </div>

          {/* Question */}
          <div style={{ background: 'white', borderRadius: '12px', padding: '30px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', maxHeight: '700px', overflow: 'auto' }}>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '10px' }}>
                Question {currentQuestion + 1} of {passage.questions.length}
              </div>
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '15px' }}>
                {question.question}
              </div>
              {question.instruction && (
                <div style={{ fontSize: '14px', color: '#6b7280', fontStyle: 'italic', marginBottom: '15px', padding: '10px', background: '#f0f9ff', borderRadius: '6px' }}>
                  {question.instruction}
                </div>
              )}
            </div>

            {/* Answer Options */}
            <div style={{ marginBottom: '30px' }}>
              {question.type === 'prose-summary' ? (
                // Multi-select for prose summary
                question.options.map((option, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleMultipleAnswers(question.id, idx)}
                    style={{
                      padding: '15px',
                      marginBottom: '10px',
                      borderRadius: '8px',
                      border: (answers[question.id] || []).includes(idx) ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                      background: (answers[question.id] || []).includes(idx) ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '4px',
                        border: '2px solid ' + ((answers[question.id] || []).includes(idx) ? '#3b82f6' : '#d1d5db'),
                        background: (answers[question.id] || []).includes(idx) ? '#3b82f6' : 'white',
                        flexShrink: 0,
                        marginTop: '2px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {(answers[question.id] || []).includes(idx) && (
                          <span style={{ color: 'white', fontSize: '14px' }}>✓</span>
                        )}
                      </div>
                      <div style={{ fontSize: '15px', color: '#1f2937', lineHeight: '1.6' }}>
                        {option}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                // Single select
                question.options.map((option, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleAnswerSelect(question.id, idx)}
                    style={{
                      padding: '15px',
                      marginBottom: '10px',
                      borderRadius: '8px',
                      border: answers[question.id] === idx ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                      background: answers[question.id] === idx ? '#eff6ff' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: '2px solid ' + (answers[question.id] === idx ? '#3b82f6' : '#d1d5db'),
                        flexShrink: 0,
                        marginTop: '2px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {answers[question.id] === idx && (
                          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6' }} />
                        )}
                      </div>
                      <div style={{ fontSize: '15px', color: '#1f2937', lineHeight: '1.6' }}>
                        {option}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Navigation */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => {
                  if (currentQuestion > 0) {
                    setCurrentQuestion(prev => prev - 1);
                  } else if (currentPassage > 0) {
                    setCurrentPassage(prev => prev - 1);
                    setCurrentQuestion(passages[currentPassage - 1].questions.length - 1);
                  }
                }}
                disabled={currentPassage === 0 && currentQuestion === 0}
                style={{
                  flex: 1,
                  background: 'white',
                  color: '#3b82f6',
                  border: '2px solid #3b82f6',
                  borderRadius: '8px',
                  padding: '12px',
                  fontWeight: '600',
                  cursor: currentPassage === 0 && currentQuestion === 0 ? 'not-allowed' : 'pointer',
                  opacity: currentPassage === 0 && currentQuestion === 0 ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <ChevronLeft style={{ width: '20px', height: '20px' }} />
                Previous
              </button>
              <button
                onClick={() => {
                  if (currentQuestion < passage.questions.length - 1) {
                    setCurrentQuestion(prev => prev + 1);
                  } else if (currentPassage < passages.length - 1) {
                    setCurrentPassage(prev => prev + 1);
                    setCurrentQuestion(0);
                  }
                }}
                disabled={currentPassage === passages.length - 1 && currentQuestion === passage.questions.length - 1}
                style={{
                  flex: 1,
                  background: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px',
                  fontWeight: '600',
                  cursor: currentPassage === passages.length - 1 && currentQuestion === passage.questions.length - 1 ? 'not-allowed' : 'pointer',
                  opacity: currentPassage === passages.length - 1 && currentQuestion === passage.questions.length - 1 ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                Next
                <ChevronRight style={{ width: '20px', height: '20px' }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}