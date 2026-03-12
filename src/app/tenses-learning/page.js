'use client';

import React, { useState, useEffect } from 'react';
import { BookOpen, Clock, CheckCircle, ArrowRight, ArrowLeft, Home, Menu, X, LayoutDashboard, Lightbulb, Sun, Moon } from 'lucide-react';
import { useRouter } from 'next/navigation';

// Complete Tenses Data Structure
const tensesData = {
  'simple-present': {
    name: 'Simple Present',
    category: 'Present',
    color: '#10B981',
    icon: '🌟',
    description: 'Used for habits, facts, and general truths',
    structure: {
      affirmative: 'Subject + V1(s/es) + Object',
      negative: 'Subject + do/does + not + V1 + Object',
      interrogative: 'Do/Does + Subject + V1 + Object?',
      interrogativeNegative: 'Do/Does + Subject + not + V1 + Object?',
      wh: 'WH + do/does + Subject + V1 + Object?'
    },
    examples: {
      affirmative: [
        'I play cricket every Sunday.',
        'She works at a hospital.',
        'They love watching movies.',
        'The sun rises in the east.',
        'Water boils at 100°C.'
      ],
      negative: [
        'I do not play cricket on Mondays.',
        'She does not work on weekends.',
        'They do not love horror movies.',
        'The sun does not rise in the west.',
        'Oil does not mix with water.'
      ],
      interrogative: [
        'Do you play cricket?',
        'Does she work at a hospital?',
        'Do they love watching movies?',
        'Does the sun rise in the east?',
        'Does water boil at 100°C?'
      ],
      interrogativeNegative: [
        'Do you not play cricket?',
        "Don't you play cricket?",
        'Does she not work there?',
        "Doesn't she work there?",
        "Don't they love movies?"
      ],
      wh: [
        'Where do you play cricket?',
        'When does she work?',
        'Why do they love movies?',
        'How does the sun rise?',
        'What do you do every day?'
      ]
    },
    usage: [
      'Regular habits or routines',
      'Universal truths and facts',
      'Fixed arrangements and timetables',
      'Instructions and directions',
      'Commentaries and narrations'
    ]
  },
  'present-continuous': {
    name: 'Present Continuous',
    category: 'Present',
    color: '#3B82F6',
    icon: '🔄',
    description: 'Used for actions happening now or around now',
    structure: {
      affirmative: 'Subject + is/am/are + V1+ing + Object',
      negative: 'Subject + is/am/are + not + V1+ing + Object',
      interrogative: 'Is/Am/Are + Subject + V1+ing + Object?',
      interrogativeNegative: 'Is/Am/Are + Subject + not + V1+ing + Object?',
      wh: 'WH + is/am/are + Subject + V1+ing + Object?'
    },
    examples: {
      affirmative: [
        'I am writing an email right now.',
        'She is cooking dinner at the moment.',
        'They are watching a movie.',
        'He is studying for his exams.',
        'We are planning a trip to Paris.'
      ],
      negative: [
        'I am not writing a letter.',
        'She is not cooking lunch.',
        'They are not watching TV.',
        'He is not studying history.',
        'We are not planning anything today.'
      ],
      interrogative: [
        'Are you writing an email?',
        'Is she cooking dinner?',
        'Are they watching a movie?',
        'Is he studying for exams?',
        'Are we planning a trip?'
      ],
      interrogativeNegative: [
        'Are you not writing anything?',
        "Aren't you writing?",
        'Is she not cooking?',
        "Isn't she cooking?",
        "Aren't they watching TV?"
      ],
      wh: [
        'What are you writing?',
        'Where is she cooking?',
        'Why are they watching movies?',
        'When is he studying?',
        'How are we planning this?'
      ]
    },
    usage: [
      'Actions happening at the moment of speaking',
      'Temporary situations',
      'Future arrangements',
      'Changing or developing situations',
      'Repeated actions with "always" (annoyance)'
    ]
  },
  'present-perfect': {
    name: 'Present Perfect',
    category: 'Present',
    color: '#8B5CF6',
    icon: '✅',
    description: 'Used for actions completed in the past with present relevance',
    structure: {
      affirmative: 'Subject + has/have + V3 + Object',
      negative: 'Subject + has/have + not + V3 + Object',
      interrogative: 'Has/Have + Subject + V3 + Object?',
      interrogativeNegative: 'Has/Have + Subject + not + V3 + Object?',
      wh: 'WH + has/have + Subject + V3 + Object?'
    },
    examples: {
      affirmative: [
        'I have finished my homework.',
        'She has visited Paris three times.',
        'They have bought a new car.',
        'He has worked here for five years.',
        'We have known each other since childhood.'
      ],
      negative: [
        'I have not finished my homework yet.',
        'She has not visited London.',
        'They have not bought anything.',
        'He has not worked here long.',
        'We have not met before.'
      ],
      interrogative: [
        'Have you finished your homework?',
        'Has she visited Paris?',
        'Have they bought a new car?',
        'Has he worked here long?',
        'Have we met before?'
      ],
      interrogativeNegative: [
        'Have you not finished yet?',
        "Haven't you finished?",
        'Has she not visited Paris?',
        "Hasn't she visited?",
        "Haven't they bought anything?"
      ],
      wh: [
        'What have you finished?',
        'Where has she visited?',
        'Why have they bought this?',
        'How long has he worked here?',
        'When have we met?'
      ]
    },
    usage: [
      'Life experiences',
      'Recent actions with present results',
      'Actions that started in the past and continue',
      'With "just", "already", "yet"',
      'Unfinished time periods'
    ]
  },
  'present-perfect-continuous': {
    name: 'Present Perfect Continuous',
    category: 'Present',
    color: '#EC4899',
    icon: '⏳',
    description: 'Used for actions that started in the past and are still continuing',
    structure: {
      affirmative: 'Subject + has/have + been + V1+ing + Object',
      negative: 'Subject + has/have + not + been + V1+ing + Object',
      interrogative: 'Has/Have + Subject + been + V1+ing + Object?',
      interrogativeNegative: 'Has/Have + Subject + not + been + V1+ing + Object?',
      wh: 'WH + has/have + Subject + been + V1+ing + Object?'
    },
    examples: {
      affirmative: [
        'I have been studying for three hours.',
        'She has been working here since 2020.',
        'They have been playing cricket all morning.',
        'He has been waiting for you.',
        'We have been living here for five years.'
      ],
      negative: [
        'I have not been studying lately.',
        'She has not been working hard.',
        'They have not been playing well.',
        'He has not been waiting long.',
        'We have not been living here long.'
      ],
      interrogative: [
        'Have you been studying?',
        'Has she been working here long?',
        'Have they been playing cricket?',
        'Has he been waiting for me?',
        'Have we been living here long?'
      ],
      interrogativeNegative: [
        'Have you not been studying?',
        "Haven't you been studying?",
        'Has she not been working?',
        "Hasn't she been working?",
        "Haven't they been playing?"
      ],
      wh: [
        'How long have you been studying?',
        'Where has she been working?',
        'Why have they been playing?',
        'How long has he been waiting?',
        'Since when have we been living here?'
      ]
    },
    usage: [
      'Actions that started in the past and continue now',
      'Recently finished actions with visible results',
      'Emphasis on duration',
      'With "for" and "since"',
      'Temporary situations in progress'
    ]
  },
  'simple-past': {
    name: 'Simple Past',
    category: 'Past',
    color: '#F59E0B',
    icon: '📅',
    description: 'Used for completed actions in the past',
    structure: {
      affirmative: 'Subject + V2 + Object',
      negative: 'Subject + did + not + V1 + Object',
      interrogative: 'Did + Subject + V1 + Object?',
      interrogativeNegative: 'Did + Subject + not + V1 + Object?',
      wh: 'WH + did + Subject + V1 + Object?'
    },
    examples: {
      affirmative: [
        'I played cricket yesterday.',
        'She worked at Google last year.',
        'They visited London in 2023.',
        'He studied medicine at Harvard.',
        'We traveled to Japan last summer.'
      ],
      negative: [
        'I did not play cricket yesterday.',
        'She did not work on Sunday.',
        'They did not visit Paris.',
        'He did not study law.',
        'We did not travel last year.'
      ],
      interrogative: [
        'Did you play cricket yesterday?',
        'Did she work at Google?',
        'Did they visit London?',
        'Did he study medicine?',
        'Did we travel last summer?'
      ],
      interrogativeNegative: [
        'Did you not play cricket?',
        "Didn't you play?",
        'Did she not work there?',
        "Didn't she work?",
        "Didn't they visit?"
      ],
      wh: [
        'Where did you play cricket?',
        'When did she work there?',
        'Why did they visit London?',
        'What did he study?',
        'How did we travel?'
      ]
    },
    usage: [
      'Completed actions at a specific past time',
      'Past habits or states',
      'Sequential past actions',
      'Historical events',
      'Biography and narratives'
    ]
  },
  'past-continuous': {
    name: 'Past Continuous',
    category: 'Past',
    color: '#EF4444',
    icon: '⏰',
    description: 'Used for actions that were in progress at a specific time in the past',
    structure: {
      affirmative: 'Subject + was/were + V1+ing + Object',
      negative: 'Subject + was/were + not + V1+ing + Object',
      interrogative: 'Was/Were + Subject + V1+ing + Object?',
      interrogativeNegative: 'Was/Were + Subject + not + V1+ing + Object?',
      wh: 'WH + was/were + Subject + V1+ing + Object?'
    },
    examples: {
      affirmative: [
        'I was studying at 8 PM last night.',
        'She was cooking when I arrived.',
        'They were playing cricket yesterday evening.',
        'He was working on the project.',
        'We were watching a movie at that time.'
      ],
      negative: [
        'I was not studying yesterday.',
        'She was not cooking dinner.',
        'They were not playing cricket.',
        'He was not working then.',
        'We were not watching TV.'
      ],
      interrogative: [
        'Were you studying last night?',
        'Was she cooking when you arrived?',
        'Were they playing cricket?',
        'Was he working on it?',
        'Were we watching a movie?'
      ],
      interrogativeNegative: [
        'Were you not studying?',
        "Weren't you studying?",
        'Was she not cooking?',
        "Wasn't she cooking?",
        "Weren't they playing?"
      ],
      wh: [
        'What were you studying?',
        'When was she cooking?',
        'Why were they playing?',
        'Where was he working?',
        'How were we watching?'
      ]
    },
    usage: [
      'Actions in progress at a specific past time',
      'Background actions in stories',
      'Interrupted actions',
      'Simultaneous past actions',
      'Describing atmosphere or setting'
    ]
  },
  'past-perfect': {
    name: 'Past Perfect',
    category: 'Past',
    color: '#DC2626',
    icon: '⌛',
    description: 'Used for actions completed before another past action',
    structure: {
      affirmative: 'Subject + had + V3 + Object',
      negative: 'Subject + had + not + V3 + Object',
      interrogative: 'Had + Subject + V3 + Object?',
      interrogativeNegative: 'Had + Subject + not + V3 + Object?',
      wh: 'WH + had + Subject + V3 + Object?'
    },
    examples: {
      affirmative: [
        'I had finished my work before you arrived.',
        'She had already left when I called.',
        'They had visited Paris twice before 2020.',
        'He had studied French before moving to Paris.',
        'We had known each other for years.'
      ],
      negative: [
        'I had not finished my work.',
        'She had not left yet.',
        'They had not visited before.',
        'He had not studied French.',
        'We had not met before.'
      ],
      interrogative: [
        'Had you finished your work?',
        'Had she left already?',
        'Had they visited Paris before?',
        'Had he studied French?',
        'Had we met before?'
      ],
      interrogativeNegative: [
        'Had you not finished?',
        "Hadn't you finished?",
        'Had she not left?',
        "Hadn't she left?",
        "Hadn't they visited?"
      ],
      wh: [
        'What had you finished?',
        'Where had she left?',
        'Why had they visited?',
        'When had he studied?',
        'How long had we known?'
      ]
    },
    usage: [
      'Actions completed before another past action',
      'Past experiences up to a point in the past',
      'Reported speech for past perfect',
      'Explaining cause of past situation',
      'With "by the time", "when", "before"'
    ]
  },
  'past-perfect-continuous': {
    name: 'Past Perfect Continuous',
    category: 'Past',
    color: '#B91C1C',
    icon: '🕰️',
    description: 'Used for actions that continued up to a point in the past',
    structure: {
      affirmative: 'Subject + had + been + V1+ing + Object',
      negative: 'Subject + had + not + been + V1+ing + Object',
      interrogative: 'Had + Subject + been + V1+ing + Object?',
      interrogativeNegative: 'Had + Subject + not + been + V1+ing + Object?',
      wh: 'WH + had + Subject + been + V1+ing + Object?'
    },
    examples: {
      affirmative: [
        'I had been studying for three hours before the break.',
        'She had been working there for five years.',
        'They had been playing cricket all morning.',
        'He had been waiting for an hour.',
        'We had been living there since 2010.'
      ],
      negative: [
        'I had not been studying long.',
        'She had not been working there.',
        'They had not been playing well.',
        'He had not been waiting long.',
        'We had not been living there.'
      ],
      interrogative: [
        'Had you been studying long?',
        'Had she been working there?',
        'Had they been playing cricket?',
        'Had he been waiting for me?',
        'Had we been living there?'
      ],
      interrogativeNegative: [
        'Had you not been studying?',
        "Hadn't you been studying?",
        'Had she not been working?',
        "Hadn't she been working?",
        "Hadn't they been playing?"
      ],
      wh: [
        'How long had you been studying?',
        'Where had she been working?',
        'Why had they been playing?',
        'Since when had he been waiting?',
        'How long had we been living?'
      ]
    },
    usage: [
      'Duration before a past action',
      'Cause of past situation',
      'Emphasis on duration in the past',
      'Actions that were ongoing before interruption',
      'With "for" and "since" in the past'
    ]
  },
  'simple-future': {
    name: 'Simple Future',
    category: 'Future',
    color: '#06B6D4',
    icon: '🔮',
    description: 'Used for actions that will happen in the future',
    structure: {
      affirmative: 'Subject + will + V1 + Object',
      negative: 'Subject + will + not + V1 + Object',
      interrogative: 'Will + Subject + V1 + Object?',
      interrogativeNegative: 'Will + Subject + not + V1 + Object?',
      wh: 'WH + will + Subject + V1 + Object?'
    },
    examples: {
      affirmative: [
        'I will study medicine next year.',
        'She will visit Paris next summer.',
        'They will complete the project soon.',
        'He will call you tomorrow.',
        'We will meet at 5 PM.'
      ],
      negative: [
        'I will not study tonight.',
        'She will not visit London.',
        'They will not complete it today.',
        'He will not call tomorrow.',
        'We will not meet today.'
      ],
      interrogative: [
        'Will you study medicine?',
        'Will she visit Paris?',
        'Will they complete the project?',
        'Will he call tomorrow?',
        'Will we meet at 5 PM?'
      ],
      interrogativeNegative: [
        'Will you not study?',
        "Won't you study?",
        'Will she not visit?',
        "Won't she visit?",
        "Won't they complete it?"
      ],
      wh: [
        'What will you study?',
        'When will she visit?',
        'Why will they complete it?',
        'Where will he call from?',
        'How will we meet?'
      ]
    },
    usage: [
      'Future predictions',
      'Spontaneous decisions',
      'Promises and offers',
      'Threats and warnings',
      'Future facts'
    ]
  },
  'future-continuous': {
    name: 'Future Continuous',
    category: 'Future',
    color: '#0891B2',
    icon: '🌊',
    description: 'Used for actions that will be in progress at a specific time in the future',
    structure: {
      affirmative: 'Subject + will + be + V1+ing + Object',
      negative: 'Subject + will + not + be + V1+ing + Object',
      interrogative: 'Will + Subject + be + V1+ing + Object?',
      interrogativeNegative: 'Will + Subject + not + be + V1+ing + Object?',
      wh: 'WH + will + Subject + be + V1+ing + Object?'
    },
    examples: {
      affirmative: [
        'I will be studying at 8 PM tonight.',
        'She will be working tomorrow.',
        'They will be playing cricket next Sunday.',
        'He will be traveling next month.',
        'We will be waiting for you.'
      ],
      negative: [
        'I will not be studying tonight.',
        'She will not be working tomorrow.',
        'They will not be playing cricket.',
        'He will not be traveling.',
        'We will not be waiting long.'
      ],
      interrogative: [
        'Will you be studying tonight?',
        'Will she be working tomorrow?',
        'Will they be playing cricket?',
        'Will he be traveling?',
        'Will we be waiting long?'
      ],
      interrogativeNegative: [
        'Will you not be studying?',
        "Won't you be studying?",
        'Will she not be working?',
        "Won't she be working?",
        "Won't they be playing?"
      ],
      wh: [
        'What will you be studying?',
        'When will she be working?',
        'Where will they be playing?',
        'Why will he be traveling?',
        'How long will we be waiting?'
      ]
    },
    usage: [
      'Actions in progress at a future time',
      'Polite inquiries about plans',
      'Future arrangements',
      'Predictions about the future',
      'Actions that will interrupt future events'
    ]
  },
  'future-perfect': {
    name: 'Future Perfect',
    category: 'Future',
    color: '#0E7490',
    icon: '✨',
    description: 'Used for actions that will be completed before a specific time in the future',
    structure: {
      affirmative: 'Subject + will + have + V3 + Object',
      negative: 'Subject + will + not + have + V3 + Object',
      interrogative: 'Will + Subject + have + V3 + Object?',
      interrogativeNegative: 'Will + Subject + not + have + V3 + Object?',
      wh: 'WH + will + Subject + have + V3 + Object?'
    },
    examples: {
      affirmative: [
        'I will have finished my work by 6 PM.',
        'She will have left by the time you arrive.',
        'They will have completed the project by Friday.',
        'He will have graduated by next year.',
        'We will have traveled to 10 countries by 2025.'
      ],
      negative: [
        'I will not have finished by then.',
        'She will not have left yet.',
        'They will not have completed it.',
        'He will not have graduated.',
        'We will not have traveled much.'
      ],
      interrogative: [
        'Will you have finished by 6 PM?',
        'Will she have left by then?',
        'Will they have completed it?',
        'Will he have graduated?',
        'Will we have traveled enough?'
      ],
      interrogativeNegative: [
        'Will you not have finished?',
        "Won't you have finished?",
        'Will she not have left?',
        "Won't she have left?",
        "Won't they have completed?"
      ],
      wh: [
        'What will you have finished?',
        'When will she have left?',
        'Why will they have completed?',
        'Where will he have graduated?',
        'How many will we have traveled?'
      ]
    },
    usage: [
      'Completion before a future time',
      'Future accomplishments',
      'Future experiences up to a point',
      'With "by", "by the time", "before"',
      'Making predictions about past actions'
    ]
  },
  'future-perfect-continuous': {
    name: 'Future Perfect Continuous',
    category: 'Future',
    color: '#155E75',
    icon: '🎯',
    description: 'Used for actions that will continue up to a point in the future',
    structure: {
      affirmative: 'Subject + will + have + been + V1+ing + Object',
      negative: 'Subject + will + not + have + been + V1+ing + Object',
      interrogative: 'Will + Subject + have + been + V1+ing + Object?',
      interrogativeNegative: 'Will + Subject + not + have + been + V1+ing + Object?',
      wh: 'WH + will + Subject + have + been + V1+ing + Object?'
    },
    examples: {
      affirmative: [
        'I will have been studying for three hours by 9 PM.',
        'She will have been working here for 10 years next month.',
        'They will have been playing for two hours by then.',
        'He will have been waiting for an hour.',
        'We will have been living here for a decade by 2025.'
      ],
      negative: [
        'I will not have been studying long.',
        'She will not have been working there long.',
        'They will not have been playing much.',
        'He will not have been waiting long.',
        'We will not have been living there long.'
      ],
      interrogative: [
        'Will you have been studying long?',
        'Will she have been working here?',
        'Will they have been playing?',
        'Will he have been waiting?',
        'Will we have been living here long?'
      ],
      interrogativeNegative: [
        'Will you not have been studying?',
        "Won't you have been studying?",
        'Will she not have been working?',
        "Won't she have been working?",
        "Won't they have been playing?"
      ],
      wh: [
        'How long will you have been studying?',
        'Where will she have been working?',
        'Why will they have been playing?',
        'Since when will he have been waiting?',
        'How long will we have been living?'
      ]
    },
    usage: [
      'Duration up to a future point',
      'Emphasis on duration in future',
      'Cause of future situation',
      'Future milestones with duration',
      'With "for" and "by" in the future'
    ]
  }
};

