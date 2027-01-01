export interface QuickFact {
  label: string;
  value: string;
}

export interface InterestItem {
  title: string;
  note: string;
}

export interface CreationItem {
  index: string;
  title: string;
  summary: string;
  tools: string;
  details: string[];
}

export interface JourneyStep {
  label: string;
  title: string;
  note: string;
}

export const PROFILE = {
  greeting: 'Hello... I am',
  name: 'M.Nithish',
  fullName: 'Nithish M',
  tagline: 'Curious mind, creative soul.',
  bio: "I'm an AI and Data Science student from Thanjavur, Tamil Nadu, studying in Chennai. I enjoy exploring ideas, building things from scratch, discovering hills and waterfalls, and keeping little memories along the way.",
  aboutLong:
    'Technology is one of my interests, but it is not the only thing that defines me. I like learning through experience, trying unfamiliar tools, appreciating nature and open skies, and spending meaningful time with friends and family.',
  // Assembled at runtime to deter naive static email harvesters
  email: ['nithish1436m', 'gmail.com'].join('@'),
  location: 'Thanjavur & Chennai, India',
  details: [
    { label: 'Hometown', value: 'Thanjavur, Tamil Nadu' },
    { label: 'Current city', value: 'Chennai, Tamil Nadu' },
    { label: 'Studying', value: 'B.Tech AI & Data Science' },
    { label: 'College', value: 'Sri Sairam (2023–2027)' },
  ] satisfies QuickFact[],
  socials: [
    { label: 'LinkedIn', handle: 'M-NITHISH', href: 'https://www.linkedin.com/in/M-NITHISH/' },
    { label: 'GitHub', handle: 'NITHIZ-M', href: 'https://github.com/NITHIZ-M' },
  ],
  interests: [
    {
      title: 'Exploring places',
      note: 'Travelling beyond the usual surroundings — hills, waterfalls, mountains, and quiet natural landscapes.',
    },
    {
      title: 'Nature & photography',
      note: 'Noticing small details in clouds, open skies, and shifting views, capturing moments worth revisiting.',
    },
    {
      title: 'Creativity & design',
      note: 'Experimenting with visual ideas, thoughtful layouts, and projects that blend imagination with craft.',
    },
    {
      title: 'Technology & building',
      note: 'Exploring apps, web development, and new tools — building something from scratch and seeing it work.',
    },
    {
      title: 'Friends & family',
      note: 'Shared outings, honest conversations, and simple everyday moments with the people who matter most.',
    },
    {
      title: 'Book publishing',
      note: 'Independent publishing on Amazon KDP — turning creative ideas into structured print-ready editions.',
    },
  ] satisfies InterestItem[],
  creations: [
    {
      index: '01',
      title: 'Doodle Space',
      summary: 'An infinite-canvas digital whiteboard.',
      tools: 'React · TypeScript · Tailwind · Vite · Capacitor',
      details: [
        'A cross-platform note-taking and doodling app for web, Android, and iOS giving users an open space to sketch, write, and organise ideas on an infinite canvas.',
        'Includes 8+ shape and annotation tools with Bézier smoothing, a custom HSL color studio, and JSON workspace backup & restore.',
      ],
    },
    {
      index: '02',
      title: 'SanctuAI',
      summary: 'Context-aware mental health text redactor.',
      tools: 'Python · TensorFlow · spaCy · Flask · REST API',
      details: [
        'Led a 4-member team to build an NLP tool combining NER, sentiment analysis, and rule-based classifiers to reach ~92% redaction accuracy across sensitive categories.',
        'Exposed a Flask REST API for batch processing 100+ documents per request, sharply reducing manual sanitization effort.',
      ],
    },
    {
      index: '03',
      title: 'AI Buyer Agent',
      summary: 'An autonomous NLP negotiation agent.',
      tools: 'Python · NLTK · Rasa · Dialogflow · REST API',
      details: [
        'Engineered a 3-stage negotiation pipeline covering intent classification, counter-offer generation, and acceptance evaluation for procurement and e-commerce.',
        'Designed with a modular REST-compatible architecture ready to plug into third-party marketplace APIs.',
      ],
    },
    {
      index: '04',
      title: 'N-Lab',
      summary: 'A native Android utility application.',
      tools: 'Kotlin · XML · Android',
      details: [
        'Focused on practical image and document workflows including image-to-JPG and image-to-PDF conversion.',
        'An exploration into document generation and lightweight media processing on Android.',
      ],
    },
    {
      index: '05',
      title: 'Book Publishing',
      summary: 'Independent publishing via Amazon KDP.',
      tools: 'Amazon KDP · Layout Design · Print',
      details: [
        'Independent book publisher working on Amazon KDP, combining concept development, thoughtful page structure, and clean print layout.',
      ],
    },
    {
      index: '06',
      title: 'Other Explorations',
      summary: 'Full-stack sprints & curious prototypes.',
      tools: 'Full Stack · AR/VR · AI · Web & Mobile',
      details: [
        'Smart OPD Queue & Appointment System built during a full-stack internship sprint at Fluezen Technology with UI, REST backend, and JWT authentication.',
        'Augmented and virtual reality concepts for sustainable farming, plus AI-assisted plant and crop analysis experiments.',
      ],
    },
  ] satisfies CreationItem[],
  journey: [
    {
      label: '2023',
      title: 'Beginning my college journey',
      note: 'Started studying Artificial Intelligence and Data Science at Sri Sairam Engineering College, Chennai.',
    },
    {
      label: 'Learning',
      title: 'Exploring & building',
      note: 'Gradually picked up programming, web and mobile apps, databases, APIs, and creative design through coursework and curiosity.',
    },
    {
      label: 'Community',
      title: 'Hackathons & AIRO 5.0',
      note: 'Took part in technical events and coordinated AIRO 5.0, a national-level symposium organised by the AI & DS department.',
    },
    {
      label: 'Milestones',
      title: 'Recent highlights',
      note: '1st Prize at Innovators Day 2025 (SMVEC 24-hour hackathon), 1st Prize at RMKCET symposium, Advanced ML internship at CodSoft, React.js internship at CodTech, and a placement milestone with CTS in 2026.',
    },
  ] satisfies JourneyStep[],
  values: [
    { title: 'Stay curious', note: 'Keep asking questions and exploring unfamiliar things.' },
    { title: 'Keep learning', note: 'Treat every experience as a chance to grow.' },
    { title: 'Create & experiment', note: 'Give ideas a chance by trying them out.' },
    { title: 'Value the journey', note: 'Appreciate the people, places, and moments along the way.' },
    { title: 'Keep it genuine', note: 'Be comfortable learning, changing, and being myself.' },
  ],
  exploring: [
    'Programming & problem-solving fundamentals',
    'App & web development',
    'AI & data science',
    'Independent book publishing & print design',
    'Discovering new places & collecting memories',
  ],
  memoryCollections: [
    'Travel diaries',
    'Hills & waterfalls',
    'Sky moments',
    'Friends',
    'College life',
    'Behind the scenes',
  ],
  journalPrompts: [
    'Something new I learned',
    'A place I would like to visit again',
    'A memorable day with friends',
    'A project that taught me something',
  ],
};
