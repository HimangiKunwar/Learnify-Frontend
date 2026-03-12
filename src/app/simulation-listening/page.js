'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Headphones, Clock, Award, Home, Play, Pause, RotateCcw, Volume2, AlertCircle, CheckCircle, Loader, BookOpen } from 'lucide-react';

export default function ILETSListening() {
  const router = useRouter();
  const [testStarted, setTestStarted] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(90 * 60); // 90 minutes for 52 questions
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

  // ILETS Listening Test Structure - 52 Questions Total
  const sections = [
    {
      id: 1,
      type: 'conversation',
      title: 'Conversation 1: Student and Housing Office',
      description: 'A student inquires about on-campus housing options',
      voice: 'nova',
      script: `Student: Hi, I'm here to ask about housing options for next semester. I'm currently living off-campus, but I'd like to move back to campus housing.

Housing Officer: Sure, I can help with that. What type of accommodation are you looking for?

Student: Well, I'm a junior now, so I'm hoping for a single room in one of the newer residence halls if possible.

Housing Officer: Okay, let me check our availability. The problem is that most single rooms are reserved for seniors, and we have a waiting list. However, we do have some double rooms available in Henderson Hall and Taylor Hall. Both are quite nice facilities built just three years ago.

Student: I see. What's the difference between those two halls?

Housing Officer: Henderson Hall is closer to the main campus, about a five-minute walk to most academic buildings. It has a dining hall on the first floor, so that's very convenient. Taylor Hall is a bit further away, maybe ten minutes, but it's right next to the new recreation center and library annex. Both have study lounges, laundry facilities, and kitchenettes on each floor.

Student: What about the cost difference?

Housing Officer: Henderson is slightly more expensive because of the location and dining hall access. It's fifteen hundred dollars per semester, while Taylor is thirteen hundred. Both require a two-hundred-dollar security deposit.

Student: Hmm, that's more than I'm paying now for my apartment, which is nine hundred a month.

Housing Officer: Yes, but remember that on-campus housing includes utilities, internet, and you're much closer to everything. Plus, there's a meal plan option that could save you money on groceries.

Student: That's true. What's the deadline to apply?

Housing Officer: For spring semester, we need applications by November fifteenth, which is three weeks from now. I should mention that if you apply now, you'll have priority over students applying later. We also have a roommate matching service if you want to find someone compatible.

Student: One more question - are pets allowed?

Housing Officer: Unfortunately, no. The only exception is for registered service animals. However, we do allow fish in tanks smaller than ten gallons.

Student: Okay, I think I'll apply for Taylor Hall then. The recreation center access would be great since I work out regularly.

Housing Officer: Excellent choice. Here's the application form and information packet. You can submit it online or bring it back to this office.`,
      questions: [
        {
          id: 1,
          question: "Why does the student visit the housing office?",
          options: [
            "To complain about her current housing situation",
            "To inquire about moving into on-campus housing",
            "To pay her housing deposit",
            "To report a maintenance issue"
          ],
          answer: 1
        },
        {
          id: 2,
          question: "What is the student's current academic year?",
          options: [
            "Freshman",
            "Sophomore",
            "Junior",
            "Senior"
          ],
          answer: 2
        },
        {
          id: 3,
          question: "Why might the student not get a single room?",
          options: [
            "They are too expensive",
            "They are mainly reserved for seniors",
            "They are all occupied",
            "She doesn't meet the GPA requirement"
          ],
          answer: 1
        },
        {
          id: 4,
          question: "What is an advantage of Henderson Hall?",
          options: [
            "It is closer to the recreation center",
            "It costs less than Taylor Hall",
            "It has a dining hall on-site",
            "It offers single rooms"
          ],
          answer: 2
        },
        {
          id: 5,
          question: "How much does Taylor Hall cost per semester?",
          options: [
            "Nine hundred dollars",
            "Thirteen hundred dollars",
            "Fifteen hundred dollars",
            "Two hundred dollars"
          ],
          answer: 1
        },
        {
          id: 6,
          question: "What is included in the on-campus housing fee?",
          options: [
            "Utilities and internet only",
            "Meal plan only",
            "Utilities, internet, and proximity to campus",
            "Parking and meal plan"
          ],
          answer: 2
        },
        {
          id: 7,
          question: "When is the application deadline?",
          options: [
            "In three weeks",
            "November first",
            "Next semester",
            "The end of the month"
          ],
          answer: 0
        },
        {
          id: 8,
          question: "What does the housing officer say about pets?",
          options: [
            "All pets are allowed",
            "Only cats and dogs are allowed",
            "Only service animals and small fish are allowed",
            "No animals of any kind are permitted"
          ],
          answer: 2
        },
        {
          id: 9,
          question: "Which hall does the student decide to choose?",
          options: [
            "Henderson Hall",
            "Taylor Hall",
            "She hasn't decided yet",
            "Neither option"
          ],
          answer: 1
        },
        {
          id: 10,
          question: "What can be inferred about applying early?",
          options: [
            "It guarantees a single room",
            "It reduces the housing cost",
            "It gives the student priority in room selection",
            "It is required for all students"
          ],
          answer: 2
        }
      ]
    },
    {
      id: 2,
      type: 'lecture',
      title: 'Lecture 1: Psychology - Memory and Learning',
      description: 'A professor discusses different types of memory and learning strategies',
      voice: 'onyx',
      script: `Professor: Good morning, class. Today we'll explore human memory and its connection to learning. Memory isn't one thing - it's a complex system with three main types: sensory memory, short-term memory, and long-term memory.

Sensory memory is brief, holding information for less than one second for visual data and three to four seconds for sounds. This is why you can recall what someone just said even if you weren't fully paying attention.

Short-term memory, or working memory, is where you actively process information. George Miller discovered it can hold about seven items, plus or minus two. That's why phone numbers are seven digits. This mental workspace helps you decide what information to keep or discard.

Long-term memory has virtually unlimited capacity and can store information for years or even a lifetime. However, getting information into long-term memory requires effort through a process called encoding.

So how do we encode effectively? One powerful technique is elaborative rehearsal - connecting new information to things you already know. For example, when learning about the French Revolution, connect dates to causes, effects, and other historical events you know.

The spacing effect is crucial. Research shows distributed practice over days or weeks beats cramming. Spaced study sessions give your brain time to consolidate memories.

The testing effect might surprise you. Retrieving information actually strengthens memory. Students who test themselves remember more than those who just reread notes.

Chunking helps overcome short-term memory limits. The sequence 149217761945 seems impossible to remember, but chunk it as 1492, 1776, 1945 and it becomes manageable.

Finally, context matters. Memory is associative - information is stored with its learning context. Being in the same room where you learned something can trigger recall.

These principles have practical applications. Engage actively with material, test yourself regularly, space out sessions, and connect new information to existing knowledge.`,
      questions: [
        {
          id: 11,
          question: "What is the main purpose of this lecture?",
          options: [
            "To critique current teaching methods",
            "To explain memory types and effective learning strategies",
            "To discuss George Miller's research exclusively",
            "To compare human and computer memory"
          ],
          answer: 1
        },
        {
          id: 12,
          question: "According to the lecture, how long does sensory memory typically last for visual information?",
          options: [
            "Less than one second",
            "Three to four seconds",
            "About seven seconds",
            "Several minutes"
          ],
          answer: 0
        },
        {
          id: 13,
          question: "What did George Miller propose about short-term memory capacity?",
          options: [
            "It can hold unlimited information",
            "It can hold about seven items, plus or minus two",
            "It lasts for several minutes",
            "It is the same as long-term memory"
          ],
          answer: 1
        },
        {
          id: 14,
          question: "Why does the professor mention phone numbers?",
          options: [
            "To show how technology affects memory",
            "To illustrate the capacity limits of short-term memory",
            "To explain why phones were invented",
            "To criticize modern communication"
          ],
          answer: 1
        },
        {
          id: 15,
          question: "What is elaborative rehearsal?",
          options: [
            "Repeating information multiple times",
            "Connecting new information to existing knowledge",
            "Studying right before an exam",
            "Memorizing without understanding"
          ],
          answer: 1
        },
        {
          id: 16,
          question: "What is the spacing effect?",
          options: [
            "Studying in a spacious room improves memory",
            "Distributed practice over time is more effective than cramming",
            "Leaving spaces in notes helps retention",
            "Physical space affects memory capacity"
          ],
          answer: 1
        },
        {
          id: 17,
          question: "According to the lecture, what is surprising about the testing effect?",
          options: [
            "Tests are not useful for learning",
            "Retrieving information strengthens memory",
            "Tests only measure knowledge, not enhance it",
            "Students perform worse after testing"
          ],
          answer: 1
        },
        {
          id: 18,
          question: "What example does the professor give to illustrate chunking?",
          options: [
            "Phone numbers",
            "Grocery lists",
            "The sequence 149217761945 grouped as historical dates",
            "French Revolution dates"
          ],
          answer: 2
        },
        {
          id: 19,
          question: "Why does the professor mention context in relation to memory?",
          options: [
            "To explain why students should always study in the same location",
            "To show that memory is associative and context-dependent",
            "To argue that context doesn't matter for learning",
            "To discuss environmental psychology"
          ],
          answer: 1
        },
        {
          id: 20,
          question: "What does the professor imply about passive reading?",
          options: [
            "It is the most effective study method",
            "It should be replaced with active engagement strategies",
            "It works well for all students",
            "It is necessary before testing"
          ],
          answer: 1
        },
        {
          id: 21,
          question: "Which of the following is NOT mentioned as an effective learning strategy?",
          options: [
            "Self-testing",
            "Spacing out study sessions",
            "Connecting information to prior knowledge",
            "Studying while listening to loud music"
          ],
          answer: 3
        },
        {
          id: 22,
          question: "What can be inferred about long-term memory?",
          options: [
            "It has limited capacity like short-term memory",
            "It requires no effort to store information",
            "It can store information indefinitely if properly encoded",
            "It is less important than short-term memory"
          ],
          answer: 2
        }
      ]
    },
    {
      id: 3,
      type: 'conversation',
      title: 'Conversation 2: Student and Library Staff',
      description: 'A student seeks help with research resources at the library',
      voice: 'alloy',
      script: `Student: Excuse me, I'm working on a research paper for my American History class, and I'm having trouble finding appropriate sources.

Librarian: I'd be happy to help. What's your paper topic?

Student: It's about the women's suffrage movement in the early 20th century, specifically between 1900 and 1920. My professor wants us to use a mix of primary and secondary sources, but I'm not entirely sure what qualifies as a primary source for this topic.

Librarian: Great question. For your topic, primary sources would be documents created during that time period by people who were directly involved. This could include speeches by suffragettes, newspaper articles from that era, personal letters, photographs, or government documents like census records or legislation.

Student: Oh, I see. So the history books written about the movement would be secondary sources?

Librarian: Exactly. Secondary sources analyze and interpret primary sources. Both are valuable, but they serve different purposes in your research. Now, let me show you some resources. Have you used our digital archives?

Student: No, I didn't know we had those.

Librarian: We have several excellent databases. The Library of Congress has an amazing collection of digitized primary sources, including photographs and documents from the suffrage movement. We also subscribe to JSTOR, which has thousands of scholarly articles - those would be secondary sources. And ProQuest Historical Newspapers lets you search newspapers from the 1800s and 1900s.

Student: That sounds perfect! How do I access these?

Librarian: You'll need to go through the library website and log in with your student ID. I can give you a quick tutorial right now if you have time, or we offer research skills workshops every Thursday afternoon in Room 204. The next one is this coming Thursday at three p.m.

Student: The workshop sounds useful. What else does it cover?

Librarian: It covers effective search strategies, how to evaluate sources for credibility, proper citation formats - both MLA and APA - and how to avoid plagiarism. It's about ninety minutes and very practical. Many students find it helpful, especially for major research projects.

Student: I'll definitely try to make it. One more thing - are there physical materials I should look at? Like books or original documents?

Librarian: Absolutely. Our third floor has an entire section on American history, call numbers 973 through 975. For women's history specifically, check the 305.4 section. We also have a special collections room with some original materials, but you need to make an appointment to access those. They're fragile, so we have specific handling procedures.

Student: How do I make an appointment for the special collections?

Librarian: Just email specialcollections@university.edu with your name, student ID, and what you're researching. They usually respond within twenty-four hours. I should mention that you can't check out materials from special collections, but you can photograph them or take notes.

Student: This has been so helpful. Thank you!

Librarian: You're welcome. And remember, if you get stuck at any point, we have reference librarians available every day from nine a.m. to eight p.m. You can stop by the reference desk or chat with us online through the library website. Good luck with your paper!`,
      questions: [
        {
          id: 23,
          question: "Why does the student go to the library?",
          options: [
            "To check out books for recreational reading",
            "To get help finding sources for a research paper",
            "To return overdue materials",
            "To attend a workshop"
          ],
          answer: 1
        },
        {
          id: 24,
          question: "What is the student's paper topic?",
          options: [
            "The American Civil War",
            "20th century voting rights",
            "The women's suffrage movement from 1900-1920",
            "Primary source research methods"
          ],
          answer: 2
        },
        {
          id: 25,
          question: "According to the librarian, which of these is a primary source?",
          options: [
            "A modern history textbook",
            "A scholarly article analyzing the movement",
            "A speech given by a suffragette in 1915",
            "A documentary made in 2020"
          ],
          answer: 2
        },
        {
          id: 26,
          question: "What does JSTOR primarily contain?",
          options: [
            "Primary source documents",
            "Scholarly articles (secondary sources)",
            "Historical newspapers",
            "Library of Congress photographs"
          ],
          answer: 1
        },
        {
          id: 27,
          question: "When is the next research skills workshop?",
          options: [
            "Every day at nine a.m.",
            "This coming Thursday at three p.m.",
            "Within twenty-four hours",
            "Ninety minutes from now"
          ],
          answer: 1
        },
        {
          id: 28,
          question: "What topics does the workshop NOT cover?",
          options: [
            "Effective search strategies",
            "Proper citation formats",
            "How to avoid plagiarism",
            "Creative writing techniques"
          ],
          answer: 3
        },
        {
          id: 29,
          question: "Where can the student find books on women's history?",
          options: [
            "Call numbers 973-975",
            "Section 305.4",
            "The special collections room",
            "Room 204"
          ],
          answer: 1
        },
        {
          id: 30,
          question: "What must the student do to access special collections?",
          options: [
            "Pay a fee",
            "Attend the workshop first",
            "Make an appointment via email",
            "Bring their own camera"
          ],
          answer: 2
        },
        {
          id: 31,
          question: "What restriction applies to special collections materials?",
          options: [
            "They cannot be photographed",
            "They cannot be checked out",
            "They cannot be viewed by students",
            "They require professor approval"
          ],
          answer: 1
        },
        {
          id: 32,
          question: "What are the reference desk hours?",
          options: [
            "Twenty-four hours",
            "Nine a.m. to five p.m.",
            "Nine a.m. to eight p.m.",
            "Ninety minutes daily"
          ],
          answer: 2
        }
      ]
    },
    {
      id: 4,
      type: 'lecture',
      title: 'Lecture 2: Environmental Science - Climate Change Impacts',
      description: 'A professor discusses the effects of climate change on ecosystems',
      voice: 'echo',
      script: `Professor: Good afternoon. Today we'll discuss climate change impacts on ecosystems. While Earth's climate has always fluctuated naturally, current rapid warming is unprecedented and primarily caused by human activities - especially greenhouse gas emissions like carbon dioxide and methane.

Global temperatures have risen by approximately 1.1 degrees Celsius since pre-industrial times. You might think one degree isn't significant, but even small increases create dramatic cascading effects throughout ecosystems.

Consider coral reefs - biodiversity hotspots sometimes called rainforests of the sea. Coral exists in symbiosis with zooxanthellae algae. These algae live in coral tissue, providing nutrients through photosynthesis while receiving protection. However, when water temperatures rise just one to two degrees above normal for extended periods, coral becomes stressed and expels the algae. This is coral bleaching. Without algae, coral loses its food source and color, appearing white. If conditions don't improve quickly, the coral dies.

The scale is staggering. The Great Barrier Reef, spanning over 2,300 kilometers, experienced massive bleaching in 2016, 2017, and 2020. This ecosystem supports thousands of species but has been severely damaged in just a few years. Models suggest that if temperatures rise by two degrees Celsius, we could lose 99 percent of the world's coral reefs.

Now let's discuss the Arctic, which is warming at twice the global average rate - a phenomenon called Arctic amplification. Sea ice has declined by about 13 percent per decade since the late 1970s. This affects species like polar bears, which depend on sea ice platforms for hunting seals.

The impacts extend beyond individual species. Melting ice contributes to feedback loops. Ice and snow reflect about 80 percent of solar radiation - this is called albedo. Dark ocean water absorbs about 90 percent of solar radiation. As ice melts and exposes more dark water, more heat is absorbed, causing more warming and more melting. It's self-reinforcing.

Additionally, Arctic permafrost stores enormous carbon amounts - about 1,600 billion tons, nearly twice what's currently in the atmosphere. As permafrost thaws, this carbon is released as CO2 and methane, further accelerating climate change.

Understanding these impacts is crucial for addressing them. Next class, we'll examine case studies of communities adapting to these changes.`,
      questions: [
        {
          id: 33,
          question: "What is the main purpose of this lecture?",
          options: [
            "To deny that climate change exists",
            "To discuss specific impacts of climate change on ecosystems",
            "To focus only on coral reef bleaching",
            "To explain weather patterns"
          ],
          answer: 1
        },
        {
          id: 34,
          question: "How much have global average temperatures risen since pre-industrial times?",
          options: [
            "0.5 degrees Celsius",
            "1.1 degrees Celsius",
            "2.0 degrees Celsius",
            "3.0 degrees Celsius"
          ],
          answer: 1
        },
        {
          id: 35,
          question: "What is coral bleaching?",
          options: [
            "When coral changes color naturally",
            "When coral grows too quickly",
            "When coral expels algae due to stress from high temperatures",
            "When coral is damaged by pollution"
          ],
          answer: 2
        },
        {
          id: 36,
          question: "What symbiotic relationship does the professor describe?",
          options: [
            "Coral and fish",
            "Coral and zooxanthellae algae",
            "Polar bears and seals",
            "Trees and birds"
          ],
          answer: 1
        },
        {
          id: 37,
          question: "According to the lecture, what percentage of coral reefs could be lost if temperatures rise by 2 degrees Celsius?",
          options: [
            "Fifty percent",
            "Seventy-five percent",
            "Ninety percent",
            "Ninety-nine percent"
          ],
          answer: 3
        },
        {
          id: 38,
          question: "When did the Great Barrier Reef experience massive bleaching events?",
          options: [
            "2010, 2011, and 2012",
            "2013, 2014, and 2015",
            "2016, 2017, and 2020",
            "2018, 2019, and 2021"
          ],
          answer: 2
        },
        {
          id: 39,
          question: "How long does the Great Barrier Reef span?",
          options: [
            "Over 1,000 kilometers",
            "Over 1,500 kilometers",
            "Over 2,000 kilometers",
            "Over 2,300 kilometers"
          ],
          answer: 3
        },
        {
          id: 40,
          question: "What do zooxanthellae provide to coral?",
          options: [
            "Protection only",
            "Color only",
            "Nutrients through photosynthesis",
            "Structural support"
          ],
          answer: 2
        },
        {
          id: 41,
          question: "Why does the professor mention 'one degree'?",
          options: [
            "To show that small temperature changes don't matter",
            "To illustrate that even small increases can have dramatic effects",
            "To compare Celsius and Fahrenheit",
            "To discuss seasonal variations"
          ],
          answer: 1
        },
        {
          id: 42,
          question: "What happens to coral after it expels algae?",
          options: [
            "It immediately recovers",
            "It becomes stronger",
            "It loses its primary food source and may die",
            "It attracts more fish"
          ],
          answer: 2
        },
        {
          id: 43,
          question: "What does the professor mean by calling coral reefs 'rainforests of the sea'?",
          options: [
            "They are wet environments",
            "They have trees growing in them",
            "They are biodiversity hotspots",
            "They produce oxygen"
          ],
          answer: 2
        },
        {
          id: 44,
          question: "According to the lecture, what is the primary cause of current climate change?",
          options: [
            "Natural climate cycles",
            "Volcanic activity",
            "Human activities and greenhouse gas emissions",
            "Solar radiation changes"
          ],
          answer: 2
        },
        {
          id: 45,
          question: "What does 'unprecedented' mean in the context of the lecture?",
          options: [
            "Predicted in advance",
            "Never experienced or done before",
            "Happening slowly",
            "Reversible"
          ],
          answer: 1
        },
        {
          id: 46,
          question: "What is the relationship between temperature increase and coral stress?",
          options: [
            "Temperature has no effect on coral",
            "Only extremely high temperatures affect coral",
            "A rise of just 1-2 degrees above normal can cause stress",
            "Coral prefers warmer temperatures"
          ],
          answer: 2
        },
        {
          id: 47,
          question: "What can be inferred about the urgency of addressing climate change?",
          options: [
            "It can wait several decades",
            "It is not a serious issue",
            "Immediate action is needed to prevent severe ecosystem loss",
            "Only certain ecosystems are affected"
          ],
          answer: 2
        },
        {
          id: 48,
          question: "What does the professor mean by 'cascading effects'?",
          options: [
            "Waterfalls in ecosystems",
            "A series of interconnected consequences",
            "Single isolated impacts",
            "Effects that disappear quickly"
          ],
          answer: 1
        },
        {
          id: 49,
          question: "Why might coral appear white during bleaching?",
          options: [
            "It is covered in salt",
            "It produces white pigment",
            "It loses the colorful algae that normally lives in it",
            "It is dying and turning to bone"
          ],
          answer: 2
        },
        {
          id: 50,
          question: "What type of data does the professor say is 'unequivocal'?",
          options: [
            "Data about coral species",
            "Data about global temperature rise",
            "Data about ocean depth",
            "Data about fish populations"
          ],
          answer: 1
        },
        {
          id: 51,
          question: "Which greenhouse gases does the professor mention?",
          options: [
            "Oxygen and nitrogen",
            "Hydrogen and helium",
            "Carbon dioxide and methane",
            "Ozone and argon"
          ],
          answer: 2
        },
        {
          id: 52,
          question: "What does the professor imply about the rate of current warming?",
          options: [
            "It is slower than natural climate changes in the past",
            "It is normal and expected",
            "It is faster than natural climate variations",
            "It cannot be measured accurately"
          ],
          answer: 2
        }
      ]
    }
  ];

  // Calculate total questions
  const totalQuestions = sections.reduce((sum, section) => sum + section.questions.length, 0);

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
    console.log(`Selecting answer for question ${questionId}: ${value}`);
    setAnswers(prev => {
      const newAnswers = { ...prev, [questionId]: value };
      console.log('Updated answers state:', newAnswers);
      return newAnswers;
    });
  };

  const calculateScore = () => {
    let correct = 0;
    let total = 0;

    sections.forEach(section => {
      section.questions.forEach(q => {
        total++;
        const userAnswer = answers[q.id];
        console.log(`Question ${q.id}: User answered ${userAnswer}, Correct answer is ${q.answer}`);
        if (userAnswer !== undefined && userAnswer !== null && userAnswer === q.answer) {
          correct++;
        }
      });
    });

    console.log('Final score calculation:', { correct, total, answers });
    return { correct, total, percentage: ((correct / total) * 100).toFixed(1) };
  };

  const handleSubmit = () => {
    clearInterval(timerRef.current);
    const { correct, total, percentage } = calculateScore();
    
    // Convert to ILETS score (0-30)
    const ieltsScore = Math.round((correct / total) * 30);

    // Save to localStorage
    const history = JSON.parse(localStorage.getItem('simulation_history') || '[]');
    history.push({
      id: `sim-${Date.now()}`,
      examType: 'ielts',
      testName: 'ILETS Listening Section',
      score: ieltsScore,
      maxScore: 30,
      duration: Math.floor((90 * 60 - timeRemaining) / 60),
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
    const ieltsScore = Math.round((correct / total) * 30);
    const level = getScoreLevel(ieltsScore);

    // Review Screen
    if (showReview) {
      return (
        <div style={{ minHeight: '100vh', background: '#f3f4f6', padding: '40px 20px' }}>
          <div style={{ padding: '0 20px' }}>
            <button
              onClick={() => setShowReview(false)}
              style={{
                background: 'white',
                border: '2px solid #06b6d4',
                borderRadius: '8px',
                padding: '10px 20px',
                color: '#06b6d4',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                marginBottom: '20px'
              }}
            >
              ← Back to Results
            </button>

            <div style={{ background: 'white', borderRadius: '16px', padding: '40px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                Answer Review
              </h1>
              <p style={{ fontSize: '16px', color: '#6b7280', marginBottom: '20px' }}>
                Review your answers for all {total} questions
              </p>
              <div style={{ display: 'flex', gap: '20px', padding: '15px', background: '#f9fafb', borderRadius: '8px' }}>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>Correct</div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10b981' }}>{correct}</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>Incorrect</div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#ef4444' }}>{total - correct}</div>
                </div>
                <div style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '5px' }}>Score</div>
                  <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#06b6d4' }}>{ieltsScore}/30</div>
                </div>
              </div>
            </div>

            {sections.map((section, sectionIdx) => (
              <div key={section.id} style={{ background: 'white', borderRadius: '12px', padding: '30px', marginBottom: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', marginBottom: '10px' }}>
                  {section.title}
                </h2>
                <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '20px' }}>
                  {section.description}
                </p>

                {section.questions.map((question, qIdx) => {
                  const userAnswer = answers[question.id];
                  const isCorrect = userAnswer !== undefined && userAnswer !== null && userAnswer === question.answer;
                  
                  return (
                    <div key={question.id} style={{ 
                      marginBottom: '25px', 
                      paddingBottom: '25px', 
                      borderBottom: qIdx < section.questions.length - 1 ? '1px solid #e5e7eb' : 'none' 
                    }}>
                      <div style={{ display: 'flex', alignItems: 'start', gap: '10px', marginBottom: '15px' }}>
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: isCorrect ? '#10b981' : '#ef4444',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '14px',
                          fontWeight: 'bold',
                          flexShrink: 0
                        }}>
                          {isCorrect ? '✓' : '✗'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '16px', fontWeight: '600', color: '#1f2937', marginBottom: '10px' }}>
                            Question {qIdx + 1}: {question.question}
                          </div>
                          
                          {question.options.map((option, optIdx) => {
                            const isUserAnswer = userAnswer === optIdx;
                            const isCorrectAnswer = question.answer === optIdx;
                            
                            let backgroundColor = 'white';
                            let borderColor = '#e5e7eb';
                            let textColor = '#1f2937';
                            
                            if (isCorrectAnswer) {
                              backgroundColor = '#d1fae5';
                              borderColor = '#10b981';
                              textColor = '#065f46';
                            } else if (isUserAnswer && !isCorrect) {
                              backgroundColor = '#fee2e2';
                              borderColor = '#ef4444';
                              textColor = '#991b1b';
                            }
                            
                            return (
                              <div
                                key={optIdx}
                                style={{
                                  padding: '12px 15px',
                                  marginBottom: '8px',
                                  borderRadius: '8px',
                                  border: `2px solid ${borderColor}`,
                                  background: backgroundColor,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '10px'
                                }}
                              >
                                <div style={{
                                  width: '20px',
                                  height: '20px',
                                  borderRadius: '50%',
                                  border: `2px solid ${borderColor}`,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0
                                }}>
                                  {isCorrectAnswer && (
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} />
                                  )}
                                  {isUserAnswer && !isCorrectAnswer && (
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} />
                                  )}
                                </div>
                                <div style={{ flex: 1, fontSize: '14px', color: textColor, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span>{option}</span>
                                  {isCorrectAnswer && (
                                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#10b981' }}>
                                      ✓ Correct Answer
                                    </span>
                                  )}
                                  {isUserAnswer && !isCorrectAnswer && (
                                    <span style={{ fontSize: '12px', fontWeight: '600', color: '#ef4444' }}>
                                      ✗ Your Answer
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          
                          {(userAnswer === undefined || userAnswer === null) && (
                            <div style={{ 
                              padding: '10px', 
                              background: '#fef3c7', 
                              borderRadius: '6px', 
                              fontSize: '13px', 
                              color: '#92400e',
                              marginTop: '10px'
                            }}>
                              ⚠️ You didn't answer this question
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}

            <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
              <button
                onClick={() => setShowReview(false)}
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
                Back to Results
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
      );
    }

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
                ILETS Listening Section Results
              </p>
            </div>

            {/* Score Card */}
            <div style={{ background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)', borderRadius: '12px', padding: '30px', marginBottom: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ color: 'white', fontSize: '16px', marginBottom: '10px', opacity: 0.9 }}>
                    ILETS Score
                  </div>
                  <div style={{ color: 'white', fontSize: '64px', fontWeight: 'bold' }}>
                    {ieltsScore}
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
                ILETS Listening Section
              </h1>
              <p style={{ fontSize: '18px', color: '#6b7280' }}>
                AI-Generated Speech • 4 Sections • {totalQuestions} Questions • 90 Minutes
              </p>
            </div>

            <div style={{ background: '#cffafe', borderLeft: '4px solid #06b6d4', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <AlertCircle style={{ width: '20px', height: '20px', color: '#06b6d4' }} />
                <strong style={{ color: '#164e63' }}>Test Instructions</strong>
              </div>
              <ul style={{ marginLeft: '28px', color: '#164e63', lineHeight: '1.8' }}>
                <li>Listen to 2 conversations and 2 academic lectures with real AI-generated speech</li>
                <li>Answer multiple-choice questions per audio clip ({totalQuestions} total)</li>
                <li>You can replay each audio as many times as needed</li>
                <li>Take notes while listening (recommended)</li>
                <li>You have 90 minutes for the entire section</li>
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
              ILETS Listening Section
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
            {/* Debug Panel - Remove this after testing */}
            <div style={{ 
              background: '#f3f4f6', 
              padding: '10px', 
              borderRadius: '6px', 
              marginBottom: '20px',
              fontSize: '12px',
              color: '#6b7280'
            }}>
              <strong>Debug Info:</strong><br/>
              Question ID: {question.id}<br/>
              Selected Answer: {answers[question.id] !== undefined ? answers[question.id] : 'None'}<br/>
              Correct Answer: {question.answer}<br/>
              Total Answers: {Object.keys(answers).length}
            </div>
            <div style={{ marginBottom: '20px' }}>
              <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '10px' }}>
                Question {currentQuestion + 1} of {section.questions.length}
              </div>
              <div style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', marginBottom: '15px' }}>
                {question.question}
              </div>
              {answers[question.id] !== undefined && (
                <div style={{ 
                  padding: '8px 12px', 
                  background: '#ecfdf5', 
                  borderRadius: '6px', 
                  fontSize: '13px', 
                  color: '#065f46',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <CheckCircle style={{ width: '16px', height: '16px' }} />
                  Answer selected: {question.options[answers[question.id]]}
                </div>
              )}
            </div>

            {/* Answer Options */}
            <div style={{ marginBottom: '30px' }}>
              {question.options.map((option, idx) => {
                const isSelected = answers[question.id] === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => handleAnswerSelect(question.id, idx)}
                    style={{
                      padding: '15px',
                      marginBottom: '10px',
                      borderRadius: '8px',
                      border: isSelected ? '2px solid #06b6d4' : '2px solid #e5e7eb',
                      background: isSelected ? '#cffafe' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      transform: isSelected ? 'scale(1.02)' : 'scale(1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                      <div style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: '2px solid ' + (isSelected ? '#06b6d4' : '#d1d5db'),
                        flexShrink: 0,
                        marginTop: '2px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        {isSelected && (
                          <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#06b6d4' }} />
                        )}
                      </div>
                      <div style={{ fontSize: '15px', color: '#1f2937', lineHeight: '1.6' }}>
                        {option}
                      </div>
                      {isSelected && (
                        <div style={{ marginLeft: 'auto', color: '#06b6d4', fontSize: '14px', fontWeight: '600' }}>
                          ✓ Selected
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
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