// Verb Forms Helper Data
const verbFormsExplanation = {
  v1: {
    name: 'Base Form (V1)',
    description: 'The original form of the verb',
    usage: [
      'Used with I, You, We, They in Simple Present',
      'Used after "do/does" and "did"',
      'Used after modal verbs (can, will, should, etc.)',
      'Used in imperative sentences'
    ],
    examples: [
      { verb: 'play', form: 'play', sentence: 'I play cricket.' },
      { verb: 'eat', form: 'eat', sentence: 'They eat pizza.' },
      { verb: 'go', form: 'go', sentence: 'We go to school.' },
      { verb: 'write', form: 'write', sentence: 'You write well.' }
    ]
  },
  v2: {
    name: 'Past Form (V2)',
    description: 'Used for past tense',
    usage: [
      'Used in Simple Past affirmative sentences',
      'Regular verbs: add -ed (play → played)',
      'Irregular verbs: unique forms (go → went)'
    ],
    examples: [
      { verb: 'play', form: 'played', sentence: 'I played cricket yesterday.' },
      { verb: 'eat', form: 'ate', sentence: 'They ate pizza last night.' },
      { verb: 'go', form: 'went', sentence: 'We went to school.' },
      { verb: 'write', form: 'wrote', sentence: 'You wrote a letter.' }
    ]
  },
  v3: {
    name: 'Past Participle (V3)',
    description: 'Used with "have/has/had" and "been"',
    usage: [
      'Used in Perfect tenses',
      'Used in Passive voice',
      'Regular verbs: same as V2 (play → played)',
      'Irregular verbs: unique forms (go → gone)'
    ],
    examples: [
      { verb: 'play', form: 'played', sentence: 'I have played cricket.' },
      { verb: 'eat', form: 'eaten', sentence: 'They have eaten pizza.' },
      { verb: 'go', form: 'gone', sentence: 'We have gone to school.' },
      { verb: 'write', form: 'written', sentence: 'You have written well.' }
    ]
  }
};

