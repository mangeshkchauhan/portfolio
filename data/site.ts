/** Everything the page says. Components render this; they never hardcode copy. */

export const site = {
  name: 'Mangesh Kumar',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://mangeshkumar.in',
  email: 'mangeshkrm123@gmail.com',
  title: 'Mangesh Kumar, software engineer',
  description:
    'Software engineer working across web, mobile and backend. Senior Frontend Engineer at StayNow, and I run Milemarker Labs.',
  resume: '/resume.pdf',
  links: [
    { label: 'GitHub', href: 'https://github.com/mangeshkchauhan' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mangeshkchauhan/' },
    { label: 'X', href: 'https://twitter.com/mangeshkchauhan' },
  ],
} as const

export const nav = [
  { label: 'Work', href: '#work' },
  { label: 'Milemarker Labs', href: '#lab' },
  { label: 'Projects', href: '#projects' },
  { label: 'Say hello', href: '#contact' },
] as const

export const hero = {
  heading: 'I build software, then take it up a hill',
  lede: 'I’m Mangesh, a software engineer. I build web and mobile apps at StayNow, and I run my own lab, Milemarker Labs.',
  flag: { name: 'Milemarker Labs', note: 'The lab I run' },
  hint: { sun: 'Pull the sun down', moon: 'Pull the moon down' },
} as const

export type Job = {
  id: string
  company: string
  role: string
  where: string
  /** First month, as year and month. Each job lasts until the next one starts. */
  from: readonly [number, number]
  dates: string
  summary: string
  points: readonly string[]
  /** Measured before and after. */
  measures?: readonly { what: string; before: string; after: string }[]
  stack: string
}

export const work = {
  heading: 'Where I’ve worked',
  jobs: [
    {
      id: 'staynow',
      company: 'StayNow',
      role: 'Senior Frontend Engineer',
      where: 'Texas, USA, remote',
      from: [2025, 4],
      dates: 'April 2025 to now',
      summary:
        'I lead frontend on web and mobile for an AI trip planner and hotel booking product with more than 5,000 active users. We’re a team of six to eight, and I’ve mentored two engineers.',
      measures: [
        { what: 'Frames a second in the React Native app', before: '30', after: '58' },
        { what: 'Lighthouse performance score on mobile web', before: '25', after: '65' },
        { what: 'JavaScript on first load of the home page', before: '1,010 KB', after: '501 KB' },
      ],
      points: [
        'Built group chat, direct messages and AI itineraries that stream in as they’re written, over WebSockets and SSE.',
        'Got rid of the app’s most common crashes on Android and iOS with bounded caches that work offline first.',
        'Added backend features in NestJS and GraphQL: front desk chat, marketplace orders, loyalty rewards and notifications.',
      ],
      stack: 'React, Next.js, React Native, Expo, NestJS, GraphQL, MongoDB, Redis, Cloudflare Workers',
    },
    {
      id: 'fountane',
      company: 'Fountane Makerspace',
      role: 'Software Engineer I, then II',
      where: 'Hyderabad, India, remote',
      from: [2023, 3],
      dates: 'March 2023 to April 2025',
      summary: 'Built a hotel booking platform on web, iOS and Android, so guests could book with hotels directly.',
      points: [
        'Designed the app’s state layer, with normalised caching over typed GraphQL.',
        'Added Stripe payments, and server rendering that improved search and load times.',
      ],
      stack: 'Next.js, React Native, Redux Toolkit, GraphQL, Node.js, Firebase',
    },
    {
      id: 'byjus',
      company: 'BYJU’S',
      role: 'Software Engineer I',
      where: 'Bengaluru, India, remote',
      from: [2022, 6],
      dates: 'June 2022 to February 2023',
      summary: 'Built the React interface for BYJU’S Tuition Centres and automated how it was deployed.',
      points: ['Proved out an in-house recording system that cut the cost of third-party recording by 75%.'],
      stack: 'React, Redux, Node.js',
    },
    {
      id: 'epsilon',
      company: 'Epsilon',
      role: 'Software Engineer Intern',
      where: 'Bengaluru, India, remote',
      from: [2022, 1],
      dates: 'January to June 2022',
      summary: 'Where I started: accessible, responsive React components for an enterprise design system.',
      points: [],
      stack: 'React, SCSS',
    },
  ] satisfies Job[] as readonly Job[],
} as const

export const lab = {
  heading: 'I run Milemarker Labs',
  lede: 'It’s my own software lab, open since November 2026. I choose the problems, then design, build and run what comes out. Two products are live.',
  url: 'https://milemarkerlabs.com',
  cta: 'Visit Milemarker Labs',
  products: [
    {
      name: 'Coach',
      url: 'https://coach.milemarkerlabs.com',
      what: 'Reads your Strava history and tells you how fit you are, and what to do today.',
      how: 'The sync picks up where it left off when Strava’s rate limit stops it. The chat streams from a language model I host myself.',
      screen: 'coach',
      cap: '#ffc629',
    },
    {
      name: 'Expeditions',
      url: 'https://expeditions.milemarkerlabs.com',
      what: 'Compares what Indian trek operators really charge, with every departure date.',
      how: '483 treks from 10 operators. It adds back the tax, transport and permits an operator leaves out, and measures routes on real terrain.',
      screen: 'expeditions',
      cap: '#ff7a45',
    },
  ],
  built: 'Both products are TypeScript throughout: React and Hono on Cloudflare Workers, with Postgres.',
  pass: {
    name: 'Bali Pass, 4,950 m',
    heading: 'This is Bali Pass',
    caption: 'I walked it in September 2024, then measured the route for Expeditions. The model is cut from real elevation data.',
    alt: 'A card model of the mountains around Bali Pass in Uttarakhand, with the walking route drawn over them, a milestone for each product and a flag on the pass',
  },
} as const

export const projects = {
  heading: 'Other things I’ve built',
  items: [
    {
      name: 'SIAA',
      line: 'Membership and events for medical students',
      year: '2025',
      what: 'The home of a student-run medical education group in India, where members join, pay and find events.',
      points: ['Students sign up and pay the membership fee online.', 'An events calendar, with an admin side where the team adds and edits events.'],
      stack: 'Next.js, Supabase, Razorpay and Radix',
      screen: 'siaa',
      url: 'https://siaaorg.in',
      card: '#e0b74f',
      ink: '#1d1503',
    },
    {
      name: 'Anurag Ray',
      line: 'A portfolio for a Web3 tokenomics architect',
      year: '2025',
      what: 'A portfolio for a Web3 tokenomics architect.',
      points: ['A career timeline, a working process and a world map of projects, under a night sky.', 'Set up so new roles and quotes are added in plain data files.'],
      stack: 'Next.js, Framer Motion, Radix and Tailwind',
      screen: 'anurag-ray',
      url: 'https://anurag-portfolio-amber.vercel.app',
      source: 'https://github.com/mangeshkchauhan/anurag-portfolio',
      quote: 'The delivery was incredibly fast and the design is absolutely stunning. Highly professional and reliable developer.',
      card: '#3a1f9c',
      ink: '#ffffff',
    },
    {
      name: 'smartGPT',
      line: 'A landing page for a chat with your PDFs',
      year: '2023',
      what: 'The landing page and sign-in for a tool to ask your PDFs questions.',
      points: ['Sign-in runs through Kinde. The chat behind it was never finished.'],
      stack: 'Next.js, Kinde and Tailwind',
      screen: 'smartgpt',
      url: 'https://smart-gpt-phi.vercel.app',
      source: 'https://github.com/mangeshkchauhan/smartGPT',
      card: '#a9c8ff',
      ink: '#0c1f4a',
    },
    {
      name: 'Tokenomy',
      line: 'A consultancy that designs token economies',
      year: '2025',
      what: 'The site of a consultancy that designs token economies for Web3 projects.',
      points: ['I built the first version in 2025. It has been relaunched with a new look since.'],
      stack: 'Next.js, Motion and Tailwind',
      screen: 'tokenomy',
      // Its own headline is cut off on a phone.
      phone: false,
      url: 'https://tokenomy-nu.vercel.app',
      card: '#c8bdf0',
      ink: '#221a45',
    },
  ] as readonly {
    name: string
    /** A few words for the card. The rest is for when it's open. */
    line: string
    year: string
    what: string
    points: readonly string[]
    stack: string
    /** Its pictures: public/screens/<screen>-wide-720, -wide-1440 and -phone. */
    screen: string
    phone?: boolean
    url: string
    source?: string
    quote?: string
    /** The card's colour, from the project's own site, and the ink on it. */
    card: string
    ink: string
  }[],
} as const

export const skills = {
  heading: 'What I work with',
  groups: [
    { name: 'Web', items: 'React, Next.js, Vite, TanStack Router and Query, Redux Toolkit, Tailwind' },
    { name: 'Mobile', items: 'React Native, Expo, Reanimated, FlashList, MMKV, EAS' },
    { name: 'Backend and data', items: 'Node.js, NestJS, Hono, GraphQL, WebSockets, Postgres, MongoDB, Redis, BullMQ' },
    { name: 'Running it', items: 'Cloudflare Workers, GitHub Actions, Sentry, Crashlytics, PostHog, Stripe' },
    { name: 'Testing', items: 'Vitest, Jest, Playwright, Maestro' },
  ],
} as const

export const contact = {
  heading: 'Say hello',
  body: 'Tell me what you’re building, or which hill I should go up next.',
} as const
