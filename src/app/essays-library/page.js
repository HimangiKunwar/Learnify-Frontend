'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, Clock, CheckCircle, ArrowRight, ArrowLeft, FileText, Target, Lightbulb, Star, Sun, Moon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function EssaysLibrary() {
  const router = useRouter();
  const [selectedEssay, setSelectedEssay] = useState(null);
  const [readEssays, setReadEssays] = useState([]);
  const [darkMode, setDarkMode] = useState(false);

  // Helper functions for localStorage
  const getUserId = () => '12345';
  const getUserItem = (key, defaultValue) => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(`${getUserId()}_${key}`);
      return stored ? JSON.parse(stored) : defaultValue;
    }
    return defaultValue;
  };

  const setUserItem = (key, value) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${getUserId()}_${key}`, JSON.stringify(value));
    }
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    setUserItem('darkMode', newMode);
  };

  // Load read essays from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('read_essays');
    if (saved) {
      setReadEssays(JSON.parse(saved));
    }
    const savedMode = getUserItem('darkMode', false);
    setDarkMode(savedMode);
  }, []);

  // Save read essays to localStorage
  const markAsRead = (essayId) => {
    if (!readEssays.includes(essayId)) {
      const updated = [...readEssays, essayId];
      setReadEssays(updated);
      localStorage.setItem('read_essays', JSON.stringify(updated));
    }
  };

  // Essays data with topics from writing assessment
  const essaysData = {
    'technology-education': {
      id: 'technology-education',
      topic: 'Technology in Education',
      category: 'Education',
      difficulty: 'Intermediate',
      question: 'Some people believe that technology has made learning easier and more accessible, while others argue that it has created more distractions. Discuss both views and give your opinion.',
      wordCount: 320,
      band: '7.5',
      color: '#10B981',
      icon: '💻',
      essay: `In today's digital age, technology has revolutionized the educational landscape, sparking debate about its overall impact on learning. While some praise its ability to enhance accessibility and engagement, others worry about its potential to distract students from meaningful study.

On one hand, technology has undeniably democratized education. Online platforms like Coursera and Khan Academy provide free access to world-class courses, breaking down geographical and financial barriers. Students in remote villages can now learn from MIT professors through their smartphones. Additionally, interactive tools such as educational apps and virtual reality simulations make complex concepts more comprehensible and engaging than traditional textbooks ever could.

However, critics raise valid concerns about digital distractions. Social media notifications, gaming apps, and endless streaming content compete for students' attention during study time. Research from Stanford University suggests that multitasking between educational content and entertainment significantly reduces retention and comprehension. Many educators observe that students struggle to maintain deep focus in an era of instant gratification and constant connectivity.

In my opinion, technology is neither inherently beneficial nor harmful—its impact depends entirely on implementation and self-discipline. When used purposefully, with clear boundaries and educational goals, technology becomes a powerful ally. Schools should teach digital literacy and self-regulation alongside traditional subjects, helping students harness technology's benefits while avoiding its pitfalls.

Ultimately, the key lies in balanced integration. Technology should complement rather than replace traditional learning methods, combining the best of both worlds to create more effective educational experiences.`,
      keyPoints: [
        'Technology democratizes education through online platforms',
        'Interactive tools enhance comprehension and engagement',
        'Digital distractions reduce focus and retention',
        'Success depends on purposeful implementation',
        'Balance between traditional and digital methods is essential'
      ],
      vocabulary: [
        { word: 'democratized', meaning: 'made accessible to everyone' },
        { word: 'retention', meaning: 'ability to remember information' },
        { word: 'multitasking', meaning: 'doing multiple tasks simultaneously' },
        { word: 'implementation', meaning: 'the process of putting a plan into action' },
        { word: 'self-regulation', meaning: 'ability to control one\'s behavior' }
      ],
      structure: {
        introduction: 'Hook + Background + Thesis statement',
        body1: 'Advantages of technology in education with examples',
        body2: 'Disadvantages and concerns with supporting evidence',
        body3: 'Personal opinion with balanced perspective',
        conclusion: 'Summary and final thought'
      }
    },
    'climate-change': {
      id: 'climate-change',
      topic: 'Climate Change Solutions',
      category: 'Environment',
      difficulty: 'Advanced',
      question: 'Many people believe that individual actions cannot make a significant difference in addressing climate change, and that only governments and large corporations can create real change. To what extent do you agree or disagree?',
      wordCount: 340,
      band: '8.0',
      color: '#059669',
      icon: '🌍',
      essay: `The notion that individual actions are insufficient to combat climate change, requiring instead governmental and corporate intervention, represents a defeatist oversimplification of a complex issue. While large-scale institutional change is undoubtedly necessary, dismissing individual contributions fundamentally misunderstands how societal transformation occurs.

Admittedly, corporations and governments wield disproportionate influence over carbon emissions. The Carbon Majors Report reveals that just 100 companies are responsible for 71% of global greenhouse gas emissions since 1988. Government policies—such as carbon taxes, renewable energy subsidies, and emissions regulations—can rapidly shift entire economies toward sustainability. Individual actions, by comparison, may seem negligible when one person's recycling efforts pale against a coal power plant's daily emissions.

However, this perspective overlooks the cumulative and catalytic power of individual behavior. When millions adopt sustainable practices—reducing meat consumption, choosing public transport, or installing solar panels—the aggregate impact becomes substantial. More importantly, individual actions create market signals that corporations cannot ignore. The explosive growth of plant-based meat alternatives like Beyond Meat and Impossible Foods directly resulted from shifting consumer preferences, forcing traditional meat companies to develop their own sustainable product lines.

Furthermore, individual environmental consciousness often translates into political pressure. Grassroots movements like Fridays for Future, initiated by individuals, have influenced policy discussions worldwide. Citizens who adopt sustainable lifestyles typically become vocal advocates, voting for environmentally responsible leaders and holding corporations accountable through purchasing power and public pressure.

In conclusion, while governments and corporations must lead the charge against climate change, individual actions serve as both meaningful contributions and essential catalysts for broader systemic change. The most effective approach combines top-down policy reforms with bottom-up behavioral shifts, recognizing that both are indispensable components of a comprehensive climate solution.`,
      keyPoints: [
        'Large institutions have disproportionate impact on emissions',
        'Individual actions create cumulative effects when adopted widely',
        'Consumer behavior influences corporate decisions',
        'Personal environmental consciousness drives political change',
        'Most effective approach combines institutional and individual efforts'
      ],
      vocabulary: [
        { word: 'defeatist', meaning: 'expecting or accepting failure' },
        { word: 'disproportionate', meaning: 'too large or too small in comparison' },
        { word: 'cumulative', meaning: 'increasing by successive additions' },
        { word: 'catalytic', meaning: 'causing or accelerating change' },
        { word: 'indispensable', meaning: 'absolutely necessary' }
      ],
      structure: {
        introduction: 'Paraphrase question + Clear position statement',
        body1: 'Acknowledge opposing view with specific evidence',
        body2: 'Counter-argument: Power of individual action',
        body3: 'Additional support: Individual action leads to systemic change',
        conclusion: 'Restate position with synthesis of both perspectives'
      }
    },
    'work-life-balance': {
      id: 'work-life-balance',
      topic: 'Work-Life Balance',
      category: 'Society',
      difficulty: 'Intermediate',
      question: 'In many countries, people are working longer hours and have less free time. What are the causes of this problem? What are the effects on individuals and society?',
      wordCount: 310,
      band: '7.0',
      color: '#8B5CF6',
      icon: '⚖️',
      essay: `The modern workforce increasingly faces the challenge of extended working hours and diminishing leisure time, a trend with far-reaching implications for both individuals and society. Understanding the root causes and consequences of this phenomenon is essential for developing effective solutions.