// S/ES Rules Explanation
const sEsRules = {
  title: 'When to Add S or ES to Verbs',
  description: 'In Simple Present Tense, we add S or ES to the base verb when the subject is third person singular (He, She, It, or singular nouns)',
  rules: [
    {
      rule: 'Add S',
      condition: 'For most verbs',
      examples: [
        { base: 'play', withS: 'plays', sentence: 'He plays cricket.' },
        { base: 'eat', withS: 'eats', sentence: 'She eats pizza.' },
        { base: 'run', withS: 'runs', sentence: 'It runs fast.' },
        { base: 'write', withS: 'writes', sentence: 'John writes stories.' }
      ]
    },
    {
      rule: 'Add ES',
      condition: 'When verb ends in: O, CH, SH, SS, X, Z',
      examples: [
        { base: 'go', withS: 'goes', sentence: 'She goes to school.', ending: 'O' },
        { base: 'watch', withS: 'watches', sentence: 'He watches TV.', ending: 'CH' },
        { base: 'wash', withS: 'washes', sentence: 'She washes dishes.', ending: 'SH' },
        { base: 'pass', withS: 'passes', sentence: 'He passes the test.', ending: 'SS' },
        { base: 'fix', withS: 'fixes', sentence: 'It fixes problems.', ending: 'X' },
        { base: 'buzz', withS: 'buzzes', sentence: 'The bee buzzes.', ending: 'Z' }
      ]
    },
    {
      rule: 'Change Y to IES',
      condition: 'When verb ends in consonant + Y',
      examples: [
        { base: 'study', withS: 'studies', sentence: 'He studies daily.' },
        { base: 'cry', withS: 'cries', sentence: 'The baby cries.' },
        { base: 'fly', withS: 'flies', sentence: 'The bird flies.' },
        { base: 'try', withS: 'tries', sentence: 'She tries hard.' }
      ],
      note: 'If Y comes after a vowel, just add S: play → plays, enjoy → enjoys'
    },
    {
      rule: 'Irregular Verbs',
      condition: 'Special cases',
      examples: [
        { base: 'have', withS: 'has', sentence: 'She has a car.' },
        { base: 'be', withS: 'is', sentence: 'He is happy.' },
        { base: 'do', withS: 'does', sentence: 'It does work.' }
      ]
    }
  ],
  whenToUse: [
    {
      subject: 'He, She, It',
      verb: 'Add S/ES',
      examples: ['He plays', 'She watches', 'It flies']
    },
    {
      subject: 'I, You, We, They',
      verb: 'Base Form (V1)',
      examples: ['I play', 'You watch', 'They fly']
    }
  ]
};

