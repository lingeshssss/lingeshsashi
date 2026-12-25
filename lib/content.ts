// Sources: owner-provided résumé (December 2026 PDF; earlier DOCX), portfolio
// brief, credential screenshot, the CampusOS public sign-in page, and project
// documentation (Scarlet, InternMatch AI). No private contact data.
export const profile = {
  name: "Lingesh Sashi Kumar",
  shortName: "Lingesh",
  university: "Rutgers University–New Brunswick",
  school: "School of Arts and Sciences",
  degree: "B.S. in Computer Science and Data Science (CS&DS)",
  graduation: "May 2030",
  highSchool: {
    name: "Bridgewater-Raritan High School",
    qualification: "High School Diploma",
    year: "2026",
  },
  github: "https://github.com/lingeshssss",
  youtube: "https://www.youtube.com/@2fast-m3",
  email: "lingeshsashi@gmail.com",
  linkedin: "https://www.linkedin.com/in/lingesh-sashi-kumar-b62770265/",
  resumePdf: "/lingesh-sashi-kumar-resume.pdf",
  credentialsUrl:
    "https://learn.microsoft.com/en-us/users/lingeshsashikumar-4285/credentials/certifications",
  skills: ["Java", "Python", "SQL", "JavaScript", "React", "Next.js", "Azure"],
  skillGroups: [
    {
      title: "Languages",
      items: ["Java", "Python", "SQL", "JavaScript"],
    },
    {
      title: "Frameworks & tools",
      items: [
        "React",
        "Next.js",
        "Node.js",
        "FastAPI",
        "Git",
        "GitHub Actions",
        "Playwright",
        "Docker",
        "Claude Code",
      ],
    },
    {
      title: "Cloud & AI",
      items: [
        "Microsoft Azure",
        "Cloudflare Workers",
        "Claude API",
        "Prompt Engineering",
      ],
    },
    {
      title: "Security",
      items: [
        "Vulnerability Assessment",
        "Threat Research",
        "Risk Analysis",
        "Security Compliance",
        "IAM",
        "Incident Response",
      ],
    },
  ],
};
// A catalog entry. `engineering` and `results` are optional deeper sections
// for projects documented beyond the résumé; `caption` describes the figure.
export type Project = {
  slug: string;
  title: string;
  category: string;
  label: string;
  year: string;
  description: string;
  summary: string;
  problem: string;
  role: string;
  technologies: string[];
  scope: string[];
  built: string;
  approach: string;
  engineering?: { title: string; body: string; points?: string[] }[];
  outcome: string;
  results?: string[];
  note: string;
  /** The project's bullets on the résumé page, as on the PDF résumé. */
  resume?: string[];
  caption?: string;
  /** App screenshots shown as a strip on the project page. */
  screens?: { src: string; label: string; alt: string }[];
  repository: string | null;
  demo: string | null;
  screenshot: string | null;
  screenshotAlt: string | null;
};
export const projects: Project[] = [
  {
    slug: "scarlet",
    title: "Scarlet",
    category: "Web applications",
    label: "Live · invite-only",
    year: "2026",
    description:
      "A free, invite-only iPhone web app that alerts Rutgers students the moment a closed course section opens up.",
    summary:
      "Scarlet watches the sections you care about and sends a push notification to your iPhone when a seat opens, even when the app is closed and the phone is locked, so you can register in WebReg right away. It runs on Cloudflare’s free tier for $0 a month.",
    problem:
      "Popular Rutgers sections fill up, and seats open at random times when other students drop. Checking the schedule by hand means missing openings. Scarlet does the checking and tells you the moment a seat is free.",
    role: "Solo: design, build, testing, deployment",
    technologies: [
      "Cloudflare Workers",
      "D1/SQLite",
      "Serverless",
      "PWA",
      "Web Push",
      "JavaScript",
      "GitHub Actions",
      "Playwright",
    ],
    scope: [
      "Installable iPhone app (Progressive Web App) with a native iOS look and feel: Watchlist, Search, Activity, and Settings tabs, bottom sheets, and light and dark mode",
      "Search the full catalog by course name, course code, section index, or instructor; browse by subject; filter by day, time, and open or closed status",
      "Watch one section, several, or a whole course (optionally filtered by instructor); pause, resume, and remove watches",
      "Push notifications for openings, with one-tap copy of the section index and a direct WebReg link",
      "A clear status on every watch: Open, Closed, Monitoring, Paused, Unknown, Stale, or Delivery failed. A section only shows as Open if a successful check confirmed it less than 3 minutes ago",
      "Activity history of openings and alerts",
      "Invite-only accounts with no passwords: an invite link to join, a recovery code, and short-lived codes to link more devices. Users can sign out other sessions and delete their account",
      "Admin dashboard: monitor health, Rutgers response times, free-tier usage against limits, invites, users, recent openings, and a clearly labelled simulated-opening test that can never be mistaken for real availability",
    ],
    built:
      "I designed, built, tested, and deployed Scarlet on my own in December 2026, using Claude Code for AI pair programming. It is a Progressive Web App with a vanilla JavaScript front end (no framework, no build step) on a serverless Cloudflare back end: Workers, D1, Cron Triggers, and Web Push. It is in daily use by me and a friend.",
    approach:
      "A cron trigger runs every minute and checks Rutgers’ public open-sections endpoint twice, every 30 seconds, matching Rutgers’ own 30-second cache. Each check makes one request per campus no matter how many people are watching, to stay polite to Rutgers; each response lists about 12,000 open section numbers. Changes for watched sections become openings, alerts, and queued notifications.",
    engineering: [
      {
        title: "Fitting in 10 ms of CPU",
        body: "Cloudflare’s free plan allows 10 ms of CPU per invocation. The first deploy measured 24–36 ms per cron run, so I profiled the poll path and cut it down:",
        points: [
          "Each Rutgers check runs in its own invocation over a service binding (WorkerEntrypoint RPC)",
          "The response is validated with a single native regex pass",
          "Only suspicious responses are hashed",
          "The full open list is stored at most every ~2 minutes",
          "Measured in production afterwards: ~7 ms per cron run and 4–6 ms per check",
        ],
      },
      {
        title: "Reliability safeguards",
        body: "A glitch at Rutgers must never turn into a wave of false alerts, and a retry must never send one twice.",
        points: [
          "A distributed lease prevents overlapping runs, and every write is fenced so a stale run can’t overwrite newer data",
          "Each check’s state changes, opening events, and notification queue are written in one atomic database batch, with idempotency keys so retries never create duplicate alerts",
          "Failed or suspicious responses (empty, or sudden huge drops or spikes) never change state; they are held until confirmed four times in a row",
          "Timeouts, retries, exponential backoff, and Rutgers’ Retry-After header are all honoured",
        ],
      },
      {
        title: "Notifications",
        body: "Alerts go through a durable outbox. Each push is encrypted per RFC 8291 and signed with VAPID, sent in small parallel batches, retried with backoff, and expired after 15 minutes. Dead subscriptions are disabled automatically, and delivery retries run on every cycle, even when Rutgers is down.",
      },
      {
        title: "A 20 MB catalog on a free tier",
        body: "Rutgers’ full catalog is a 20 MB JSON file, too big to parse within the Worker’s free-tier CPU limit. A daily GitHub Actions job parses it instead and writes only the rows that changed (about 16,000 sections across 2 terms and 3 campuses). It also builds a compressed client catalog of about 1.4 MB in versioned chunks, which phones download once and search locally, so search is instant and costs no server reads.",
      },
      {
        title: "Security",
        body: "No Rutgers credentials are ever collected, and the app never automates registration.",
        points: [
          "HttpOnly __Host- session cookies, with only hashed tokens stored",
          "CSRF protection: an Origin check plus a required custom header",
          "A strict Content Security Policy and rate limiting",
          "An allow-list of push-service hosts to prevent server-side request forgery",
          "Protection against moving one device’s notifications to another account",
        ],
      },
      {
        title: "Testing and CI",
        body: "GitHub Actions runs lint, a secret scan, every test, a production build check, and a dependency audit on every push.",
        points: [
          "16 unit tests (node:test)",
          "9 integration scenarios that run the real Worker locally against a fake Rutgers server and a fake push service that decrypts and verifies every notification",
          "2 end-to-end UI tests in WebKit with iPhone emulation (Playwright)",
        ],
      },
    ],
    outcome:
      "Scarlet is live on Cloudflare’s free tier at $0 a month. In its first week in production (December 12–18, 2026) it was in daily use by me and a friend.",
    results: [
      "Caught 11 real seat openings, including General Chemistry, and delivered the alerts to my iPhone while the app was closed",
      "14 alerts sent, 0 failed, 0 retries needed",
      "Alerts handed to Apple’s push service within ~3 s of detecting an opening (0.4–2.8 s, 1.7 s on average; measured on the server, not on the phone)",
    ],
    note: "Independent student project, not affiliated with Rutgers University. Scarlet is invite-only and its repository is private, so there is no public link; the screenshots are from my own account. Details come from the project’s documentation and production logs.",
    resume: [
      "Built and deployed a serverless web app that sends iPhone push alerts when closed Rutgers course sections open, checking every 30 seconds across about 12,000 open sections per campus",
      "Caught 11 real seat openings in its first production week, with 14 of 14 alerts sent successfully and handed to Apple’s push service in 1.7 seconds on average",
      "Profiled and cut CPU time per scheduled run from 24–36 ms to about 7 ms, keeping the app within a 10 ms limit and at $0/month hosting",
      "Set up CI to run unit, integration, and end-to-end tests, a secret scan, and a dependency audit on every push",
    ],
    caption:
      "Scarlet’s four tabs, captured from my own account in a desktop browser. The app is invite-only, so these screenshots are the public preview.",
    screens: [
      {
        src: "/projects/scarlet/watchlist.png",
        label: "Watchlist",
        alt: "Scarlet Watchlist tab in dark mode: General Chemistry sections with their index numbers, instructor and meeting times, each marked Closed, under a Monitoring status checked 44 seconds ago",
      },
      {
        src: "/projects/scarlet/search.png",
        label: "Search",
        alt: "Scarlet Search tab: a search field for course, code, index or instructor, filter chips for subject, open or closed status and days, and a list of subjects to browse",
      },
      {
        src: "/projects/scarlet/activity.png",
        label: "Activity",
        alt: "Scarlet Activity tab listing alerts, including two General Chemistry seat openings on December 18 sent to 2 of 2 devices, and several test notifications",
      },
      {
        src: "/projects/scarlet/settings.png",
        label: "Settings",
        alt: "Scarlet Settings tab: seat alerts turned on, options to send a test notification or turn alerts off, and the devices receiving alerts",
      },
    ],
    repository: null,
    demo: null,
    screenshot: "/projects/scarlet/watchlist.png",
    screenshotAlt:
      "Scarlet Watchlist tab in dark mode, showing General Chemistry sections being monitored",
  },
  {
    slug: "internmatch-ai",
    title: "InternMatch AI",
    category: "AI applications",
    label: "In development",
    year: "2026",
    description:
      "A full-stack app that finds internship postings, scores them against your profile, and quotes the exact text behind every result.",
    summary:
      "InternMatch AI gathers internship postings from public job feeds, scores each one against a user’s skills, preferred titles, and locations, and checks the eligibility rules each posting states.",
    problem:
      "Internship postings state eligibility rules, such as graduation dates, GPA minimums, and work authorization, inside long descriptions. InternMatch AI checks those rules against a user’s profile and shows the exact posting text behind each result, so a match can be checked rather than taken on trust.",
    role: "Developer",
    technologies: [
      "Python",
      "FastAPI",
      "Next.js",
      "SQLite/PostgreSQL",
      "Docker",
    ],
    scope: [
      "Gathers internship postings from public job feeds",
      "Scores each posting against a user’s skills, preferred titles, and locations",
      "Checks the graduation-date, GPA, and work-authorization rules stated in each posting",
      "Quotes the exact posting text behind each result",
      "Marks each requirement as pass, fail, or unknown; missing facts stay unknown instead of being guessed",
    ],
    built:
      "I built a full-stack app with a Python and FastAPI back end and a Next.js front end that gathers internship postings from public job feeds, scores each one against a user’s profile, and checks the eligibility rules each posting states, quoting the text behind every result.",
    approach:
      "The back end is Python and FastAPI on SQLite or PostgreSQL, with a Next.js interface and Docker for local services. Each eligibility requirement is evaluated separately as pass, fail, or unknown, and every result keeps the exact posting text it came from.",
    outcome:
      "The project is a working development build; its documentation notes it is not yet a completed production platform. No usage or matching-accuracy metrics are claimed.",
    note: "Details come from my résumé and the project’s public repository documentation. The hosted deployment needs further configuration, so no public demo or screenshots are shown.",
    resume: [
      "Built a full-stack app that gathers internship postings from public job feeds and scores each one against a user’s skills, preferred titles, and locations",
      "Checks graduation date, GPA, and work authorization rules in each posting and quotes the exact text behind each result",
    ],
    caption:
      "Typographic plate. No public demo or screenshot is available yet.",
    repository: null,
    demo: null,
    screenshot: null,
    screenshotAlt: null,
  },
  {
    slug: "campus-os",
    title: "CampusOS",
    category: "Web applications",
    label: "Public sign-in available",
    year: "2026",
    description:
      "A full-stack student companion connecting six academic workflows.",
    summary:
      "Class scheduling, deadline tracking, calendar synchronization, textbook price comparison, grade forecasting, and academic planning in one responsive application.",
    problem:
      "College work spans schedules, deadlines, textbooks, and grades. CampusOS brings these academic workflows into a single student companion.",
    role: "Developer",
    technologies: ["React", "Node.js", "Google Calendar API"],
    scope: [
      "Class scheduling and deadline tracking",
      "Calendar synchronization and calendar-ready .ics exports",
      "Textbook price comparison",
      "Grade forecasting and academic planning",
      "Natural-language and syllabus parsing into assignments and grading schemas",
    ],
    built:
      "I consolidated six academic workflows into a responsive full-stack application and engineered automated data pipelines that turn natural-language input and syllabus content into structured assignments, grading schemas, and calendar-ready exports.",
    approach:
      "The résumé documents React and Node.js, with the Google Calendar API for calendar integration. The parsing pipelines connect unstructured academic information with structured assignments and calendar data.",
    outcome:
      "The résumé documents an implementation spanning six academic workflows. No usage, performance, or adoption metrics have been supplied.",
    note: "Implementation details are drawn from my résumé. The public sign-in page was reviewed; authenticated workflows and source code have not been independently tested for this portfolio.",
    repository: null,
    demo: "https://www.campusos.dev",
    screenshot: "/campusos-sign-in.webp",
    screenshotAlt:
      "CampusOS public sign-in page, with a green introductory panel and email and Google sign-in options",
    resume: [
      "Combined six academic workflows in one full-stack web app, including class scheduling, deadline tracking, calendar sync, textbook price comparison, and grade forecasting",
      "Engineered pipelines that turn natural-language input and syllabi into assignments, grading schemas, and .ics exports",
    ],
    caption:
      "CampusOS public sign-in page. Authenticated app features are outside the scope of this preview.",
  },
  {
    slug: "marketpilot-ai",
    title: "MarketPilot AI",
    category: "AI applications",
    label: "Personal project",
    year: "2026",
    description:
      "A personal AI assistant for market analysis and predictive insights.",
    summary:
      "An AI assistant using the Claude API and Python to analyze real-time and historical market data and generate buy/sell recommendations.",
    problem:
      "MarketPilot AI explores how an AI assistant can bring current market conditions and historical data together to inform market analysis.",
    role: "Developer",
    technologies: ["Python", "Claude API"],
    scope: [
      "Real-time and historical market-data analysis",
      "AI-generated buy/sell recommendations",
      "Predictive insights combining current conditions and forward-looking trend analysis",
    ],
    built:
      "I built a personal AI assistant using the Claude API to analyze market data and generate recommendations, and designed a predictive insight layer combining current conditions with forward-looking trend analysis.",
    approach:
      "Python and the Claude API are the documented technologies. The project combines market-data analysis with an AI-driven recommendation and predictive-insight layer.",
    outcome:
      "The résumé records the assistant and predictive-insight layer. No trading performance, recommendation accuracy, or financial returns are claimed.",
    note: "This overview is based on my résumé. The supplied deployment requires Vercel access, so a public demo and application screenshots are not available here.",
    resume: [
      "Built a personal AI assistant that analyzes real-time and historical market data to generate buy/sell recommendations",
    ],
    caption:
      "Typographic plate. The deployment is access-restricted, so no public screenshot is shown.",
    repository: null,
    demo: null,
    screenshot: null,
    screenshotAlt: null,
  },
];
export const experience = [
  {
    section: "work",
    type: "Internship",
    title: "AI Intern",
    organization: "Codestax",
    dates: "Feb 2026 – Apr 2026",
    description:
      "Improved and simplified the end-user experience of an AI-powered application through iterative testing and design feedback.",
    bullets: [
      "Improved and simplified the end-user experience of an AI-powered application through iterative testing and design feedback.",
    ],
  },
  {
    section: "work",
    type: "Internship",
    title: "Cybersecurity Intern",
    organization:
      "New Jersey Cybersecurity & Communications Integration Cell (NJCCIC)",
    dates: "Jun 2025 – Aug 2025",
    description:
      "Researched government-network vulnerabilities and emerging public-sector threats, documenting findings to support risk assessment and incident response readiness.",
    bullets: [
      "Researched and analyzed security vulnerabilities across government networks and systems, supporting statewide efforts to identify and mitigate cyber risk.",
      "Investigated emerging threats and attack vectors affecting public-sector IT infrastructure, documenting findings to support risk assessment and incident response readiness.",
    ],
  },
  {
    section: "work",
    type: "Instruction & digital operations",
    title: "Assistant Instructor & Head of Digital Operations",
    organization: "Prince Martial Arts",
    dates: "Sep 2024 – Sep 2026",
    description:
      "Ran the school’s website and social media accounts while helping teach classes for students across skill levels.",
    bullets: [
      "Ran the school’s website and social media accounts while helping teach classes for students across skill levels.",
    ],
  },
  {
    section: "work",
    type: "Entrepreneurship",
    title: "Client website development",
    organization: "Web-design business",
    dates: null,
    description: "Built websites for clients through my web-design business.",
    bullets: ["Built websites for clients through my web-design business."],
  },
  {
    section: "community",
    type: "Volunteer",
    title: "Volunteer AI/ML Instructor",
    organization: "Community Temple Program",
    dates: null,
    description:
      "Designed and taught an introductory AI/ML curriculum for middle and high school students, translating technical concepts into accessible lessons.",
    bullets: [
      "Designed and taught an introductory AI/ML curriculum for middle and high school students.",
    ],
  },
  {
    section: "leadership",
    type: "Leadership",
    title: "Founder & President",
    organization: "Automotive Engineering and Design Club",
    dates: "1 year",
    description:
      "Founded the Automotive Engineering and Design Club and led it as president for one year.",
    bullets: ["Founded and led the club for one year."],
  },
  {
    section: "leadership",
    type: "Activities",
    title: "Robotics & forensics",
    organization: "Clubs & competition",
    dates: null,
    description:
      "Robotics Club member for one year and Forensics Club participant for three years. Also participated in FIRST Robotics Team 303 and debate, as shared in my portfolio brief.",
    bullets: [
      "Robotics Club member (1 year); Forensics Club (3 years).",
      "FIRST Robotics Team 303 and debate participation; karate brown belt.",
    ],
  },
];
// Status and exact dates reflect the supplied Microsoft credential screenshot,
// not a live verification request. The expired credential is retained as history.
export const certifications = [
  {
    name: "Microsoft Certified: Azure AI Engineer Associate",
    earned: "December 28, 2024",
    expires: "December 28, 2026",
    status: "Active",
  },
  {
    name: "Microsoft Certified: Azure AI Apps and Agents Developer Associate",
    earned: "August 9, 2026",
    expires: "August 9, 2027",
    status: "Active",
  },
  {
    name: "Microsoft Certified: Security, Compliance, and Identity Fundamentals",
    earned: "July 31, 2025",
    expires: null,
    status: "Active",
  },
  {
    name: "Microsoft Certified: Azure AI Fundamentals",
    earned: "April 3, 2024",
    expires: null,
    status: "Active",
  },
  {
    name: "Microsoft Certified: Azure Data Scientist Associate",
    earned: "July 10, 2025",
    expires: null,
    status: "Expired",
  },
];
export const biography = [
  "I’m Lingesh, a first-year undergraduate at Rutgers University–New Brunswick’s School of Arts and Sciences, pursuing a B.S. in Computer Science and Data Science (CS&DS), with an expected graduation in May 2030. I’m interested in the ways software can make everyday life easier.",
  "My interests span software engineering, AI and machine learning, cloud computing, and cybersecurity. As a Cybersecurity Intern at NJCCIC, I researched security vulnerabilities and emerging threats affecting public-sector systems. At Codestax, I helped improve an AI application’s user experience through testing and design feedback.",
  "I also build client websites, have administered digital operations at Prince Martial Arts, and designed and taught an introductory AI/ML curriculum for middle and high school students through a community temple program. Sharing what I’m learning is part of how I keep learning myself.",
  "Outside of software, I founded an automotive engineering club and served as its president, participated in FIRST Robotics Team 303 and debate, and practice karate as a brown belt. I served as an assistant instructor at Prince Martial Arts from September 2024 to September 2026.",
];
// Personal interests, as stated by the owner. Album titles use official styling;
// credits and release years were checked against public discography records
// (ICEMAN: Drake solo album, released May 15, 2026). Cover art was supplied by
// the owner and is shown only to identify each album; it remains the property
// of the respective artists and labels. No streaming links, listening data,
// released tracks, equipment, or industry affiliations are claimed.
export type Album = {
  title: string;
  short?: string;
  credit: string;
  year: string;
  cover: string;
  coverAlt: string;
};
export const music = {
  intro:
    "Music is one of my biggest interests outside of school and software. These are the artists I keep coming back to, and the projects I’d point anyone toward first.",
  favorite: {
    artist: "Future",
    note: "Future is my favorite artist. Narrowing his catalog down to five wasn’t easy, but these are the ones.",
    albums: [
      {
        title: "WE DON’T TRUST YOU",
        credit: "Future & Metro Boomin",
        year: "2024",
        cover: "/albums/we-dont-trust-you.jpg",
        coverAlt:
          "WE DON’T TRUST YOU cover: Metro Boomin and Future in suits on a desert flat at night",
      },
      {
        title: "MIXTAPE PLUTO",
        credit: "Future",
        year: "2024",
        cover: "/albums/mixtape-pluto.jpg",
        coverAlt:
          "MIXTAPE PLUTO cover: a brick house at night with windows and door glowing pink",
      },
      {
        title: "High Off Life",
        credit: "Future",
        year: "2020",
        cover: "/albums/high-off-life.jpg",
        coverAlt:
          "High Off Life cover: black-and-white photo of Future with arms outstretched",
      },
      {
        title: "The WIZRD",
        credit: "Future",
        year: "2019",
        cover: "/albums/the-wizrd.jpg",
        coverAlt:
          "The WIZRD cover: Future in an orange-tinted forest framed by a purple border",
      },
      {
        title: "DS2",
        credit: "Future",
        year: "2015",
        cover: "/albums/ds2.jpg",
        coverAlt:
          "DS2 cover: blue and purple ink clouds beside a boxed FUTURE DS2 logo",
      },
    ] as Album[],
  },
  alsoEnjoy: ["NAV", "Metro Boomin", "Drake"],
  drake: {
    artist: "Drake",
    note: "Drake has one of the deepest catalogs out there. These are my favorite projects of his.",
    albums: [
      {
        title: "Her Loss",
        credit: "Drake & 21 Savage",
        year: "2022",
        cover: "/albums/her-loss.jpg",
        coverAlt:
          "Her Loss cover: close-up portrait of a woman with braids and dramatic lashes on a lavender background",
      },
      {
        title: "ICEMAN",
        credit: "Drake",
        year: "2026",
        cover: "/albums/iceman.jpg",
        coverAlt:
          "ICEMAN cover: a crystal-covered glove making an OK sign above an ICEMAN bead bracelet",
      },
      {
        title: "Views",
        credit: "Drake",
        year: "2016",
        cover: "/albums/views.jpg",
        coverAlt:
          "Views cover: Drake sitting on the edge of the CN Tower under a stormy sky",
      },
      {
        title: "Scorpion",
        credit: "Drake",
        year: "2018",
        cover: "/albums/scorpion.jpg",
        coverAlt:
          "Scorpion cover: black-and-white portrait of Drake with a handwritten signature",
      },
      {
        title: "For All the Dogs",
        credit: "Drake",
        year: "2023",
        cover: "/albums/for-all-the-dogs-scary-hours.jpg",
        coverAlt:
          "For All the Dogs Scary Hours Edition cover: two blue winged fairy silhouettes holding hands on lavender",
      },
      {
        title: "Certified Lover Boy",
        short: "CLB",
        credit: "Drake",
        year: "2021",
        cover: "/albums/certified-lover-boy.jpg",
        coverAlt:
          "Certified Lover Boy cover: a grid of twelve pregnant-woman emoji in different colors",
      },
      {
        title: "Honestly, Nevermind",
        credit: "Drake",
        year: "2022",
        cover: "/albums/honestly-nevermind.jpg",
        coverAlt:
          "Honestly, Nevermind cover: the title in dripping, iridescent chrome lettering on black",
      },
      {
        title: "What a Time to Be Alive",
        credit: "Drake & Future",
        year: "2015",
        cover: "/albums/what-a-time-to-be-alive.jpg",
        coverAlt:
          "What a Time to Be Alive cover: a close-up pile of clear cut diamonds",
      },
      {
        title: "Dark Lane Demo Tapes",
        credit: "Drake",
        year: "2020",
        cover: "/albums/dark-lane-demo-tapes.jpg",
        coverAlt:
          "Dark Lane Demo Tapes cover: Drake's eyes visible through a black ski mask in a dark, green-tinged room",
      },
    ] as Album[],
  },
  production: {
    inspirations: ["Southside", "ATL Jacob"],
    paragraphs: [
      "One of my hobbies is music production. I make beats inspired by producers like Southside and ATL Jacob, built around the hard-hitting drums and 808s I hear in their work.",
      "Making a beat feels a lot like building software. I start with a small idea, layer parts on top of it, listen back, and keep adjusting until it works. It’s also where I experiment most freely: trying a different bounce, swapping a sound, or stripping a pattern back to see what still holds up.",
    ],
  },
};
// The About page's interest index. Each entry links to the place on the site
// where the interest is explored further; `external` opens in a new tab.
export type Interest = {
  id: string;
  title: string;
  tagline: string;
  body: string;
  link: { href: string; label: string; external?: boolean } | null;
};
export const interests: Interest[] = [
  {
    id: "cars",
    title: "Cars",
    tagline: "Engineering in motion.",
    body: "Cars bring together design, technology, and personality. I founded and led an automotive engineering and design club, and I share the interest on my automotive YouTube channel.",
    link: { href: "#cars", label: "Cars" },
  },
  {
    id: "technology",
    title: "Technology",
    tagline: "How things work.",
    body: "I like understanding how things work. AI, cloud computing, and cybersecurity are the areas I keep exploring through my internships, Microsoft certifications, and projects.",
    link: null,
  },
  {
    id: "entrepreneurship",
    title: "Entrepreneurship",
    tagline: "Ideas into action.",
    body: "Through my web-design business, I build websites for clients. I enjoy the whole process: understanding what someone needs, making something useful, and finding the people it can help.",
    link: null,
  },
  {
    id: "music",
    title: "Music",
    tagline: "A different kind of rhythm.",
    body: "Music is one of my biggest interests outside of school and software. I listen closely to the artists I keep coming back to, and I make beats of my own.",
    link: { href: "#music", label: "Music" },
  },
  {
    id: "photography",
    title: "Photography",
    tagline: "An observation of the ordinary.",
    body: "Exploring the relationship between light, composition, perspective, and storytelling. Photography allows me to document the world through a more intentional lens, capturing details, environments, and moments that might otherwise go unnoticed.",
    link: { href: "/photography", label: "Photography" },
  },
];
// Editorial checklist: do not present these missing details as public claims.
export const missingContent = {
  credentials:
    "Individual Microsoft verification URLs and the Data Scientist credential’s exact expiry date; status is sourced from the supplied screenshot, not a live credential check.",
  projects:
    "Project source code, development/release status, documented challenges and lessons, and supported usage/outcome metrics. Public MarketPilot preview or screenshots. CampusOS authenticated workflows have not been independently tested.",
  clients:
    "Client names, screenshots, URLs, project dates, business name, and display permission.",
  experience:
    "Calendar dates for volunteer teaching, club activities, and client website work.",
  contact:
    "Portrait and real portfolio domain; optional server-side delivery service credentials if a contact form is desired.",
};
export const pendingProjectSources = {
  marketPilot: "https://marketpilot-6m00qvgdo-lingesh8.vercel.app",
  campusOS: "https://www.campusos.dev",
};