Several factors contribute to this growing imbalance. Globalization has created a 24/7 business environment where companies compete across time zones, pressuring employees to remain constantly available. Technological advancement, particularly smartphones and laptops, has blurred the boundaries between office and home, making it difficult for workers to truly disconnect. Additionally, economic insecurity and rising living costs compel many people to work overtime or take multiple jobs simply to maintain their standard of living.

The effects on individuals are predominantly negative. Chronic overwork leads to stress-related health problems, including cardiovascular disease, anxiety, and depression. Family relationships suffer when parents miss important moments in their children's lives, and marriages strain under the pressure of absent partners. Workers also experience decreased productivity and creativity due to burnout, ironically undermining the very efficiency that long hours supposedly achieve.

Society faces equally troubling consequences. High stress levels contribute to increased healthcare costs and reduced overall well-being. Children growing up with perpetually busy parents may develop emotional issues or feel neglected. Communities weaken as people lack time for social connections and civic engagement, eroding the social fabric that holds neighborhoods together.

To address this crisis, both employers and governments must recognize that sustainable productivity requires adequate rest and personal time. Implementing reasonable working hour limits, promoting flexible arrangements, and fostering a culture that values work-life balance would benefit everyone in the long term.`,
      keyPoints: [
        'Globalization creates constant work pressure across time zones',
        'Technology blurs work-home boundaries',
        'Economic insecurity forces longer working hours',
        'Overwork causes health problems and relationship strain',
        'Society suffers from weakened communities and increased healthcare costs'
      ],
      vocabulary: [
        { word: 'diminishing', meaning: 'becoming less or smaller' },
        { word: 'phenomenon', meaning: 'a fact or situation that is observed to exist' },
        { word: 'predominantly', meaning: 'mainly or for the most part' },
        { word: 'civic engagement', meaning: 'participation in community activities' },
        { word: 'eroding', meaning: 'gradually destroying or weakening' }
      ],
      structure: {
        introduction: 'Acknowledge trend + Preview causes and effects',
        body1: 'Causes: Globalization, technology, economic factors',
        body2: 'Effects on individuals: Health, relationships, productivity',
        body3: 'Effects on society: Healthcare, children, communities',
        conclusion: 'Call for action from employers and governments'
      }
    },
    'social-media-impact': {
      id: 'social-media-impact',
      topic: 'Social Media Impact',
      category: 'Technology',
      difficulty: 'Intermediate',
      question: 'Social media has replaced face-to-face communication for many people. Do the advantages of this development outweigh the disadvantages?',
      wordCount: 295,
      band: '7.0',
      color: '#3B82F6',
      icon: '📱',
      essay: `The rise of social media platforms has fundamentally transformed how humans interact, with online communication increasingly substituting traditional face-to-face conversations. While this shift offers certain conveniences, I believe the disadvantages significantly outweigh the benefits.

On the positive side, social media enables instant global connectivity. People can maintain relationships across vast distances, share life updates with hundreds of friends simultaneously, and access diverse perspectives from around the world. For individuals with social anxiety or mobility issues, online platforms provide a comfortable space for expression and connection. Businesses also benefit from direct customer engagement and cost-effective marketing opportunities.

However, the drawbacks are more substantial and concerning. Digital communication lacks the nuanced emotional cues present in face-to-face interaction—body language, tone, and facial expressions—which often leads to misunderstandings and shallow connections. Studies show that excessive social media use correlates with increased loneliness, anxiety, and depression, paradoxically isolating users despite constant connectivity. The curated nature of online profiles fosters unrealistic comparisons and damages self-esteem.

Moreover, replacing physical interaction with screen time has measurable negative impacts on social skills development, particularly among young people. Children who grow up primarily communicating through devices often struggle with empathy, conflict resolution, and reading social situations. The addiction to likes and comments creates dopamine-driven feedback loops that compromise mental health and productivity.

While social media serves as a useful supplement to traditional communication, allowing it to replace face-to-face interaction represents a concerning trend. The human need for authentic, physical connection cannot be adequately satisfied through screens alone. We must strive for balance, using technology to enhance rather than substitute genuine human relationships.`,
      keyPoints: [
        'Social media enables instant global connectivity',
        'Digital communication lacks emotional nuance',
        'Excessive use correlates with mental health issues',
        'Screen time harms social skills development in youth',
        'Technology should enhance, not replace, face-to-face interaction'
      ],
      vocabulary: [
        { word: 'nuanced', meaning: 'characterized by subtle differences' },
        { word: 'paradoxically', meaning: 'in a seemingly contradictory way' },
        { word: 'curated', meaning: 'carefully selected and organized' },
        { word: 'empathy', meaning: 'ability to understand others\' feelings' },
        { word: 'dopamine-driven', meaning: 'motivated by brain reward chemicals' }
      ],
      structure: {
        introduction: 'Describe trend + State clear position',
        body1: 'Advantages: Global connectivity, accessibility, business benefits',
        body2: 'Disadvantages: Lack of nuance, mental health impacts',
        body3: 'Further disadvantages: Social skills, addiction',
        conclusion: 'Reaffirm position and suggest balanced approach'
      }
    },
    'traditional-vs-modern': {
      id: 'traditional-vs-modern',
      topic: 'Traditional vs Modern Medicine',
      category: 'Health',
      difficulty: 'Advanced',
      question: 'Some people prefer traditional medicine while others prefer modern medicine. Discuss both views and give your opinion.',
      wordCount: 330,
      band: '7.5',
      color: '#EC4899',
      icon: '💊',
      essay: `The debate between traditional and modern medicine represents a fascinating intersection of cultural heritage and scientific advancement. Both approaches offer distinct benefits, and understanding their respective merits is crucial for optimal healthcare decisions.

Proponents of traditional medicine emphasize its holistic philosophy and time-tested wisdom. Systems like Traditional Chinese Medicine, Ayurveda, and herbal remedies have sustained human health for millennia, addressing not just symptoms but underlying imbalances in the body. Traditional practitioners often spend more time understanding patients' lifestyles and emotional states, providing personalized care that modern medicine sometimes overlooks. Furthermore, natural remedies typically produce fewer side effects than synthetic drugs, and many pharmaceutical medications actually derive from traditional plant-based compounds.

