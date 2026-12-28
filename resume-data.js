export const RESUME_TEMPLATES = [
  { id: "fresher", name: "Fresher Classic", badge: "Campus ATS" },
  { id: "swe", name: "Software Developer", badge: "Engineering" },
  { id: "frontend", name: "Frontend Developer", badge: "UI & Web" },
  { id: "experienced", name: "Experienced Pro", badge: "Leadership" },
  { id: "creative", name: "Creative Designer", badge: "Portfolio" }
];

export const RESUME_ACCENTS = [
  { id: "slate", name: "Editorial Ink", hex: "#192039" },
  { id: "violet", name: "Periwinkle", hex: "#5541ba" },
  { id: "sky", name: "Ocean Sky", hex: "#0369a1" },
  { id: "emerald", name: "Forest Mint", hex: "#047857" }
];

export const ROLE_TAXONOMIES = [
  {
    id: "swe-fresher",
    title: "Software Engineer (Fresher)",
    subjectMatches: ["Java", "Python", "Data Structures", "DBMS", "SQL", "OOPs", "Git & GitHub"],
    careerPaths: ["Graduate Software Engineer", "Associate Backend Developer", "Full-Stack Trainee"],
    coreSkills: ["Java", "Python", "Data Structures", "Algorithms", "SQL", "Git", "REST APIs", "OOP"],
    bonusKeywords: ["Problem Solving", "Unit Testing", "Linux", "Agile", "Debugging", "JSON"]
  },
  {
    id: "frontend",
    title: "Frontend Developer",
    subjectMatches: ["HTML & CSS", "JavaScript", "React", "Responsive Design", "TypeScript", "Git & GitHub"],
    careerPaths: ["Junior Frontend Engineer", "UI Engineer", "React Web Developer"],
    coreSkills: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Responsive Design", "Tailwind CSS", "REST APIs"],
    bonusKeywords: ["Accessibility", "Core Web Vitals", "Figma", "State Management", "Git", "Testing"]
  },
  {
    id: "fullstack",
    title: "Full-Stack Developer",
    subjectMatches: ["JavaScript", "React", "Node.js", "SQL", "MongoDB", "REST APIs", "System Design"],
    careerPaths: ["Full-Stack Software Engineer", "MERN / PERN Developer", "Product Engineer"],
    coreSkills: ["JavaScript", "React", "Node.js", "Express", "PostgreSQL", "MongoDB", "HTML5", "CSS3", "Git"],
    bonusKeywords: ["Authentication", "JWT", "Docker", "CI/CD", "TypeScript", "API Security"]
  },
  {
    id: "backend",
    title: "Backend Developer",
    subjectMatches: ["Java", "Node.js", "SQL", "DBMS", "Operating Systems", "Computer Networks", "System Design"],
    careerPaths: ["Backend Engineer", "Java / Spring Boot Developer", "API Platform Engineer"],
    coreSkills: ["Java", "Spring Boot", "Node.js", "SQL", "PostgreSQL", "REST APIs", "Redis", "Docker"],
    bonusKeywords: ["Microservices", "Caching", "Indexing", "Authentication", "Linux", "Unit Testing"]
  },
  {
    id: "data-python",
    title: "Python & Data Analyst",
    subjectMatches: ["Python", "SQL", "DBMS", "Aptitude", "Statistics"],
    careerPaths: ["Junior Data Analyst", "Python Developer", "Business Intelligence Analyst"],
    coreSkills: ["Python", "SQL", "Pandas", "NumPy", "Excel", "Data Visualization", "Power BI", "Statistics"],
    bonusKeywords: ["ETL", "PostgreSQL", "Dashboards", "Data Cleaning", "A/B Testing", "Reporting"]
  },
  {
    id: "designer",
    title: "UI/UX & Product Designer",
    subjectMatches: ["HTML & CSS", "Figma", "Responsive Design", "Accessibility"],
    careerPaths: ["Junior UI/UX Designer", "Product Designer", "Design Technologist"],
    coreSkills: ["Figma", "Wireframing", "Prototyping", "Design Systems", "User Research", "HTML5", "CSS3", "Accessibility"],
    bonusKeywords: ["Usability Testing", "Typography", "Responsive Grid", "Information Architecture", "A11y"]
  }
];

export const SAMPLE_JOB_DESCRIPTIONS = [
  {
    id: "jd-fullstack",
    label: "Full-Stack Fresher",
    text: "We are hiring a Junior Full-Stack Developer comfortable with JavaScript, React, Node.js, HTML5, CSS3, SQL, and REST APIs. Candidates should know Git, authentication flows (JWT/cookies), debugging, responsive UI design, and basic unit testing. Strong problem-solving and clean communication in Agile teams required."
  },
  {
    id: "jd-frontend",
    label: "Frontend Engineer",
    text: "Looking for a Frontend Developer skilled in HTML5, CSS3, JavaScript (ES6+), TypeScript, and React. Experience building responsive web applications, Figma-to-code implementation, accessibility (WCAG), Core Web Vitals optimization, REST API integration, and Git version control is essential."
  },
  {
    id: "jd-backend",
    label: "Java / Backend Role",
    text: "Seeking a Backend Software Engineer proficient in Java, OOP, Data Structures, SQL, PostgreSQL, Spring Boot or Node.js, and designing secure REST APIs. Familiarity with caching, database indexing, Docker, Linux CLI, and automated unit testing is a strong advantage."
  }
];

