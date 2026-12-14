export type ArtefactKind =
  | 'swapcards'
  | 'ticket'
  | 'ecg'
  | 'pill'
  | 'kanban'
  | 'ledger'
  | 'tag'
  | 'sticker'
  | 'leaf';

export interface ArchitectureNode {
  id: string;
  label: string;
  layer: 'ui' | 'api' | 'data';
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ProjectArchitecture {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  columnHeadings?: [string, string, string];
  routes?: string[];
  dataModel?: string[];
  improvements?: string[];
}

export interface ProjectChallenge {
  problem: string;
  solution: string;
}

export interface ProjectMediaItem {
  src: string;
  kind: 'desktop' | 'mobile';
  caption: string;
  alt: string;
  width: number;
  height: number;
  provenance: 'real' | 'mockup';
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  category: string[];
  year: string;
  color: string;
  accentColor: string;
  peel: {
    ground: string;
    accent: string;
  };
  artefact: ArtefactKind;
  rotate: number;
  simple: {
    problem: string;
    built: string;
  };
  deep: {
    problem: string;
    built: string;
  };
  features: string[];
  stack: string[];
  challenges: ProjectChallenge[];
  links: {
    github?: string;
    live?: string;
    demo?: string;
    private?: boolean;
    privateLive?: boolean;
  };
  media: ProjectMediaItem[];
  architecture?: ProjectArchitecture;
  status: 'published' | 'verify';
}

export const PROJECTS: Project[] = [
  {
    slug: 'skillswap',
    title: 'SkillSwap',
    tagline: 'Peer-to-peer skill exchange platform where you teach one skill to learn another.',
    category: ['Full-stack', 'AI'],
    year: '2025',
    color: '#2B4BFF',
    accentColor: '#C8F031',
    peel: { ground: '#2B4BFF', accent: '#C8F031' },
    artefact: 'swapcards',
    rotate: -1.6,
    simple: {
      problem: 'Learning a new skill is often gated behind expensive courses or one-way tutorials.',
      built:
        'A skill-exchange platform where people trade skills instead of money: you teach one thing and learn another through live chat, video sessions, and practice quizzes.',
    },
    deep: {
      problem: 'Coordinating peer-to-peer skill bartering requires real-time presence, matching, and engagement loops.',
      built:
        'Built with React, Tailwind CSS, and Firebase. Includes real-time chat backed by Firestore, peer video calls via the Jitsi Meet API, gamification (XP, badges, streaks), and AI-generated practice quizzes.',
    },
    features: [
      'Real-time 1-on-1 chat powered by Cloud Firestore',
      'Embedded peer video sessions using Jitsi Meet API',
      'Gamification loop with XP, badges, and learning streaks',
      'AI-generated practice quizzes for skill reinforcement',
    ],
    stack: [
      'React.js',
      'Tailwind CSS',
      'Firebase',
      'Firestore',
      'Jitsi Meet API',
      'AI API integrations',
      'Git',
      'GitHub',
      'Vercel',
      'Render',
      'Postman',
      'AI-assisted development',
    ],
    challenges: [
      {
        problem: 'Keeping chat messages and session state in sync without heavy polling.',
        solution: 'Used Firestore real-time snapshot listeners scoped to active match rooms.',
      },
      {
        problem: 'Embedding live peer video without building custom WebRTC signaling servers.',
        solution: 'Integrated Jitsi Meet API with room tokens scoped per skill-exchange session.',
      },
    ],
    links: {
      live: 'https://skillswap-learnnearn-in.web.app/',
      github: 'https://github.com/yogzxx16/skillswap-app',
    },
    media: [
      {
        src: '/projects/skillswap/desktop-1.webp',
        kind: 'desktop',
        caption: 'Learning journey dashboard with performance score, daily streak, and live activity.',
        alt: 'SkillSwap dashboard showing performance score, daily streak, and blurred live activity panel',
        width: 1024,
        height: 475,
        provenance: 'real',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React + Tailwind UI', layer: 'ui' },
        { id: 'jitsi', label: 'Jitsi Meet + AI Quiz', layer: 'api' },
        { id: 'firestore', label: 'Firebase Auth & Firestore', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'jitsi', label: 'video / quiz' },
        { from: 'ui', to: 'firestore', label: 'realtime sync' },
        { from: 'jitsi', to: 'firestore', label: 'XP & streaks' },
      ],
      routes: [
        '/ (discover & match)',
        '/chat/:roomId (Firestore thread)',
        '/session/:roomId (Jitsi call)',
        '/quiz/:topic (AI practice)',
      ],
      dataModel: [
        'users: { uid, teachSkills[], learnSkills[], xp, streak }',
        'matches: { id, participants[], status, createdAt }',
        'messages: { roomId, senderId, text, timestamp }',
      ],
      improvements: [
        'Add calendar scheduling with timezone normalization for live swaps',
        'Verify skill-category count metrics before publishing stats',
      ],
    },
    status: 'published',
  },
  {
    slug: 'pulse-link',
    title: 'Pulse-Link',
    tagline: 'Emergency blood-donor matching backend with priority state transitions.',
    category: ['Full-stack', 'Health'],
    year: '2025',
    color: '#FF5A36',
    accentColor: '#F4F0E6',
    peel: { ground: '#FF5A36', accent: '#F4F0E6' },
    artefact: 'ecg',
    rotate: 1.4,
    simple: {
      problem: 'During medical emergencies, finding compatible nearby blood donors manually wastes critical minutes.',
      built:
        'An emergency blood-donor matching system that filters available donors by blood group and location and tracks urgent request states.',
    },
    deep: {
      problem: 'Emergency requests must prioritise compatible donors quickly while enforcing valid request lifecycle transitions.',
      built:
        'Built with Node.js, Express.js, and REST APIs. Features a donor-filtering algorithm matching blood requests to available donors, a high-priority emergency workflow with explicit state transitions, and location/blood-group query endpoints.',
    },
    features: [
      'Blood-group compatibility and location query endpoints',
      'Donor-to-request filtering algorithm',
      'High-priority emergency workflow with state transitions',
      'RESTful Express.js backend architecture',
    ],
    stack: ['Node.js', 'Express.js', 'REST APIs', 'MongoDB', 'authentication', 'Git', 'GitHub'],
    challenges: [
      {
        problem: 'Preventing invalid status jumps on active emergency blood requests.',
        solution: 'Modeled explicit state transitions (requested â†’ matched â†’ fulfilled/cancelled) in the Express route handlers.',
      },
    ],
    links: {
      github: 'https://github.com/yogzxx16/Pulse-Link',
    },
    media: [
      {
        src: '/projects/pulse-link/desktop-1.webp',
        kind: 'desktop',
        caption: 'Emergency blood-request queue, donor compatibility matcher, and request lifecycle.',
        alt: 'Pulse-Link dashboard showing active blood requests, donor matching engine, and request lifecycle transitions',
        width: 1024,
        height: 464,
        provenance: 'mockup',
      },
    ],
    architecture: {
      nodes: [
        { id: 'client', label: 'Request & Donor Client', layer: 'ui' },
        { id: 'api', label: 'Express REST + Matcher', layer: 'api' },
        { id: 'store', label: 'Donors & Requests Store', layer: 'data' },
      ],
      edges: [
        { from: 'client', to: 'api', label: 'REST JSON' },
        { from: 'api', to: 'store', label: 'filter & state' },
      ],
      routes: [
        'GET /api/donors?bloodGroup=&location=',
        'POST /api/requests (create emergency)',
        'PATCH /api/requests/:id/state (transition)',
      ],
      dataModel: [
        'donor: { id, bloodGroup, location, available }',
        'bloodRequest: { id, bloodGroup, priority, state, matchedDonorId }',
      ],
      improvements: [
        'Add geospatial radius indexing for donor proximity',
        'Add webhook/SMS dispatch hooks for urgent alerts',
      ],
    },
    status: 'published',
  },
  {
    slug: 'outreachiq',
    title: 'OutreachIQ',
    tagline: 'AI-powered B2B outreach workspace with lead scoring and pitch-deck generation.',
    category: ['Full-stack', 'AI'],
    year: '2026',
    color: '#FFC93C',
    accentColor: '#2B4BFF',
    peel: { ground: '#FFC93C', accent: '#2B4BFF' },
    artefact: 'kanban',
    rotate: -1.8,
    simple: {
      problem: 'Sales teams spend hours researching leads and writing bespoke outreach decks before every call.',
      built:
        'An AI-assisted B2B outreach workspace built at a hackathon that scores leads, generates tailored pitch decks, and tracks outreach stages.',
    },
    deep: {
      problem: 'Combining lead qualification, generative pitch creation, and pipeline tracking inside one fast hackathon workflow.',
      built:
        'Built with React, Tailwind CSS, Node.js, and external AI APIs. Automates lead scoring, generates structured pitch decks, and organises prospects in a CRM-style pipeline.',
    },
    features: [
      'Automated AI lead scoring from prospect context',
      'Generated pitch-deck outlines tailored to each lead',
      'CRM-style kanban tracking of outreach stages',
    ],
    stack: ['React.js', 'Tailwind CSS', 'Node.js', 'AI API integrations', 'authentication', 'Git', 'GitHub', 'Postman'],
    challenges: [
      {
        problem: 'Keeping AI-generated pitch output structured enough for consistent UI rendering.',
        solution: 'Enforced structured JSON prompt schemas on the Node.js API layer before passing data to the React pipeline.',
      },
    ],
    links: {
      github: 'https://github.com/yogzxx16/OutreachIQ-buildthaon',
    },
    media: [
      {
        src: '/projects/outreachiq/desktop-1.webp',
        kind: 'desktop',
        caption: 'Lead scoring, AI pitch-deck outline generator, and outreach pipeline kanban.',
        alt: 'OutreachIQ dashboard showing lead scoring, AI generated pitch deck outline, and CRM kanban pipeline',
        width: 1024,
        height: 505,
        provenance: 'mockup',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React CRM Kanban UI', layer: 'ui' },
        { id: 'node', label: 'Node.js + External AI API', layer: 'api' },
        { id: 'crm', label: 'Leads & Decks Store', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'node', label: 'score / generate' },
        { from: 'node', to: 'crm', label: 'pipeline state' },
      ],
      routes: [
        '/pipeline (CRM board)',
        '/leads/:id (score & generated deck)',
      ],
      dataModel: [
        'lead: { id, company, score, stage }',
        'pitchDeck: { leadId, slides[], generatedAt }',
      ],
      improvements: [
        'Add background job queue for batch deck generation',
      ],
    },
    status: 'published',
  },
  {
    slug: 'medreminder',
    title: 'MedReminder',
    tagline: 'Voice-guided medication and daily vitals tracker designed for elderly users.',
    category: ['Health'],
    year: '2025',
    color: '#0F5C4B',
    accentColor: '#C8F031',
    peel: { ground: '#0F5C4B', accent: '#F4F0E6' },
    artefact: 'pill',
    rotate: 1.5,
    simple: {
      problem: 'Elderly users often miss doses or struggle with small text-heavy reminder apps.',
      built:
        'A voice-guided medication manager that speaks reminders aloud, tracks medicine stock levels, and logs daily vitals.',
    },
    deep: {
      problem: 'Medication adherence requires clear audio cues coupled with accurate remaining-stock tracking.',
      built:
        'Built with HTML5/CSS3, JavaScript, Node.js, and the Web Speech API. Synchronises spoken voice notifications with medicine inventory updates and daily vitals logging.',
    },
    features: [
      'Spoken medication reminders using the Web Speech API',
      'Medicine stock tracking synchronised with dose confirmations',
      'Daily vitals log alongside scheduled doses',
    ],
    stack: ['HTML5/CSS3', 'JavaScript', 'Node.js', 'Web Speech API', 'Git', 'GitHub', 'Vercel'],
    challenges: [
      {
        problem: 'Ensuring voice alerts stay aligned with actual remaining pill counts.',
        solution: 'Bound dose-taken confirmations directly to stock decrement and low-stock alert triggers.',
      },
    ],
    links: {
      live: 'https://dev-dynamos-med-reminder.vercel.app/',
      github: 'https://github.com/yogzxx16/DEV-DYNAMOS-MedReminder',
    },
    media: [
      {
        src: '/projects/medreminder/mobile-1.webp',
        kind: 'mobile',
        caption: 'Medication schedule card with dose verification and inventory refill view.',
        alt: 'MedReminder mobile screen showing Aspirin 8:00 am schedule and medication inventory',
        width: 364,
        height: 464,
        provenance: 'real',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'Voice-Guided Web UI', layer: 'ui' },
        { id: 'speech', label: 'Web Speech + Node API', layer: 'api' },
        { id: 'meds', label: 'Schedule & Vitals Data', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'speech', label: 'TTS triggers' },
        { from: 'speech', to: 'meds', label: 'stock & logs' },
      ],
      routes: [
        '/ (today schedule & voice cues)',
        '/medications (stock & dosage)',
        '/vitals (daily log)',
      ],
      dataModel: [
        'medication: { id, name, scheduleTime, stockCount }',
        'vitalLog: { date, metric, value }',
      ],
      improvements: [
        'Verify multilingual speech synthesis support across target browsers',
        'Add caregiver summary export',
      ],
    },
    status: 'published',
  },
  {
    slug: 'ciniverse',
    title: 'Ciniverse',
    tagline: 'Fast movie discovery app with debounced TMDB search and persistent watchlists.',
    category: ['Full-stack'],
    year: '2025',
    color: '#FF5A36',
    accentColor: '#1B1B1F',
    peel: { ground: '#FF5A36', accent: '#1B1B1F' },
    artefact: 'ticket',
    rotate: -1.3,
    simple: {
      problem: 'Browsing movies across genres and keeping a personal watchlist often feels cluttered and slow.',
      built:
        'A responsive movie discovery web app with instant genre filtering, detail views, a profile page, and a persistent watchlist saved in your browser.',
    },
    deep: {
      problem: 'Keystroke-by-keystroke TMDB API queries cause unnecessary network chatter and rate-limit pressure.',
      built:
        'Built with React, Vite, Tailwind CSS, React Router, and the TMDB API. Implements a custom debounce hook to reduce API calls during search and genre filtering, persistent browser-storage watchlists, and Vercel deployment.',
    },
    features: [
      'Debounced live search and genre filtering against TMDB',
      'Persistent watchlist stored in browser storage',
      'Dedicated profile and movie detail routes via React Router',
      'Deployed on Vercel with responsive mobile layout',
    ],
    stack: ['React.js', 'Vite', 'Tailwind CSS', 'React Router', 'TMDB API', 'Vercel', 'Git', 'GitHub'],
    challenges: [
      {
        problem: 'Rapid typing in the search bar triggered redundant TMDB requests and stale UI states.',
        solution: 'Created a custom debounce hook paired with effect cleanup to cancel outdated updates.',
      },
    ],
    links: {
      live: 'https://cineverse-yogzxx16.vercel.app/',
      github: 'https://github.com/yogzxx16/Cineverse',
    },
    media: [
      {
        src: '/projects/ciniverse/desktop-1.webp',
        kind: 'desktop',
        caption: 'Movie discovery hero with search bar, watch trailer action, and navigation.',
        alt: 'Ciniverse home screen showing Discover. Explore. Review. hero and movie search bar',
        width: 1024,
        height: 485,
        provenance: 'real',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React + Router Views', layer: 'ui' },
        { id: 'tmdb', label: 'Debounced TMDB Client', layer: 'api' },
        { id: 'storage', label: 'Browser Storage Watchlist', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'tmdb', label: 'debounced query' },
        { from: 'ui', to: 'storage', label: 'read / write' },
      ],
      routes: [
        '/ (trending & search)',
        '/movie/:id (cast & details)',
        '/profile (saved watchlist)',
      ],
      dataModel: [
        'watchlistItem: { id, title, posterPath, voteAverage, addedAt }',
        'filterState: { query, genreId, page }',
      ],
      improvements: [
        'Add AbortController cancellation for in-flight TMDB fetches',
        'Support exporting/importing watchlists as JSON',
      ],
    },
    status: 'published',
  },
  {
    slug: 'createon-software',
    title: 'CreateOn Software',
    tagline: 'Create. Learn. Grow.',
    category: ['Full-stack'],
    year: '2026',
    color: '#2B4BFF',
    accentColor: '#C8F031',
    peel: { ground: '#2B4BFF', accent: '#C8F031' },
    artefact: 'sticker',
    rotate: 1.7,
    simple: {
      problem:
        'Create. Learn. Grow. Establishing an agile, high-performance agency and brand platform for custom web applications and client digital transformations.',
      built:
        'Built a modern digital presence for my own software brand, focused on delivering websites, web applications, and digital experiences. Designed a responsive interface with dedicated sections for services, projects, clients, and the development process, alongside analytics and website tracking integrations.',
    },
    deep: {
      problem:
        'Create. Learn. Grow. Establishing an agile, high-performance agency and brand platform for custom web applications and client digital transformations.',
      built:
        'Built a modern digital presence for my own software brand, focused on delivering websites, web applications, and digital experiences. Designed a responsive interface with dedicated sections for services, projects, clients, and the development process, alongside analytics and website tracking integrations.',
    },
    features: [
      'Dedicated sections for services, projects, clients, and the development process',
      'Responsive, high-craft interface engineered for client conversions',
    ],
    stack: ['React.js', 'TypeScript', 'Vite', 'Tailwind CSS', 'Git', 'GitHub', 'Vercel'],
    challenges: [],
    links: {
      live: 'https://createon-software.vercel.app/',
      github: 'https://github.com/yogzxx16/Createon-Software',
    },
    media: [
      {
        src: '/projects/createon-software/desktop-1.webp',
        kind: 'desktop',
        caption: 'CreateOn Software landing page with hero headline and process preview.',
        alt: 'CreateOn Software landing page showing digital design and development hero section',
        width: 1024,
        height: 472,
        provenance: 'real',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React + TypeScript + Tailwind UI', layer: 'ui' },
        { id: 'tracking', label: 'Analytics & Tracking', layer: 'api' },
        { id: 'hosting', label: 'Vercel Hosting', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'tracking', label: 'page events' },
        { from: 'ui', to: 'hosting', label: 'static build' },
      ],
      columnHeadings: ['Sections', 'Built With', "What I'd improve"],
      routes: [
        'Hero ("Create. Learn. Grow.")',
        'Services & development process',
        'Projects & clients showcase',
      ],
      dataModel: [
        'React.js, TypeScript & Vite',
        'Tailwind CSS responsive UI',
        'Analytics & tracking integrations',
        'Deployed on Vercel',
      ],
      improvements: [
        'Add interactive project preview filters on the work showcase',
        'Refine analytics event tracking across client inquiry CTAs',
      ],
    },
    status: 'published',
  },
  {
    slug: 'ecommerce-app',
    title: 'E-Commerce Web Application',
    tagline: 'A storefront web application with product browsing, a cart and a checkout flow.',
    category: ['Full-stack'],
    year: '2025',
    color: '#FF5A36',
    accentColor: '#FFC93C',
    peel: { ground: '#C8F031', accent: '#1B1B1F' },
    artefact: 'tag',
    rotate: -1.4,
    simple: {
      problem: 'A storefront web application with product browsing, a cart and a checkout flow.',
      built: 'A storefront web application with product browsing, a cart and a checkout flow.',
    },
    deep: {
      problem: 'A storefront web application with product browsing, a cart and a checkout flow.',
      built: 'A storefront web application with product browsing, a cart and a checkout flow.',
    },
    features: [],
    stack: ['React.js', 'Vite', 'Tailwind CSS', 'Vercel', 'Git', 'GitHub'],
    challenges: [],
    links: {
      live: 'https://yogz-e-commerce-website.vercel.app/',
      github: 'https://github.com/yogzxx16/E-commerce-frontend',
    },
    media: [
      {
        src: '/projects/ecommerce-app/desktop-1.webp',
        kind: 'desktop',
        caption: 'Storefront hero with product showcase and cart navigation.',
        alt: 'NovaStore e-commerce storefront hero with featured product and shop button',
        width: 1024,
        height: 476,
        provenance: 'real',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React + Vite + Tailwind Storefront', layer: 'ui' },
        { id: 'flow', label: 'Cart & Checkout Flow', layer: 'api' },
        { id: 'hosting', label: 'Vercel Storefront', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'flow', label: 'browse & cart' },
        { from: 'ui', to: 'hosting', label: 'static build' },
      ],
      columnHeadings: ['Pages & Flows', 'Components & Stack', "What I'd improve"],
      routes: [
        'Storefront hero (NovaStore)',
        'Product browsing catalog',
        'Shopping cart & checkout flow',
      ],
      dataModel: [
        'React.js + Vite frontend',
        'Tailwind CSS layout & styling',
        'Deployed on Vercel (Git & GitHub)',
      ],
      improvements: [
        'Persist cart state reliably across reloads and checkout steps',
        'Connect storefront catalog and orders to a backend API',
      ],
    },
    status: 'published',
  },
  {
    slug: 'krishimitra-os',
    title: 'KrishiMitra-OS',
    tagline: 'Smart Agriculture & Farmer Support Operating System',
    category: ['Full-stack', 'AI'],
    year: '2026',
    color: '#0F5C4B',
    accentColor: '#FFC93C',
    peel: { ground: '#0F5C4B', accent: '#FFC93C' },
    artefact: 'leaf',
    rotate: 1.2,
    simple: {
      problem:
        'Empowering agricultural communities by bridging the tech divide with accessible, multilingual smart farming tools and data-driven crop insights.',
      built:
        'Open-source agricultural operating system providing farmers with crop advisory, disease diagnostics, weather tracking, and localized resource management tools.',
    },
    deep: {
      problem:
        'Empowering agricultural communities by bridging the tech divide with accessible, multilingual smart farming tools and data-driven crop insights.',
      built:
        'Open-source agricultural operating system providing farmers with crop advisory, disease diagnostics, weather tracking, and localized resource management tools.',
    },
    features: [
      'Smart crop advisory heuristics and yield optimization recommendations',
      'Plant disease diagnosis pipeline with actionable treatment insights',
    ],
    stack: [
      'Python',
      'React.js',
      'Node.js',
      'FastAPI',
      'Machine Learning',
      'Tailwind CSS',
      'MongoDB',
      'authentication',
      'Git',
      'GitHub',
      'Render',
      'Postman',
      'AI API integrations',
      'AI-assisted development',
    ],
    challenges: [],
    links: {
      github: 'https://github.com/yogzxx16/KrishiMitra-OS',
    },
    media: [
      {
        src: '/projects/krishimitra-os/desktop-1.webp',
        kind: 'desktop',
        caption: 'Digital advisory hero and farmer service tiles for crop suitability and markets.',
        alt: 'KrishiMitra-OS dashboard showing crop diversification advisory and farmer service cards',
        width: 1024,
        height: 469,
        provenance: 'real',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React + Tailwind Farmer UI', layer: 'ui' },
        { id: 'api', label: 'FastAPI + Node.js + ML', layer: 'api' },
        { id: 'db', label: 'MongoDB Data Store', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'api', label: 'advisory / diagnosis' },
        { from: 'api', to: 'db', label: 'MongoDB' },
      ],
      columnHeadings: ['Modules', 'Backend & ML', "What I'd improve"],
      routes: [
        'Crop diversification & yield advisory',
        'Plant disease diagnosis & treatment',
        'Weather tracking & farmer service tiles',
      ],
      dataModel: [
        'React.js + Tailwind CSS + auth',
        'Python FastAPI & Node.js APIs',
        'ML diagnosis + external AI APIs',
        'MongoDB (hosted on Render)',
      ],
      improvements: [
        'Cache weather and crop advisory responses for low-connectivity areas',
        'Evaluate disease diagnosis accuracy across varied leaf lighting',
      ],
    },
    status: 'published',
  },
  {
    slug: 'minutos-erp',
    title: 'Minutos ERP',
    tagline: 'Modular ERP platform for employee, project and task management.',
    category: ['Full-stack'],
    year: '2026',
    color: '#1B1B1F',
    accentColor: '#C8F031',
    peel: { ground: '#1B1B1F', accent: '#C8F031' },
    artefact: 'ledger',
    rotate: -1.5,
    simple: {
      problem: 'Teams often scatter employee records, departments, projects, tasks, and permissions across disconnected tools.',
      built:
        'Developing a full-stack ERP platform that brings employee management, departments, projects, tasks and workflows into one system, with different access levels for different roles.',
    },
    deep: {
      problem: 'Enforcing fine-grained role permissions, secure session rotation, and real-time updates across modular business domains.',
      built:
        'Developing a modular full-stack ERP platform using React, TypeScript, Node.js, Express.js, MongoDB, Redis, Socket.io, and Tailwind CSS with RBAC middleware, JWT refresh-token rotation, and real-time notifications.',
    },
    features: [
      'Role-based access control (RBAC) with multiple organisational roles and permissions',
      'RESTful APIs with Node.js, Express.js, TypeScript and MongoDB',
      'JWT authentication with refresh-token rotation and Redis-backed sessions',
      'Real-time notifications with Socket.io',
      'Modular business domains for maintainability and scalability',
    ],
    stack: [
      'React.js',
      'TypeScript',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Redis',
      'Socket.io',
      'Tailwind CSS',
      'authentication',
      'Git',
      'GitHub',
      'Vercel',
      'Render',
      'Postman',
    ],
    challenges: [],
    links: {
      privateLive: true,
    },
    media: [
      {
        src: '/projects/minutos-erp/desktop-1.webp',
        kind: 'desktop',
        caption: 'Modular ERP overview with JWT/Redis status, RBAC table, and business domains.',
        alt: 'Minutos ERP dashboard showing JWT session status, Socket.io, MongoDB health, and RBAC matrix',
        width: 1024,
        height: 381,
        provenance: 'mockup',
      },
    ],
    architecture: {
      nodes: [
        { id: 'ui', label: 'React UI', layer: 'ui' },
        { id: 'api', label: 'Express API (RBAC, JWT)', layer: 'api' },
        { id: 'db', label: 'MongoDB + Redis / Socket.io', layer: 'data' },
      ],
      edges: [
        { from: 'ui', to: 'api', label: 'REST + JWT' },
        { from: 'api', to: 'db', label: 'MongoDB / Redis' },
        { from: 'api', to: 'ui', label: 'Socket.io events' },
      ],
      columnHeadings: ['Modules & Access', 'Backend & Data', "What I'd improve"],
      routes: [
        'Employees & departments module',
        'Projects, tasks & workflows module',
        'RBAC across organisational roles',
      ],
      dataModel: [
        'Node.js + Express REST + MongoDB',
        'JWT refresh-token rotation',
        'Redis-backed session store',
        'Socket.io real-time notifications',
      ],
      improvements: [
        'Add audit logging for role and permission changes across modules',
        'Add reconnection replay for missed Socket.io notifications',
      ],
    },
    status: 'published',
  },
];

export function getVisibleProjects(includeVerify = !import.meta.env.PROD): Project[] {
  if (includeVerify) return PROJECTS;
  return PROJECTS.filter((p) => p.status === 'published');
}

export function getProjectCategories(projects: Project[]): string[] {
  const set = new Set<string>();
  projects.forEach((p) => {
    p.category.forEach((c) => set.add(c));
  });
  return ['All', ...Array.from(set)];
}

export function getProjectBySlug(slug: string, includeVerify = !import.meta.env.PROD): Project | undefined {
  return getVisibleProjects(includeVerify).find((p) => p.slug === slug);
}