Conversely, advocates for modern medicine point to its rigorous scientific foundation and proven effectiveness. Double-blind clinical trials, standardized protocols, and evidence-based practices ensure reliable outcomes. Modern medicine excels in acute care—surgeries, emergency treatments, and antibiotics have dramatically increased life expectancy and survival rates. Advanced diagnostic technologies like MRI scans and genetic testing enable early disease detection impossible with traditional methods. The systematic documentation and peer review process continuously improves medical knowledge.

In my view, the optimal approach integrates both systems rather than treating them as mutually exclusive. Modern medicine's strength lies in treating acute conditions and emergencies, while traditional medicine often succeeds in preventive care and managing chronic conditions. Many progressive healthcare institutions now offer integrative medicine programs, combining conventional treatments with acupuncture, meditation, and herbal supplements when appropriate.

The key is evidence-based decision-making—whether a treatment is traditional or modern matters less than whether it demonstrably works. Patients benefit most when healthcare providers remain open to both approaches, selecting treatments based on scientific evidence, individual patient needs, and specific medical conditions rather than ideological preference.`,
      keyPoints: [
        'Traditional medicine offers holistic, personalized care',
        'Modern medicine provides scientific rigor and acute care excellence',
        'Both approaches have unique strengths and limitations',
        'Integration of both systems yields optimal outcomes',
        'Evidence-based selection matters more than origin'
      ],
      vocabulary: [
        { word: 'holistic', meaning: 'treating the whole person, not just symptoms' },
        { word: 'millennia', meaning: 'thousands of years' },
        { word: 'acute', meaning: 'sudden and severe' },
        { word: 'integrative', meaning: 'combining different methods or systems' },
        { word: 'mutually exclusive', meaning: 'unable to exist together' }
      ],
      structure: {
        introduction: 'Introduce debate + Signal balanced discussion',
        body1: 'Traditional medicine advantages',
        body2: 'Modern medicine advantages',
        body3: 'Personal opinion: Integration is best',
        conclusion: 'Emphasize evidence-based approach over ideology'
      }
    },
    'urban-vs-rural': {
      id: 'urban-vs-rural',
      topic: 'Urban vs Rural Living',
      category: 'Lifestyle',
      difficulty: 'Intermediate',
      question: 'More and more people are moving from rural areas to cities. What are the reasons for this trend? Is this a positive or negative development?',
      wordCount: 305,
      band: '7.0',
      color: '#F59E0B',
      icon: '🏙️',
      essay: `The global phenomenon of rural-to-urban migration continues to accelerate, reshaping demographics worldwide. Understanding the driving forces behind this trend and evaluating its implications reveals a complex picture with both benefits and drawbacks.

Several compelling factors motivate this mass migration. Cities offer superior employment opportunities with higher salaries and diverse career options compared to agriculture-dependent rural economies. Educational institutions in urban areas provide better quality schooling and universities, essential for children's future prospects. Additionally, cities boast advanced healthcare facilities, cultural attractions, and modern conveniences like reliable internet and public transportation that rural areas often lack. Young people particularly seek the excitement and opportunities that vibrant city life promises.

This development presents both positive and negative aspects. On the positive side, urbanization can boost economic growth as concentrated populations facilitate business development, innovation, and efficient service delivery. Cities also tend to be more environmentally efficient per capita, with public transportation and shared infrastructure reducing individual carbon footprints. Furthermore, urban diversity exposes residents to different cultures and perspectives, fostering tolerance and creativity.

However, significant problems emerge from unchecked urban growth. Overcrowding strains infrastructure, leading to traffic congestion, housing shortages, and inflated living costs that ironically recreate poverty in urban settings. Rural depopulation leaves agricultural communities struggling with labor shortages and abandoned lands. Environmental issues intensify as cities expand into natural habitats, and pollution levels rise with increased density.

In conclusion, while urban migration addresses legitimate aspirations for better opportunities, its sustainability depends on careful urban planning and continued rural development. Governments should invest in rural infrastructure and create incentives for balanced regional growth, ensuring both urban and rural areas remain viable and attractive living options.`,
      keyPoints: [
        'Cities offer better employment and higher salaries',
        'Urban areas provide superior education and healthcare',
        'Urbanization boosts economic growth and efficiency',
        'Overcrowding creates infrastructure and environmental problems',
        'Rural depopulation harms agricultural communities'
      ],
      vocabulary: [
        { word: 'demographics', meaning: 'statistical data about populations' },
        { word: 'per capita', meaning: 'per person' },
        { word: 'unchecked', meaning: 'not controlled or restrained' },
        { word: 'depopulation', meaning: 'reduction in population' },
        { word: 'viable', meaning: 'capable of working successfully' }
      ],
      structure: {
        introduction: 'Acknowledge trend + Preview discussion',
        body1: 'Reasons for migration: Jobs, education, facilities',
        body2: 'Positive aspects: Economic growth, efficiency, diversity',
        body3: 'Negative aspects: Overcrowding, rural decline, environment',
        conclusion: 'Balanced view with policy recommendation'
      }
    },
    'online-shopping': {
      id: 'online-shopping',
      topic: 'Online Shopping Trends',
      category: 'Technology',
      difficulty: 'Intermediate',
      question: 'Online shopping is increasing dramatically. How could this trend affect our environment and the types of jobs required?',
      wordCount: 315,
      band: '7.5',
      color: '#0EA5E9',
      icon: '🛒',
      essay: `The exponential growth of online shopping has fundamentally transformed retail landscapes worldwide, creating significant implications for both environmental sustainability and employment patterns. Understanding these dual impacts is crucial for navigating the digital commerce revolution responsibly.

Regarding environmental effects, online shopping presents a paradoxical picture. On one hand, it reduces the carbon footprint associated with individual car trips to physical stores, particularly when delivery routes are optimized and multiple packages are consolidated. Digital transactions eliminate paper receipts and reduce the need for large retail spaces that consume energy for lighting and climate control. However, the convenience of online shopping encourages overconsumption, with easy returns and impulse purchases generating substantial waste. The packaging materials—cardboard boxes, plastic wrapping, and bubble wrap—create enormous amounts of refuse. Moreover, the demand for rapid delivery has led to inefficient logistics, with partially filled trucks making multiple trips daily, paradoxically increasing emissions.

The employment landscape undergoes equally dramatic transformation. Traditional retail jobs decline as physical stores close, displacing sales associates, cashiers, and store managers. Conversely, new opportunities emerge in warehouse operations, logistics coordination, delivery services, and digital marketing. The gig economy expands significantly, with numerous individuals becoming independent delivery drivers. Technical positions flourish, including web developers, data analysts, and customer service representatives managing online platforms. Automation accelerates, with warehouses increasingly employing robots and artificial intelligence, potentially reducing certain manual labor requirements.