export const ACTION_VERBS = [
  "Architected", "Automated", "Built", "Collaborated", "Created", "Delivered",
  "Designed", "Developed", "Engineered", "Enhanced", "Executed", "Implemented",
  "Improved", "Integrated", "Launched", "Led", "Maintained", "Optimized",
  "Reduced", "Refactored", "Resolved", "Scaled", "Shipped", "Streamlined", "Tested"
];

export const WEAK_PHRASE_REWRITES = [
  { pattern: /\bworked on\b/gi, suggestion: "Engineered and delivered", reason: "Passive phrasing; specify ownership" },
  { pattern: /\bresponsible for\b/gi, suggestion: "Owned end-to-end execution of", reason: "Focus on results rather than duties" },
  { pattern: /\bhelped (?:with|in|to)\b/gi, suggestion: "Collaborated to deliver", reason: "Stronger team action verb" },
  { pattern: /\bassisted in\b/gi, suggestion: "Partnered on building", reason: "More specific engineering contribution" },
  { pattern: /\bmade (?:a|an)\b/gi, suggestion: "Architected a", reason: "Too informal for ATS resumes" },
  { pattern: /\bdid\b/gi, suggestion: "Executed", reason: "Replace generic verb with specific action" },
  { pattern: /\bgood knowledge of\b/gi, suggestion: "Proficient in applying", reason: "Replace subjective claim with demonstrated proficiency" },
  { pattern: /\bhandled\b/gi, suggestion: "Managed and streamlined", reason: "Use outcome-oriented language" },
  { pattern: /\bused\b/gi, suggestion: "Leveraged", reason: "Stronger technical phrasing" },
  { pattern: /\bfixed bugs\b/gi, suggestion: "Diagnosed and resolved production defects", reason: "More descriptive engineering impact" }
];

export const DEFAULT_SAMPLE_RESUME = {
  id: "resume_default_swe",
  title: "Software Engineer Fresher Resume",
  template: "fresher",
  accent: "slate",
  fontScale: "standard",
  data: {
    personal: {
      fullName: "Madhu Kumar",
      role: "Software Engineer (Fresher)",
      email: "madhukumar@gmail.com",
      phone: "+91 98765 43210",
      location: "Hyderabad, India",
      linkedin: "linkedin.com/in/madhukumar",
      github: "github.com/madhukumar",
      portfolio: ""
    },
    summary:
      "Computer Science graduate specializing in full-stack web engineering with JavaScript, React, Node.js, Java, and SQL. Built end-to-end student web applications featuring role-based authentication, REST APIs, and responsive interfaces across 20+ coding challenges.",
    education: [
      {
        id: "edu_1",
        degree: "B.Tech in Computer Science & Engineering",
        institution: "JNTU Hyderabad",
        duration: "2022 – 2026",
        grade: "8.4 CGPA",
        highlights: "Relevant coursework: Data Structures, DBMS, Operating Systems, Computer Networks"
      }
    ],
    skills: [
      "JavaScript", "HTML5", "CSS3", "React", "Node.js", "Java", "SQL", "PostgreSQL", "Git", "REST APIs", "Data Structures", "OOP"
    ],
    projects: [
      {
        id: "proj_1",
        title: "CareerLaunch AI Interview Coach",
        stack: "JavaScript, Node.js, REST APIs, HTML5, CSS3",
        link: "github.com/madhukumar/careerlaunch",
        bullets: [
          "Engineered a responsive web platform with 20 interview rounds, 24 subject banks, and Indian English voice playback.",
          "Implemented session-cookie authentication and JSON persistence APIs in Node.js with zero third-party framework bloat.",
          "Improved accessibility and mobile usability across practice quizzes and live voice coaching modules."
        ]
      },
      {
        id: "proj_2",
        title: "Campus Attendance & Analytics Portal",
        stack: "Java, SQL, React, REST APIs",
        link: "github.com/madhukumar/attendance-portal",
        bullets: [
          "Built student check-in workflows and normalized SQL tables reducing manual attendance reconciliation by 60%.",
          "Integrated input validation and structured error states preventing duplicate form submissions under concurrent load."
        ]
      }
    ],
    experience: [
      {
        id: "exp_1",
        role: "Software Development Intern",
        company: "Campus Tech Innovation Lab",
        duration: "May 2025 – Jul 2025",
        location: "Hyderabad, India",
        bullets: [
          "Collaborated to deliver modular UI components and form validations across 3 student-facing web portals.",
          "Reduced page load latency by 28% by optimizing asset delivery and eliminating blocking DOM updates."
        ]
      }
    ],
    certifications: [
      "NPTEL Programming in Java — Elite Gold Certificate",
      "HackerRank SQL (Intermediate) Verified Skill Badge"
    ]
  }
};

export function createBlankResume() {
  return {
    id: `resume_${Date.now()}`,
    title: "New Tailored Resume",
    template: "fresher",
    accent: "slate",
    fontScale: "standard",
    data: {
      personal: {
        fullName: "",
        role: "",
        email: "",
        phone: "",
        location: "",
        linkedin: "",
        github: "",
        portfolio: ""
      },
      summary: "",
      education: [
        {
          id: `edu_${Date.now()}`,
          degree: "",
          institution: "",
          duration: "",
          grade: "",
          highlights: ""
        }
      ],
      skills: [],
      projects: [
        {
          id: `proj_${Date.now()}`,
          title: "",
          stack: "",
          link: "",
          bullets: [""]
        }
      ],
      experience: [],
      certifications: []
    }
  };
}