const TensesLearningModule = () => {
  const router = useRouter();
  const [selectedTense, setSelectedTense] = useState('simple-present');
  const [activeTab, setActiveTab] = useState('affirmative');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showVerbForms, setShowVerbForms] = useState(false);
  const [showSEsRules, setShowSEsRules] = useState(false);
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

  // Load dark mode preference
  useEffect(() => {
    const savedMode = getUserItem('darkMode', false);
    setDarkMode(savedMode);
  }, []);

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    setUserItem('darkMode', newMode);
  };

  const tenseData = tensesData[selectedTense];

  // Theme colors
  const bgGradient = darkMode 
    ? 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)'
    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  const cardBg = darkMode ? '#2d2d44' : 'white';
  const textColor = darkMode ? 'white' : '#1f2937';
  const borderColor = darkMode ? '#4a5568' : '#ddd';

  const tabOptions = [
    { key: 'affirmative', label: '✅ Affirmative' },
    { key: 'negative', label: '❌ Negative' },
    { key: 'interrogative', label: '❓ Interrogative' },
    { key: 'interrogativeNegative', label: '❓❌ Interrogative Negative' },
    { key: 'wh', label: '🤔 WH Questions' }
  ];

  const categories = {
    Present: Object.entries(tensesData).filter(([_, data]) => data.category === 'Present'),
    Past: Object.entries(tensesData).filter(([_, data]) => data.category === 'Past'),
    Future: Object.entries(tensesData).filter(([_, data]) => data.category === 'Future')
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: bgGradient,
      padding: '30px 20px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      color: textColor
    }}>
      {/* Dashboard Button - Top Right */}
      <div style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 1000,
        display: 'flex',
        gap: '12px'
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
        <button
          onClick={() => router.push('/dashboard')}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 24px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
            transition: 'all 0.3s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.3)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
          }}
        >
          <LayoutDashboard size={20} />
          Dashboard
        </button>
      </div>

      {/* Header */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto 30px',
        textAlign: 'center'
      }}>
        <h1 style={{
          fontSize: '48px',
          fontWeight: 'bold',
          color: 'white',
          marginBottom: '10px',
          textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
        }}>
          📚 English Tenses Learning
        </h1>
        <p style={{
          fontSize: '20px',
          color: 'rgba(255,255,255,0.9)',
          marginBottom: '20px'
        }}>
          Master all 12 English tenses with examples and explanations
        </p>

        {/* Helper Buttons */}
        <div style={{
          display: 'flex',
          gap: '15px',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginTop: '20px'
        }}>
          <button
            onClick={() => {
              setShowVerbForms(!showVerbForms);
              setShowSEsRules(false);
            }}
            style={{
              background: showVerbForms ? '#10B981' : 'white',
              color: showVerbForms ? 'white' : '#667eea',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
              transition: 'all 0.3s'
            }}
          >
            <Lightbulb size={20} />
            Understand V1, V2, V3
          </button>
          <button
            onClick={() => {
              setShowSEsRules(!showSEsRules);
              setShowVerbForms(false);
            }}
            style={{
              background: showSEsRules ? '#3B82F6' : 'white',
              color: showSEsRules ? 'white' : '#667eea',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 24px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
              transition: 'all 0.3s'
            }}
          >
            <Lightbulb size={20} />
            Learn S/ES Rules
          </button>
        </div>
      </div>

      {/* Verb Forms Explanation Section */}
      {showVerbForms && (
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto 30px',
          background: 'white',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            🎯 Understanding Verb Forms (V1, V2, V3)
          </h2>

          {Object.entries(verbFormsExplanation).map(([key, data]) => (
            <div key={key} style={{
              background: '#f9fafb',
              borderRadius: '15px',
              padding: '30px',
              marginBottom: '20px',
              borderLeft: '5px solid #667eea'
            }}>
              <h3 style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: '#667eea',
                marginBottom: '10px'
              }}>
                {data.name}
              </h3>
              <p style={{
                fontSize: '16px',
                color: '#6b7280',
                marginBottom: '15px'
              }}>
                {data.description}
              </p>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#1f2937',
                  marginBottom: '10px'
                }}>
                  📌 Usage:
                </h4>
                <ul style={{ paddingLeft: '20px' }}>
                  {data.usage.map((use, idx) => (
                    <li key={idx} style={{
                      fontSize: '16px',
                      color: '#4b5563',
                      marginBottom: '8px'
                    }}>
                      {use}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#1f2937',
                  marginBottom: '10px'
                }}>
                  💡 Examples:
                </h4>
                <div style={{ display: 'grid', gap: '10px' }}>
                  {data.examples.map((ex, idx) => (
                    <div key={idx} style={{
                      background: 'white',
                      borderRadius: '10px',
                      padding: '15px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '15px'
                    }}>
                      <span style={{
                        background: '#667eea',
                        color: 'white',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        minWidth: '80px',
                        textAlign: 'center'
                      }}>
                        {ex.verb}
                      </span>
                      <span style={{
                        fontSize: '20px',
                        color: '#667eea'
                      }}>
                        →
                      </span>
                      <span style={{
                        background: '#10B981',
                        color: 'white',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        minWidth: '80px',
                        textAlign: 'center'
                      }}>
                        {ex.form}
                      </span>
                      <span style={{
                        fontSize: '16px',
                        color: '#4b5563',
                        fontStyle: 'italic'
                      }}>
                        "{ex.sentence}"
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* S/ES Rules Explanation Section */}
      {showSEsRules && (
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto 30px',
          background: 'white',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '15px',
            textAlign: 'center'
          }}>
            📝 {sEsRules.title}
          </h2>
          <p style={{
            fontSize: '18px',
            color: '#6b7280',
            textAlign: 'center',
            marginBottom: '30px',
            lineHeight: '1.6'
          }}>
            {sEsRules.description}
          </p>

          {/* Quick Reference */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '15px',
            padding: '20px',
            marginBottom: '30px',
            color: 'white'
          }}>
            <h3 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '15px',
              textAlign: 'center'
            }}>
              ⚡ Quick Reference
            </h3>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '15px'
            }}>
              {sEsRules.whenToUse.map((item, idx) => (
                <div key={idx} style={{
                  background: 'rgba(255,255,255,0.2)',
                  borderRadius: '10px',
                  padding: '15px'
                }}>
                  <div style={{
                    fontWeight: 'bold',
                    fontSize: '18px',
                    marginBottom: '8px'
                  }}>
                    {item.subject}
                  </div>
                  <div style={{
                    fontSize: '16px',
                    marginBottom: '10px'
                  }}>
                    → {item.verb}
                  </div>
                  <div style={{
                    fontSize: '14px',
                    opacity: 0.9
                  }}>
                    {item.examples.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Rules */}
          {sEsRules.rules.map((rule, idx) => (
            <div key={idx} style={{
              background: '#f9fafb',
              borderRadius: '15px',
              padding: '30px',
              marginBottom: '20px',
              borderLeft: '5px solid #3B82F6'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                marginBottom: '15px'
              }}>
                <span style={{
                  background: '#3B82F6',
                  color: 'white',
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  fontWeight: 'bold'
                }}>
                  {idx + 1}
                </span>
                <div>
                  <h3 style={{
                    fontSize: '22px',
                    fontWeight: 'bold',
                    color: '#1f2937'
                  }}>
                    {rule.rule}
                  </h3>
                  <p style={{
                    fontSize: '16px',
                    color: '#6b7280',
                    marginTop: '5px'
                  }}>
                    {rule.condition}
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '12px' }}>
                {rule.examples.map((ex, exIdx) => (
                  <div key={exIdx} style={{
                    background: 'white',
                    borderRadius: '10px',
                    padding: '15px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{
                      background: '#EF4444',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      minWidth: '100px',
                      textAlign: 'center'
                    }}>
                      {ex.base}
                    </span>
                    <span style={{
                      fontSize: '24px',
                      color: '#3B82F6'
                    }}>
                      →
                    </span>
                    <span style={{
                      background: '#10B981',
                      color: 'white',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      minWidth: '100px',
                      textAlign: 'center'
                    }}>
                      {ex.withS}
                    </span>
                    {ex.ending && (
                      <span style={{
                        background: '#F59E0B',
                        color: 'white',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}>
                        Ends in: {ex.ending}
                      </span>
                    )}
                    <span style={{
                      fontSize: '16px',
                      color: '#4b5563',
                      fontStyle: 'italic',
                      flex: '1'
                    }}>
                      "{ex.sentence}"
                    </span>
                  </div>
                ))}
              </div>

              {rule.note && (
                <div style={{
                  marginTop: '15px',
                  padding: '12px',
                  background: '#FEF3C7',
                  borderRadius: '8px',
                  fontSize: '15px',
                  color: '#92400E'
                }}>
                  <strong>Note:</strong> {rule.note}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Sidebar Toggle Button */}
      <button
        onClick={() => setShowSidebar(!showSidebar)}
        style={{
          position: 'fixed',
          left: showSidebar ? '320px' : '20px',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'white',
          border: 'none',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
          transition: 'all 0.3s',
          zIndex: 1000
        }}
      >
        {showSidebar ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      {showSidebar && (
        <div style={{
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          width: '300px',
          background: 'white',
          boxShadow: '2px 0 20px rgba(0,0,0,0.1)',
          overflowY: 'auto',
          padding: '30px 20px',
          zIndex: 999
        }}>
          <h2 style={{
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px'
          }}>
            📖 All Tenses
          </h2>

          {Object.entries(categories).map(([category, tenses]) => (
            <div key={category} style={{ marginBottom: '25px' }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#6b7280',
                marginBottom: '12px',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                {category} Tenses
              </h3>
              {tenses.map(([key, data]) => (
                <button
                  key={key}
                  onClick={() => {
                    setSelectedTense(key);
                    setShowVerbForms(false);
                    setShowSEsRules(false);
                  }}
                  style={{
                    width: '100%',
                    background: selectedTense === key ? data.color : '#f3f4f6',
                    color: selectedTense === key ? 'white' : '#4b5563',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px 15px',
                    marginBottom: '8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '15px',
                    fontWeight: selectedTense === key ? 'bold' : 'normal',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <span style={{ fontSize: '20px' }}>{data.icon}</span>
                  <span>{data.name}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div style={{
        marginLeft: showSidebar ? '320px' : '0',
        transition: 'margin-left 0.3s'
      }}>
        {/* Navigation Buttons */}
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto 20px',
          display: 'flex',
          gap: '15px',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => router.push('/')}
            style={{
              background: 'white',
              color: '#667eea',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 20px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
              transition: 'all 0.3s'
            }}
          >
            <Home size={20} />
            Home
          </button>
        </div>

        {/* Tense Header */}
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto 30px',
          background: 'white',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '64px' }}>{tenseData.icon}</div>
            <div>
              <h1 style={{
                fontSize: '36px',
                fontWeight: 'bold',
                color: '#1f2937',
                marginBottom: '10px'
              }}>
                {tenseData.name}
              </h1>
              <p style={{
                fontSize: '18px',
                color: '#6b7280',
                lineHeight: '1.6'
              }}>
                {tenseData.description}
              </p>
            </div>
          </div>

          {/* Usage Points */}
          <div style={{
            background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
            borderRadius: '15px',
            padding: '25px',
            marginTop: '25px'
          }}>
            <h3 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#1f2937',
              marginBottom: '15px'
            }}>
              📌 When to Use:
            </h3>
            <ul style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'grid',
              gap: '10px'
            }}>
              {tenseData.usage.map((use, idx) => (
                <li key={idx} style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  fontSize: '16px',
                  color: '#4b5563'
                }}>
                  <span style={{
                    background: tenseData.color,
                    color: 'white',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </span>
                  <span>{use}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Structure Section */}
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto 30px',
          background: 'white',
          borderRadius: '25px',
          padding: '40px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '25px',
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}>
            <BookOpen size={32} color={tenseData.color} />
            Sentence Structures
          </h2>

          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '30px',
            flexWrap: 'wrap'
          }}>
            {tabOptions.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  background: activeTab === tab.key ? tenseData.color : '#f3f4f6',
                  color: activeTab === tab.key ? 'white' : '#6b7280',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px 20px',
                  fontSize: '15px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Structure Formula */}
          <div style={{
            background: `linear-gradient(135deg, ${tenseData.color}15 0%, ${tenseData.color}05 100%)`,
            borderLeft: `4px solid ${tenseData.color}`,
            borderRadius: '15px',
            padding: '25px',
            marginBottom: '30px'
          }}>
            <div style={{
              fontSize: '14px',
              color: '#6b7280',
              marginBottom: '8px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              Formula
            </div>
            <div style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: '#1f2937',
              fontFamily: 'monospace'
            }}>
              {tenseData.structure[activeTab]}
            </div>
          </div>

          {/* Examples */}
          <h3 style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#1f2937',
            marginBottom: '20px'
          }}>
            💡 Real-Life Examples:
          </h3>
          <div style={{
            display: 'grid',
            gap: '15px'
          }}>
            {tenseData.examples[activeTab].map((example, idx) => (
              <div
                key={idx}
                style={{
                  background: '#f9fafb',
                  borderRadius: '12px',
                  padding: '20px',
                  borderLeft: `4px solid ${tenseData.color}`,
                  transition: 'transform 0.2s',
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
              >
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '15px'
                }}>
                  <div style={{
                    background: tenseData.color,
                    color: 'white',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </div>
                  <p style={{
                    fontSize: '17px',
                    color: '#1f2937',
                    lineHeight: '1.6',
                    margin: 0
                  }}>
                    {example}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Practice Tip */}
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          background: 'linear-gradient(135deg, #FCD34D 0%, #F59E0B 100%)',
          borderRadius: '25px',
          padding: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          color: 'white',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '15px' }}>💪</div>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px' }}>
            Practice Tip
          </h3>
          <p style={{ fontSize: '16px', opacity: 0.95, lineHeight: '1.6' }}>
            Try creating your own sentences using the {tenseData.name} structure. 
            Practice with different subjects and objects to master this tense!
          </p>
        </div>
      </div>
    </div>
  );
};

export default TensesLearningModule;