In conclusion, while online shopping offers environmental benefits through reduced store energy consumption and optimized delivery routes, these gains are often offset by increased packaging waste and expedited shipping demands. Simultaneously, the employment sector experiences disruption, with traditional retail positions declining as logistics, technology, and gig economy roles expand. Successfully managing this transition requires sustainable practices in e-commerce operations and comprehensive workforce retraining programs.`,
      keyPoints: [
        'Online shopping reduces individual car trips but encourages overconsumption',
        'Packaging materials create significant environmental waste',
        'Traditional retail jobs decline while logistics positions increase',
        'Gig economy and delivery services expand substantially',
        'Automation and AI create technical jobs but reduce manual labor needs'
      ],
      vocabulary: [
        { word: 'exponential', meaning: 'increasing rapidly at an accelerating rate' },
        { word: 'paradoxical', meaning: 'seemingly contradictory but possibly true' },
        { word: 'consolidated', meaning: 'combined into a single unit' },
        { word: 'displacing', meaning: 'forcing someone or something out of position' },
        { word: 'comprehensive', meaning: 'complete and including everything necessary' }
      ],
      structure: {
        introduction: 'Introduce trend + Signal dual focus on environment and jobs',
        body1: 'Environmental impacts: Both positive and negative effects',
        body2: 'Employment changes: Declining and emerging job types',
        conclusion: 'Summarize both impacts and suggest policy directions'
      }
    },
    'space-exploration': {
      id: 'space-exploration',
      topic: 'Space Exploration Funding',
      category: 'Science',
      difficulty: 'Advanced',
      question: 'Some people think that space exploration is a waste of money and that there are more urgent needs to be addressed on Earth. To what extent do you agree or disagree?',
      wordCount: 335,
      band: '8.0',
      color: '#7C3AED',
      icon: '🚀',
      essay: `The debate over space exploration funding intensifies as governments allocate billions to cosmic ventures while terrestrial challenges persist. While critics argue these resources should address immediate earthly concerns, I contend that space exploration represents an essential investment in humanity's future that simultaneously generates substantial present-day benefits.

Admittedly, the argument for prioritizing Earth-based needs carries considerable weight. Millions suffer from poverty, hunger, and inadequate healthcare—problems seemingly solvable with the billions spent on space missions. Climate change threatens civilization itself, demanding urgent action and substantial financial resources. Infrastructure crumbles in developed nations while developing countries lack basic amenities. From this perspective, launching rockets appears an unconscionable luxury when children lack clean water.

However, this dichotomy presents a false choice between space exploration and terrestrial welfare. Space research has produced transformative technologies now integral to daily life: satellite communications enabling global connectivity, GPS navigation systems, weather forecasting that saves lives, and medical innovations from monitoring devices to water purification systems. The economic multiplier effect of space investment proves substantial, with NASA estimating seven to fourteen dollars of economic return for every dollar spent. The space industry creates high-skilled employment, drives technological innovation, and inspires generations toward STEM education.

Moreover, space exploration addresses existential threats that transcend immediate concerns. Asteroid detection systems protect Earth from catastrophic impacts. Climate monitoring satellites provide crucial environmental data. Research into sustainable life support systems informs solutions for resource scarcity. The search for habitable planets and potential colonization represents humanity's insurance policy against extinction-level events, whether from natural disasters, climate catastrophe, or resource depletion.

In conclusion, space exploration should not be framed as competition with earthly needs but rather as complementary investment in humanity's survival and prosperity. The technological innovations, economic benefits, and existential risk mitigation it provides justify continued funding. The challenge lies not in choosing between space and Earth, but in ensuring adequate resources address both domains effectively.`,
      keyPoints: [
        'Earth-based problems like poverty and climate change demand resources',
        'Space research produces technologies with everyday applications',
        'Space investment generates significant economic returns',
        'Space exploration addresses existential threats to humanity',
        'False dichotomy between space funding and terrestrial needs'
      ],
      vocabulary: [
        { word: 'terrestrial', meaning: 'relating to Earth or land' },
        { word: 'unconscionable', meaning: 'unreasonably excessive or unfair' },
        { word: 'dichotomy', meaning: 'division into two contrasting categories' },
        { word: 'multiplier effect', meaning: 'proportional increase in final income from initial spending' },
        { word: 'existential', meaning: 'relating to existence or survival' }
      ],
      structure: {
        introduction: 'Present debate + State clear position',
        body1: 'Acknowledge opposing view: Earth needs are urgent',
        body2: 'Counter-argument: Space research benefits Earth',
        body3: 'Additional support: Existential risk mitigation',
        conclusion: 'Reframe debate as complementary rather than competitive'
      }
    },
    'animal-testing': {
      id: 'animal-testing',
      topic: 'Animal Testing in Research',
      category: 'Science',
      difficulty: 'Advanced',
      question: 'Some people believe that animal testing should be banned, while others think it is necessary for medical and scientific progress. Discuss both views and give your opinion.',
      wordCount: 325,
      band: '7.5',
      color: '#DC2626',
      icon: '🐭',
      essay: `Animal testing remains one of the most contentious ethical debates in modern science, pitting animal welfare concerns against potential human health benefits. This complex issue demands careful consideration of both perspectives before reaching a reasoned conclusion.

Opponents of animal testing present compelling ethical arguments. Animals experience pain, fear, and distress, making their use in experiments morally questionable regardless of potential benefits. Modern alternatives—including computer simulations, tissue cultures, and organ-on-chip technologies—can replicate human biology more accurately than animal models, which often fail to predict human responses. Historical examples abound where drugs safe in animals proved dangerous in humans, highlighting the scientific limitations of animal testing. Furthermore, the cosmetics industry successfully transitioned to cruelty-free methods, proving alternatives exist when industry commits to finding them.

Conversely, proponents argue animal testing remains scientifically necessary. Virtually every major medical breakthrough—antibiotics, vaccines, cancer treatments, surgical procedures—depended on animal research at some stage. Complex biological systems cannot yet be fully replicated through alternative methods; whole-organism interactions remain impossible to simulate comprehensively. Regulatory agencies require animal safety data before approving human trials, reflecting established scientific protocols designed to protect human subjects. Moreover, research using animals adheres to strict ethical guidelines minimizing suffering, with oversight committees ensuring experiments serve legitimate scientific purposes.

In my view, animal testing occupies a regrettable but currently necessary space in medical research, though this necessity should drive urgent development of alternatives. While cosmetic testing lacks sufficient justification, potentially life-saving medical research presents more complex ethical calculations. The optimal approach involves strictly limiting animal testing to essential medical research, rigorously enforcing humane treatment standards, and substantially increasing funding for alternative method development.

Ultimately, the goal should be eliminating animal testing entirely, but until science develops comprehensive alternatives, some carefully regulated animal research may remain ethically justifiable for critical medical advances.`,
      keyPoints: [
        'Animals experience suffering during testing procedures',
        'Modern alternatives can replicate human biology accurately',
        'Major medical breakthroughs historically depended on animal research',
        'Complex biological interactions cannot yet be fully simulated',
        'Should limit testing to essential medical research while developing alternatives'
      ],
      vocabulary: [
        { word: 'contentious', meaning: 'causing or likely to cause disagreement' },
        { word: 'cruelty-free', meaning: 'manufactured without testing on animals' },
        { word: 'comprehensive', meaning: 'complete and including everything' },
        { word: 'adheres', meaning: 'sticks to or follows closely' },
        { word: 'justifiable', meaning: 'able to be shown to be right or reasonable' }
      ],
      structure: {
        introduction: 'Present controversy + Signal balanced discussion',
        body1: 'Arguments against animal testing',
        body2: 'Arguments supporting animal testing necessity',
        body3: 'Personal opinion: Necessary but should be limited',
        conclusion: 'Long-term goal of elimination with interim regulation'
      }
    },
    'artificial-intelligence': {
      id: 'artificial-intelligence',
      topic: 'Artificial Intelligence Impact',
      category: 'Technology',
      difficulty: 'Advanced',
      question: 'Artificial Intelligence is increasingly being used in various fields. What are the advantages and disadvantages of this development?',
      wordCount: 340,
      band: '8.0',
      color: '#6366F1',
      icon: '🤖',
      essay: `Artificial Intelligence has evolved from science fiction fantasy to ubiquitous reality, permeating healthcare, finance, education, and countless other domains. This technological revolution presents profound opportunities alongside significant challenges that society must navigate thoughtfully.

The advantages of AI integration are substantial and multifaceted. In healthcare, AI algorithms detect diseases earlier and more accurately than human practitioners, analyzing medical images to identify cancers, predict patient deterioration, and personalize treatment plans. Financial institutions employ AI to detect fraudulent transactions in real-time, protecting consumers from billions in losses annually. Educational platforms adapt to individual learning styles, providing customized instruction that addresses each student's unique needs. Autonomous vehicles promise to dramatically reduce traffic accidents caused by human error, potentially saving tens of thousands of lives yearly. Manufacturing benefits from predictive maintenance, reducing downtime and increasing efficiency. Moreover, AI tackles problems of immense complexity—from climate modeling to drug discovery—processing datasets far beyond human analytical capacity.

However, these benefits accompany serious concerns. Job displacement represents the most immediate threat, with AI automation potentially eliminating millions of positions across transportation, customer service, manufacturing, and even professional fields like law and medicine. The resulting economic inequality could destabilize societies if displaced workers lack retraining opportunities. Privacy erosion intensifies as AI systems collect and analyze unprecedented amounts of personal data, enabling surveillance capabilities that threaten civil liberties. Algorithmic bias perpetuates and amplifies existing societal prejudices when AI systems train on biased historical data. Autonomous weapons development raises existential questions about delegating life-and-death decisions to machines. Furthermore, the concentration of AI technology among few powerful corporations and nations creates concerning power imbalances.

In conclusion, while AI offers transformative potential to solve complex problems and improve human welfare, realizing these benefits requires proactive governance. Society must implement robust regulations protecting privacy, ensuring algorithmic transparency, mandating bias audits, and investing heavily in workforce retraining. Successfully navigating the AI revolution demands balancing innovation with ethical considerations and equitable distribution of both benefits and responsibilities.`,
      keyPoints: [
        'AI improves accuracy in healthcare diagnosis and treatment',
        'Automation increases efficiency but threatens job displacement',
        'AI enables solutions to complex problems beyond human capacity',
        'Privacy concerns and algorithmic bias pose serious risks',
        'Requires proactive governance and workforce retraining'
      ],
      vocabulary: [
        { word: 'ubiquitous', meaning: 'present everywhere at the same time' },
        { word: 'multifaceted', meaning: 'having many different aspects' },
        { word: 'perpetuates', meaning: 'causes to continue indefinitely' },
        { word: 'existential', meaning: 'relating to existence or survival' },
        { word: 'equitable', meaning: 'fair and impartial' }
      ],
      structure: {
        introduction: 'Acknowledge AI prevalence + Signal advantages/disadvantages discussion',
        body1: 'Advantages across multiple domains with specific examples',
        body2: 'Disadvantages: Job loss, privacy, bias, power concentration',
        conclusion: 'Emphasize need for balanced approach with governance'
      }
    },
    'tourism-impact': {
      id: 'tourism-impact',
      topic: 'Tourism Development Impact',
      category: 'Society',
      difficulty: 'Intermediate',
      question: 'Tourism is becoming increasingly important as a source of revenue to many countries, but its disadvantages should not be overlooked. What are the advantages and disadvantages of tourism?',
      wordCount: 310,
      band: '7.0',
      color: '#059669',
      icon: '✈️',
      essay: `The global tourism industry has emerged as an economic powerhouse, contributing trillions to world GDP while simultaneously raising concerns about its broader impacts. Examining both the benefits and drawbacks of tourism development reveals a nuanced picture requiring careful management.

Tourism's economic advantages are immediately apparent and substantial. It generates employment opportunities across various skill levels, from hotel management to tour guiding, providing livelihoods for millions worldwide. Foreign currency inflow strengthens national economies, particularly benefiting developing countries with limited industrial sectors. Tourism infrastructure development—airports, roads, hotels—creates lasting benefits for local communities beyond serving visitors. Cultural exchange fosters international understanding and peace, breaking down stereotypes as people experience different ways of life firsthand. Historic preservation receives funding motivation, with ancient sites maintained specifically to attract visitors who might otherwise crumble from neglect.

However, tourism's disadvantages merit serious consideration. Environmental degradation often accompanies tourist influx, with popular destinations suffering from pollution, habitat destruction, and resource depletion. Venice's canals deteriorate from cruise ship traffic; Thai beaches close periodically to recover from tourist damage. Cultural commodification occurs as authentic traditions transform into staged performances for visitors, losing genuine meaning. Local cost of living increases dramatically in tourist hotspots, pricing residents out of their own communities. Seasonal employment creates economic instability, with workers facing unemployment during off-peak months. Overtourism overwhelms infrastructure in popular destinations, diminishing quality of life for residents while paradoxically degrading the visitor experience itself.

In conclusion, while tourism undeniably provides economic benefits and promotes cultural exchange, these advantages must be weighed against environmental costs and social disruption. Sustainable tourism practices—limiting visitor numbers, requiring environmental fees, supporting local businesses, and respecting cultural authenticity—offer paths toward maximizing benefits while minimizing harm. The goal should be tourism development that enriches rather than exploits host communities.`,
      keyPoints: [
        'Tourism generates substantial employment and foreign currency',
        'Infrastructure development benefits local communities',
        'Environmental degradation from tourist activity',
        'Cultural commodification and rising local costs',
        'Sustainable practices needed to balance benefits and harms'
      ],
      vocabulary: [
        { word: 'powerhouse', meaning: 'something having great power or energy' },
        { word: 'commodification', meaning: 'treating something as a mere commodity' },
        { word: 'degradation', meaning: 'deterioration or decline in quality' },
        { word: 'paradoxically', meaning: 'in a seemingly contradictory manner' },
        { word: 'sustainable', meaning: 'able to continue without causing damage' }
      ],
      structure: {
        introduction: 'Acknowledge tourism importance + Signal balanced discussion',
        body1: 'Advantages: Economic benefits, cultural exchange, preservation',
        body2: 'Disadvantages: Environmental damage, cultural issues, economic instability',
        conclusion: 'Call for sustainable tourism practices'
      }
    },
    'fast-food': {
      id: 'fast-food',
      topic: 'Fast Food Culture',
      category: 'Health',
      difficulty: 'Intermediate',
      question: 'Fast food is becoming more popular in many countries. What are the advantages and disadvantages of this trend?',
      wordCount: 300,
      band: '7.0',
      color: '#EF4444',
      icon: '🍔',
      essay: `The proliferation of fast food establishments across the globe represents a significant dietary shift with far-reaching implications for public health, economics, and culture. Understanding both benefits and drawbacks is essential for making informed dietary choices and policy decisions.

Fast food's advantages center primarily on convenience and accessibility. Time-constrained individuals—busy professionals, parents, students—appreciate quick service that fits hectic schedules. Standardized preparation ensures consistent quality and taste across locations, eliminating uncertainty. Affordability makes dining out accessible to budget-conscious consumers, with value meals costing less than home-cooked alternatives in some markets. Employment opportunities abound, with fast food chains providing entry-level positions for young workers and immigrants seeking economic footholds. Global expansion introduces new flavors and dining experiences to different cultures.

However, the disadvantages pose serious concerns. Nutritional deficiency characterizes most fast food, which typically contains excessive calories, unhealthy fats, sodium, and sugar while lacking essential nutrients. Regular consumption correlates strongly with obesity, diabetes, heart disease, and other chronic health conditions plaguing modern societies. Children particularly vulnerable to marketing develop poor eating habits and health problems early in life. Environmental costs include excessive packaging waste, industrial farming practices, and carbon emissions from global supply chains. Local culinary traditions erode as fast food chains dominate dining landscapes, homogenizing food culture worldwide. Small independent restaurants struggle to compete against franchises' economies of scale, reducing local business diversity.

In conclusion, while fast food provides undeniable convenience and affordability, these benefits come at considerable health and cultural costs. Addressing this challenge requires multipronged approaches: nutrition education, clearer labeling requirements, taxation on unhealthy options, and policies supporting local food businesses. Individual consumers bear responsibility for making health-conscious choices, but systemic changes are necessary to create environments where healthy eating becomes the easier, default option.`,
      keyPoints: [
        'Fast food offers convenience and time-saving benefits',
        'Provides affordable dining options and employment',
        'Contains excessive unhealthy ingredients leading to diseases',
        'Erodes local culinary traditions and food culture',
        'Requires policy intervention and individual responsibility'
      ],
      vocabulary: [
        { word: 'proliferation', meaning: 'rapid increase in number' },
        { word: 'hectic', meaning: 'full of activity; very busy' },
        { word: 'correlates', meaning: 'has a mutual relationship or connection' },
        { word: 'erode', meaning: 'gradually destroy or weaken' },
        { word: 'multipronged', meaning: 'having several distinct aspects or elements' }
      ],
      structure: {
        introduction: 'Introduce trend + Signal advantages/disadvantages format',
        body1: 'Advantages: Convenience, affordability, employment',
        body2: 'Disadvantages: Health issues, environmental costs, cultural erosion',
        conclusion: 'Balanced approach with policy recommendations'
      }
    },
    'gender-equality': {
      id: 'gender-equality',
      topic: 'Gender Equality in Workplace',
      category: 'Society',
      difficulty: 'Advanced',
      question: 'Despite increasing equality in many areas, women are still underrepresented in senior positions in many organizations. What are the reasons for this? What can be done to improve the situation?',
      wordCount: 330,
      band: '7.5',
      color: '#DB2777',
      icon: '👔',
      essay: `The persistent gender gap in leadership positions, despite decades of equality initiatives, represents one of modern society's most intractable challenges. Understanding the multifaceted causes of this disparity is essential for developing effective solutions.

Several interconnected factors perpetuate women's underrepresentation in senior roles. Unconscious bias affects hiring and promotion decisions, with evaluators perceiving identical achievements differently based on gender. The "maternal wall" penalizes mothers professionally, as pregnancy and childcare responsibilities create career interruptions that delay advancement. Traditional corporate culture, designed around male life patterns, expects constant availability and linear career progression that conflicts with caregiving responsibilities disproportionately shouldered by women. Lack of female mentors and sponsors in upper management leaves aspiring women leaders without crucial guidance and advocacy. The "glass ceiling"—invisible barriers preventing upward mobility—persists through subtle discrimination and exclusion from informal networks where opportunities and information flow. Additionally, confidence gaps emerge partly from socialization patterns, with women less likely to self-promote or negotiate aggressively for advancement.

Addressing this complex problem requires comprehensive, multifaceted interventions. Organizations must implement blind recruitment processes removing identifying information from initial applications, reducing unconscious bias. Mandatory parental leave for all genders, rather than just maternity leave, normalizes caregiving responsibilities and prevents maternal penalties. Flexible working arrangements—remote options, job sharing, flexible hours—enable professionals to balance career and family commitments. Leadership development programs specifically targeting women build skills and confidence while creating supportive networks. Transparent promotion criteria and regular pay equity audits identify and correct discriminatory patterns. Government policies enforcing gender quotas on corporate boards, though controversial, have successfully increased female representation in several countries. Perhaps most importantly, shifting organizational culture to value diverse leadership styles and recognize different career paths legitimizes non-traditional trajectories.

In conclusion, achieving gender parity in leadership demands sustained effort across multiple fronts—policy changes, organizational practices, and cultural shifts. Only through comprehensive approaches addressing structural barriers can workplaces become truly meritocratic.`,
      keyPoints: [
        'Unconscious bias affects hiring and promotion decisions',
        'Maternal responsibilities create career interruptions and penalties',
        'Traditional corporate culture conflicts with caregiving roles',
        'Solutions include blind recruitment and flexible arrangements',
        'Requires comprehensive approach: policy, practice, culture changes'
      ],
      vocabulary: [
        { word: 'intractable', meaning: 'hard to control or deal with' },
        { word: 'disproportionately', meaning: 'to a degree that is too large or too small' },
        { word: 'multifaceted', meaning: 'having many different aspects' },
        { word: 'legitimizes', meaning: 'makes acceptable or valid' },
        { word: 'meritocratic', meaning: 'based on achievement rather than privilege' }
      ],
      structure: {
        introduction: 'Acknowledge persistent gap + Preview causes and solutions',
        body1: 'Multiple causes: Bias, maternal wall, culture, mentorship gaps',
        body2: 'Comprehensive solutions: Policies, practices, culture shifts',
        conclusion: 'Emphasize need for sustained multi-front approach'
      }
    },
    'elderly-care': {
      id: 'elderly-care',
      topic: 'Care for Elderly Population',
      category: 'Society',
      difficulty: 'Intermediate',
      question: 'As populations age, caring for elderly people is becoming increasingly important. Who should be responsible for elderly care - families, governments, or private companies?',
      wordCount: 315,
      band: '7.5',
      color: '#F97316',
      icon: '👴',
      essay: `The global demographic shift toward aging populations presents societies with critical questions about eldercare responsibility. Rather than placing sole burden on any single entity, I believe optimal eldercare requires collaborative responsibility shared among families, governments, and private sectors, each contributing their unique strengths.

Family involvement remains invaluable for elderly wellbeing. Emotional connections provide psychological comfort that institutional care struggles to replicate. Family members understand individual preferences, histories, and needs in ways professionals cannot. Cultural traditions in many societies emphasize filial duty, making family-centered care align with deeply held values. Moreover, familiar environments help elderly individuals maintain dignity and autonomy. However, modern realities complicate exclusive family responsibility. Geographic mobility separates generations, with adult children often living far from aging parents. Dual-income households lack time for intensive caregiving. Many families simply lack resources—financial, physical, or expertise—to provide adequate medical and personal care as conditions worsen.

Government responsibility becomes essential in ensuring eldercare accessibility and quality. Public healthcare systems should cover geriatric medical needs, preventing financial devastation from age-related illnesses. Social security and pension systems provide economic stability for retirees. Regulatory frameworks establish and enforce standards for care facilities, protecting vulnerable populations from abuse. Government funding for community programs—senior centers, meal services, transportation—supports aging in place. Training subsidies create skilled eldercare workforces.

Private companies contribute through innovation and efficiency. Specialized facilities provide professional medical care for conditions requiring constant monitoring. Technology companies develop assistive devices, telemedicine platforms, and monitoring systems enabling independence. Private insurance options allow individuals to plan and fund personalized care arrangements. Market competition drives quality improvements and cost efficiencies.

In conclusion, eldercare responsibility should be distributed appropriately: families providing emotional support and daily companionship, governments ensuring accessible healthcare and economic security, and private companies delivering specialized services and innovations. This collaborative model recognizes that comprehensive eldercare exceeds any single entity's capacity while leveraging each sector's comparative advantages.`,
      keyPoints: [
        'Family care provides emotional connection and cultural continuity',
        'Modern families lack resources and time for intensive caregiving',
        'Government ensures accessible healthcare and establishes regulations',
        'Private companies provide specialized care and drive innovation',
        'Collaborative model leverages each sector\'s strengths optimally'
      ],
      vocabulary: [
        { word: 'demographic', meaning: 'relating to population characteristics' },
        { word: 'filial duty', meaning: 'obligation of children to care for parents' },
        { word: 'geriatric', meaning: 'relating to elderly people' },
        { word: 'autonomy', meaning: 'independence and self-governance' },
        { word: 'comparative advantages', meaning: 'relative efficiency in specific activities' }
      ],
      structure: {
        introduction: 'Acknowledge aging challenge + Thesis: shared responsibility',
        body1: 'Family role: Benefits and limitations',
        body2: 'Government role: Healthcare, security, regulation',
        body3: 'Private sector role: Specialized services and innovation',
        conclusion: 'Reaffirm collaborative model with distributed responsibilities'
      }
    }
  };

  const categories = ['All', 'Education', 'Environment', 'Society', 'Technology', 'Health', 'Lifestyle', 'Science'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredEssays = Object.values(essaysData).filter(essay => 
    selectedCategory === 'All' || essay.category === selectedCategory
  );

  const progress = {
    total: Object.keys(essaysData).length,
    read: readEssays.length,
    percentage: Math.round((readEssays.length / Object.keys(essaysData).length) * 100)
  };

  // Theme colors
  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#1F2937';
  const borderColor = darkMode ? '#4a5568' : '#ddd';

  if (selectedEssay) {
    const essay = essaysData[selectedEssay];
    
    return (
      <div style={{
        minHeight: '100vh',
        background: bgGradient,
        padding: '40px 20px',
        color: textColor
      }}>
        <div style={{
          maxWidth: '900px',
          margin: '0 auto'
        }}>
          {/* Back Button */}
          <button
            onClick={() => setSelectedEssay(null)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              color: 'white',
              fontSize: '16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '30px',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
              e.currentTarget.style.transform = 'translateX(-5px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            <ArrowLeft size={20} />
            Back to All Essays
          </button>

          {/* Essay Header */}
          <div style={{
            background: 'white',
            borderRadius: '25px',
            padding: '40px',
            marginBottom: '25px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '15px',
              marginBottom: '20px'
            }}>
              <span style={{ fontSize: '48px' }}>{essay.icon}</span>
              <div>
                <h1 style={{
                  fontSize: '32px',
                  fontWeight: 'bold',
                  margin: '0 0 8px 0',
                  background: `linear-gradient(135deg, ${essay.color} 0%, #667eea 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  {essay.topic}
                </h1>
                <div style={{
                  display: 'flex',
                  gap: '15px',
                  flexWrap: 'wrap'
                }}>
                  <span style={{
                    background: '#F3F4F6',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    color: '#6B7280'
                  }}>
                    📚 {essay.category}
                  </span>
                  <span style={{
                    background: '#FEF3C7',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    color: '#D97706'
                  }}>
                    ⭐ Band {essay.band}
                  </span>
                  <span style={{
                    background: '#DBEAFE',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    color: '#1D4ED8'
                  }}>
                    📝 {essay.wordCount} words
                  </span>
                  <span style={{
                    background: essay.difficulty === 'Advanced' ? '#FEE2E2' : '#D1FAE5',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    color: essay.difficulty === 'Advanced' ? '#DC2626' : '#059669'
                  }}>
                    🎯 {essay.difficulty}
                  </span>
                </div>
              </div>
            </div>

            {/* Question */}
            <div style={{
              background: '#F9FAFB',
              padding: '20px',
              borderRadius: '15px',
              borderLeft: `4px solid ${essay.color}`
            }}>
              <p style={{
                fontSize: '18px',
                fontStyle: 'italic',
                color: '#374151',
                margin: 0,
                lineHeight: '1.6'
              }}>
                "{essay.question}"
              </p>
            </div>
          </div>

          {/* Essay Content */}
          <div style={{
            background: 'white',
            borderRadius: '25px',
            padding: '40px',
            marginBottom: '25px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1F2937',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <FileText size={28} color={essay.color} />
              Sample Essay
            </h2>
            <div style={{
              fontSize: '17px',
              lineHeight: '1.8',
              color: '#374151',
              whiteSpace: 'pre-line'
            }}>
              {essay.essay}
            </div>
          </div>

          {/* Key Points */}
          <div style={{
            background: 'white',
            borderRadius: '25px',
            padding: '40px',
            marginBottom: '25px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1F2937',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <Target size={28} color={essay.color} />
              Key Points
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {essay.keyPoints.map((point, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    gap: '12px',
                    padding: '15px',
                    background: '#F9FAFB',
                    borderRadius: '12px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#F3F4F6';
                    e.currentTarget.style.transform = 'translateX(5px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#F9FAFB';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <span style={{
                    minWidth: '24px',
                    height: '24px',
                    background: essay.color,
                    color: 'white',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {index + 1}
                  </span>
                  <p style={{
                    fontSize: '16px',
                    color: '#374151',
                    margin: 0,
                    lineHeight: '1.5'
                  }}>
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Vocabulary */}
          <div style={{
            background: 'white',
            borderRadius: '25px',
            padding: '40px',
            marginBottom: '25px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1F2937',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <BookOpen size={28} color={essay.color} />
              Key Vocabulary
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '15px'
            }}>
              {essay.vocabulary.map((item, index) => (
                <div
                  key={index}
                  style={{
                    padding: '20px',
                    background: '#F9FAFB',
                    borderRadius: '12px',
                    borderLeft: `4px solid ${essay.color}`,
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#F3F4F6';
                    e.currentTarget.style.transform = 'translateY(-3px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#F9FAFB';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <p style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    color: essay.color,
                    margin: '0 0 8px 0'
                  }}>
                    {item.word}
                  </p>
                  <p style={{
                    fontSize: '15px',
                    color: '#6B7280',
                    margin: 0,
                    lineHeight: '1.4'
                  }}>
                    {item.meaning}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Essay Structure */}
          <div style={{
            background: 'white',
            borderRadius: '25px',
            padding: '40px',
            marginBottom: '25px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: '#1F2937',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}>
              <Lightbulb size={28} color={essay.color} />
              Essay Structure
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {Object.entries(essay.structure).map(([key, value], index) => (
                <div
                  key={key}
                  style={{
                    padding: '20px',
                    background: '#F9FAFB',
                    borderRadius: '12px',
                    display: 'flex',
                    gap: '15px',
                    alignItems: 'flex-start'
                  }}
                >
                  <span style={{
                    minWidth: '40px',
                    height: '40px',
                    background: `linear-gradient(135deg, ${essay.color}, #667eea)`,
                    color: 'white',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {index + 1}
                  </span>
                  <div>
                    <p style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      color: '#1F2937',
                      margin: '0 0 5px 0',
                      textTransform: 'capitalize'
                    }}>
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p style={{
                      fontSize: '15px',
                      color: '#6B7280',
                      margin: 0,
                      lineHeight: '1.5'
                    }}>
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mark as Read Button */}
          {!readEssays.includes(essay.id) && (
            <button
              onClick={() => markAsRead(essay.id)}
              style={{
                width: '100%',
                padding: '20px',
                background: `linear-gradient(135deg, ${essay.color} 0%, #667eea 100%)`,
                border: 'none',
                borderRadius: '15px',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'all 0.3s ease',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 15px 40px rgba(0,0,0,0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
              }}
            >
              <CheckCircle size={24} />
              Mark as Read
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      padding: '40px 20px',
      color: textColor
    }}>
      {/* Dark Mode Toggle - Top Right */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000
      }}>
        <button
          onClick={toggleDarkMode}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            border: 'none',
            borderRadius: '12px',
            padding: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.3s'
          }}
        >
          {darkMode ? <Sun size={20} color="white" /> : <Moon size={20} color="white" />}
        </button>
      </div>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          textAlign: 'center',
          marginBottom: '40px'
        }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: 'white',
            marginBottom: '15px',
            textShadow: '0 2px 10px rgba(0,0,0,0.2)'
          }}>
            📚 Essays Library
          </h1>
          <p style={{
            fontSize: '20px',
            color: 'rgba(255,255,255,0.9)',
            marginBottom: '25px'
          }}>
            Learn from high-quality sample essays on various topics
          </p>

          {/* Progress Stats */}
          <div style={{
            display: 'inline-flex',
            gap: '20px',
            background: 'rgba(255,255,255,0.2)',
            padding: '15px 30px',
            borderRadius: '50px',
            backdropFilter: 'blur(10px)'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '28px',
                fontWeight: 'bold',
                color: 'white'
              }}>
                {progress.read}/{progress.total}
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                Essays Read
              </div>
            </div>
            <div style={{
              width: '1px',
              background: 'rgba(255,255,255,0.3)'
            }}></div>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: '28px',
                fontWeight: 'bold',
                color: 'white'
              }}>
                {progress.percentage}%
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255,255,255,0.9)'
              }}>
                Complete
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div style={{
          display: 'flex',
          gap: '10px',
          marginBottom: '30px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: '12px 24px',
                background: selectedCategory === category 
                  ? 'white' 
                  : 'rgba(255,255,255,0.2)',
                color: selectedCategory === category 
                  ? '#667eea' 
                  : 'white',
                border: 'none',
                borderRadius: '25px',
                fontSize: '16px',
                fontWeight: selectedCategory === category ? 'bold' : 'normal',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                backdropFilter: 'blur(10px)'
              }}
              onMouseEnter={(e) => {
                if (selectedCategory !== category) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
                }
              }}
              onMouseLeave={(e) => {
                if (selectedCategory !== category) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
                }
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Essays Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '25px'
        }}>
          {filteredEssays.map(essay => {
            const isRead = readEssays.includes(essay.id);
            
            return (
              <div
                key={essay.id}
                onClick={() => setSelectedEssay(essay.id)}
                style={{
                  background: 'white',
                  borderRadius: '25px',
                  padding: '30px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = '0 20px 50px rgba(0,0,0,0.3)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
                }}
              >
                {/* Read Badge */}
                {isRead && (
                  <div style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    background: '#10B981',
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    <CheckCircle size={14} />
                    Read
                  </div>
                )}

                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px',
                  marginBottom: '20px'
                }}>
                  <span style={{ fontSize: '48px' }}>{essay.icon}</span>
                  <div style={{ flex: 1 }}>
                    <h3 style={{
                      fontSize: '22px',
                      fontWeight: 'bold',
                      margin: '0 0 8px 0',
                      color: '#1F2937'
                    }}>
                      {essay.topic}
                    </h3>
                    <span style={{
                      background: '#F3F4F6',
                      padding: '4px 12px',
                      borderRadius: '15px',
                      fontSize: '13px',
                      color: '#6B7280'
                    }}>
                      {essay.category}
                    </span>
                  </div>
                </div>

                <p style={{
                  fontSize: '15px',
                  color: '#6B7280',
                  lineHeight: '1.6',
                  marginBottom: '20px',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {essay.question}
                </p>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '15px',
                  borderTop: '1px solid #E5E7EB'
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    fontSize: '13px'
                  }}>
                    <span style={{
                      background: '#FEF3C7',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      color: '#D97706',
                      fontWeight: '500'
                    }}>
                      Band {essay.band}
                    </span>
                    <span style={{
                      background: '#DBEAFE',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      color: '#1D4ED8',
                      fontWeight: '500'
                    }}>
                      {essay.wordCount}w
                    </span>
                  </div>
                  <ArrowRight
                    size={24}
                    color={essay.color}
                    style={{
                      transition: 'transform 0.3s ease'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Back to Dashboard */}
        <div style={{
          textAlign: 'center',
          marginTop: '40px'
        }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              borderRadius: '15px',
              padding: '15px 35px',
              color: 'white',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.3)';
              e.currentTarget.style.transform = 'translateY(-3px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}