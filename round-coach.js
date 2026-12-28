import { getApiBaseUrl } from "./api-config.js";
import { createInterviewerRobot } from "./interview-robot.js";

const interviewRounds = [
  {
    tag: "HR SCREENING",
    persona: "hr",
    interviewerProfile: "interviewer1",
    interviewer: "Interview Assistant",
    role: "Round 1 · HR Screening",
    prompts: [
      {
        question: "Hello, thanks for joining today. To start, could you tell me a little about yourself and why you applied for this role?",
        sampleAnswer: "I am currently studying computer science and building skills in web development. In a recent project, I built a student study tracker to help organize daily tasks. I applied for this role because I want to grow my skills by working on real products."
      },
      {
        question: "Thank you. Which project are you most proud of, and what work did you personally do on it?",
        sampleAnswer: "I am most proud of my college team project, a simple attendance tracker. I built the user login page and connected the backend API to store daily attendance cleanly."
      },
      {
        question: "What was the biggest challenge you faced while building your project, and how did you solve it?",
        sampleAnswer: "Our API sometimes failed when many students submitted forms at once. I added input checks and clear error messages, then tested it again until every submission worked properly."
      },
      {
        question: "Why are you interested in this role and in joining our team?",
        sampleAnswer: "I enjoy building useful software and learning from experienced engineers. Your team's focus on clear user experience matches the skills I have been practicing."
      },
      {
        question: "Tell me about a time someone gave you feedback. What did you change after hearing it?",
        sampleAnswer: "A senior reviewed my project and told me my page labels were hard to read on mobile. I updated the layout and font sizes, and the mobile view became much clearer."
      },
      {
        question: "What is your main strength for this role, and which skill are you trying to improve right now?",
        sampleAnswer: "My main strength is breaking big problems into small steps and testing carefully. Right now, I am practicing SQL queries to get faster with databases."
      }
    ],
    adviceTitle: "Start with a clear introduction.",
    advice: "Keep your answer focused on your education, key skills, and one project that connects to the role.",
    hint: "Cover four simple points: what you are studying, one useful skill, one project, and why this role interests you.",
    steps: [
      "Say what you are studying or learning.",
      "Name one relevant skill or project.",
      "Finish with why this role interests you."
    ],
    framework: "Present · Skills · Example · Interest"
  },
  {
    tag: "TECHNICAL BASICS",
    persona: "technical",
    interviewerProfile: "interviewer1",
    interviewer: "Interview Assistant",
    role: "Round 2 · Technical Basics",
    prompts: [
      {
        question: "When you open a secure HTTPS website in a browser, what happens behind the scenes?",
        sampleAnswer: "First, DNS finds the server IP address from the website name. Then the browser creates a secure TLS connection, sends an HTTP request, gets the server response, and draws the page on your screen."
      }
    ],
    adviceTitle: "Explain the steps in order.",
    advice: "Use simple words for each step and connect one step clearly to the next.",
    hint: "Follow the path in order: DNS lookup, secure connection, request and response, then browser rendering.",
    steps: [
      "Start with DNS finding the server address.",
      "Explain the secure TLS connection and HTTP request.",
      "Finish with how the browser renders the response."
    ],
    framework: "Define · Steps · Example · Check"
  },
  {
    tag: "CODING CHALLENGE",
    persona: "coding",
    interviewerProfile: "interviewer1",
    interviewer: "Interview Assistant",
    role: "Round 3 · Coding Challenge",
    prompts: [
      {
        question: "Suppose you have a list of numbers and a target total. How will you find two numbers that add up to that target?",
        sampleAnswer: "First I will ask if we should return positions or values, and if the same number can repeat. A simple nested loop works in O(n squared) time. For a faster solution in O(n) time, I will use a hash map: for each number x, check if target minus x is already in the map; if not, save x and its index."
      }
    ],
    adviceTitle: "Talk through your plan before coding.",
    advice: "Ask quick clarifying questions, compare a basic solution with a faster one, and test edge cases.",
    hint: "For each number x, check if target minus x was seen earlier. A hash map makes that lookup instant.",
    steps: [
      "Ask whether duplicates can appear and what to return.",
      "Explain the hash-map method and its time and space cost.",
      "Test a normal case, duplicate numbers, and no-match case."
    ],
    framework: "Clarify · Approach · Complexity · Test"
  },
  {
    tag: "PROJECT DEEP DIVE",
    persona: "project",
    interviewerProfile: "interviewer2",
    interviewer: "Interview Assistant",
    role: "Round 4 · Project Deep Dive",
    prompts: [
      {
        question: "Tell me about one project you built. What problem did it solve, and what work did you personally do?",
        sampleAnswer: "In my campus notes app, we wanted to help students find class notes quickly. I built the search bar and database queries because fast lookup was important. One problem was slow loading on large files, which I fixed by adding pagination."
      }
    ],
    adviceTitle: "Make your own contribution clear.",
    advice: "Pick a project you know well and clearly separate what you built from what teammates built.",
    hint: "Mention the problem, your exact part, one challenge you solved, the result, and what you learned.",
    steps: [
      "State the problem and who used the project.",
      "Explain your role, choices, and one challenge.",
      "Share the result and one improvement you would make."
    ],
    framework: "Problem · Your role · Choices · Result · Learning"
  },
  {
    tag: "BEHAVIORAL ROUND",
    persona: "behavioral",
    interviewerProfile: "interviewer3",
    interviewer: "Interview Assistant",
    role: "Round 5 · Behavioral Round",
    prompts: [
      {
        question: "Tell me about a time someone gave you feedback, and how you used it to improve your work.",
        sampleAnswer: "During a group assignment, my teammate told me my code had no comments and was hard to follow. I broke long functions into smaller ones and added clear comments. After that, our team reviewed changes much faster."
      }
    ],
    adviceTitle: "Share a real example and reflect.",
    advice: "A short, honest story works much better than a vague, rehearsed answer.",
    hint: "Mention what feedback you received, what action you took, and what changed afterward.",
    steps: [
      "Describe the situation and your task.",
      "Explain the change you made after the feedback.",
      "Share the outcome and what you learned."
    ],
    framework: "Situation · Task · Action · Result · Reflection"
  },
  {
    tag: "SYSTEM DESIGN",
    persona: "design",
    interviewerProfile: "interviewer3",
    interviewer: "Interview Assistant",
    role: "Round 6 · System Design",
    prompts: [
      {
        question: "How would you design a simple app where students can save and read their interview notes?",
        sampleAnswer: "First I will ask if notes are private to each student and if search is needed. A simple design uses a web page talking to a notes API, which checks user login and saves notes with user IDs and timestamps in a database."
      }
    ],
    adviceTitle: "Clarify needs before designing.",
    advice: "Keep the design simple and clear before adding extra servers or caching.",
    hint: "Start with who uses the app and what actions they need, then explain the frontend, API, and database.",
    steps: [
      "Ask who uses the app and what features they need.",
      "Sketch the page, API, and data store for one request.",
      "Mention privacy, error handling, and scaling later."
    ],
    framework: "Requirements · Components · Data flow · Risks"
  },
  {
    tag: "DEBUGGING & TESTING",
    persona: "coding",
    interviewerProfile: "interviewer3",
    interviewer: "Interview Assistant",
    role: "Round 7 · Debugging & Testing",
    prompts: [
      {
        question: "Tell me about a tough bug you solved in a project. How did you find the cause and fix it?",
        sampleAnswer: "In my web app, submitted forms sometimes saved twice when users clicked fast. I checked browser network logs, reproduced the bug, disabled the button while saving, and tested repeated clicks to confirm it was fixed."
      },
      {
        question: "How do you test your code before submitting it or sharing it with your team?",
        sampleAnswer: "First I test the normal working case, then I check empty inputs, wrong formats, and error messages so nothing breaks unexpectedly."
      }
    ],
    adviceTitle: "Show a calm, step-by-step approach.",
    advice: "Explain how you reproduce the problem, find the root cause, fix it cleanly, and test edge cases.",
    hint: "Mention reproducing the bug, checking logs or inputs, fixing the cause, and verifying with tests.",
    steps: [
      "Describe how you reproduced the issue.",
      "Explain how you narrowed down the cause.",
      "Share the fix and how you tested it."
    ],
    framework: "Reproduce · Trace · Fix · Verify"
  },
  {
    tag: "API & DATABASE BASICS",
    persona: "technical",
    interviewerProfile: "interviewer3",
    interviewer: "Interview Assistant",
    role: "Round 8 · API & Database Basics",
    prompts: [
      {
        question: "In simple words, what is a REST API, and how do the GET and POST requests work?",
        sampleAnswer: "A REST API is a simple bridge that lets a website or mobile app talk to a server over the web. A GET request fetches data, like loading a student profile, while a POST request sends new data to the server, like saving a new registration form."
      },
      {
        question: "Why do we use a primary key in a database table, and how is it different from a foreign key?",
        sampleAnswer: "A primary key uniquely identifies every row in a table, like a student roll number, so no two rows match. A foreign key points to a primary key in another table to connect related data, like linking an order to the customer who placed it."
      }
    ],
    adviceTitle: "Use everyday web examples.",
    advice: "Explain backend and database terms with simple examples like a student profile or shopping order.",
    hint: "Define the term in one sentence, state the job of GET vs POST or primary vs foreign key, and give one small example.",
    steps: [
      "Give a plain-English definition first.",
      "Compare the two methods or keys clearly.",
      "Add one practical real-app example."
    ],
    framework: "Plain definition · Clear comparison · Small example"
  },
  {
    tag: "TEAMWORK & LEADERSHIP",
    persona: "behavioral",
    interviewerProfile: "interviewer3",
    interviewer: "Interview Assistant",
    role: "Round 9 · Teamwork & Leadership",
    prompts: [
      {
        question: "Tell me about a time your team had two different ideas. How did you help everyone agree on a plan?",
        sampleAnswer: "During our college mini project, one teammate wanted extra animations while I worried we would miss the deadline. I listed our core features first and suggested building animations only if time remained. We delivered the core app on time and added two simple effects at the end."
      },
      {
        question: "If a teammate falls behind on their task before a deadline, what steps do you take to help?",
        sampleAnswer: "First I ask calmly what part is blocking them instead of blaming anyone. Then I offer to break the remaining work into smaller tasks, help debug the hard part, and update our project tracker so we still finish on time."
      }
    ],
    adviceTitle: "Show calm communication and ownership.",
    advice: "Interviewers look for people who listen respectfully, focus on the goal, and help teammates without ego.",
    hint: "Explain how you listened to both sides, focused on the project goal, and worked together to finish on time.",
    steps: [
      "Briefly explain the team situation.",
      "Describe how you listened and found common ground.",
      "Share how the team delivered the result."
    ],
    framework: "Situation · Calm listening · Shared plan · Result"
  },
  {
    tag: "GIT & TEAM WORKFLOW",
    persona: "coding",
    interviewerProfile: "interviewer3",
    interviewer: "Interview Assistant",
    role: "Round 10 · Git & Team Workflow",
    prompts: [
      {
        question: "Why do software teams use Git branches and pull requests before merging code?",
        sampleAnswer: "A branch lets each developer work safely on a new feature without breaking the main code. Then a pull request lets teammates review the changes, spot bugs early, and test everything before merging."
      },
      {
        question: "What do you do if a merge conflict happens while combining your code with a teammate's code?",
        sampleAnswer: "First I open the conflicted file carefully, read both versions to understand what each change does, keep both needed updates or fix the shared lines, run tests to verify it works, and then finish the commit."
      }
    ],
    adviceTitle: "Explain safe team collaboration.",
    advice: "Focus on how version control prevents mistakes and helps teammates review and ship clean code.",
    hint: "Mention isolated branches, reviewing pull requests, and resolving merge conflicts carefully before committing.",
    steps: [
      "Explain why separate branches protect main code.",
      "Describe how code reviews improve quality.",
      "Share calm steps for resolving conflicts and testing."
    ],
    framework: "Isolate · Review · Merge safely · Test"
  },
  {
    tag: "CLOUD & DEPLOYMENT BASICS",
    persona: "design",
    interviewerProfile: "interviewer4",
    interviewer: "Interview Assistant",
    role: "Round 11 · Cloud & Deployment",
    prompts: [
      {
        question: "In simple words, what happens when you deploy a web application so anyone on the internet can use it?",
        sampleAnswer: "When you deploy an app, you upload your code to a server with a public web address instead of keeping it only on your laptop. That server installs packages, starts the app, and replies to users who visit the URL."
      },
      {
        question: "Why should API keys and database passwords be kept in environment variables instead of inside source code?",
        sampleAnswer: "Code pushed to GitHub can be seen by many people or copied into backups. Environment variables keep secret keys safely outside the code on the server so passwords are never leaked."
      }
    ],
    adviceTitle: "Keep deployment ideas practical.",
    advice: "Explain moving an app from your laptop to a live server cleanly and keeping secrets safe.",
    hint: "Talk about public hosting, running the server continuously, and storing secrets in environment variables.",
    steps: [
      "Contrast running locally versus running on a live server.",
      "Explain how a user's browser reaches the deployed app.",
      "Note why secret keys belong in environment variables."
    ],
    framework: "Local vs live · Hosting flow · Protect secrets"
  },
  {
    tag: "WEB SECURITY BASICS",
    persona: "technical",
    interviewerProfile: "interviewer4",
    interviewer: "Interview Assistant",
    role: "Round 12 · Web Security Basics",
    prompts: [
      {
        question: "Why should websites hash user passwords instead of saving the plain password directly in the database?",
        sampleAnswer: "If someone ever breaks into the database, plain passwords would immediately expose every user's account. Hashing turns the password into a one-way scrambled code so the real password cannot be read back."
      },
      {
        question: "What is the simple difference between authentication and authorization in an app?",
        sampleAnswer: "Authentication checks who you are, such as verifying your username and password during login. Authorization checks what you are allowed to do afterward, like letting an admin delete records while a student can only read."
      }
    ],
    adviceTitle: "Use clear real-world comparisons.",
    advice: "Comparing authentication and authorization to checking an ID card versus checking room access makes answers effortless to follow.",
    hint: "Define hashing for password safety, and separate login identity check from permission rules.",
    steps: [
      "Define the security rule simply first.",
      "Give a short example from a login or admin screen.",
      "State the risk prevented by doing it right."
    ],
    framework: "Clear meaning · Simple example · Risk prevented"
  },
  {
    tag: "OOP & CLEAN CODE",
    persona: "coding",
    interviewerProfile: "interviewer4",
    interviewer: "Interview Assistant",
    role: "Round 13 · OOP & Clean Code",
    prompts: [
      {
        question: "How would you explain a class and an object to someone learning programming for the first time?",
        sampleAnswer: "A class is like a blueprint for a house, describing the rooms and doors every house should have. An object is one real house built from that blueprint, with its own color, owner, and address."
      },
      {
        question: "What makes code clean and easy for another developer to read and maintain?",
        sampleAnswer: "Clean code uses clear variable and function names, short focused functions that do one job well, avoids copy-pasting the same logic twice, and handles empty or wrong inputs safely."
      }
    ],
    adviceTitle: "Teach clearly with simple analogies.",
    advice: "Great developers explain concepts without jargon and write code that teammates can understand in seconds.",
    hint: "Pair the blueprint analogy with two or three practical habits like naming, small functions, and avoiding duplicate code.",
    steps: [
      "Start with the blueprint-versus-object analogy.",
      "Name clear habits like good names and small functions.",
      "Mention why easy reading prevents future bugs."
    ],
    framework: "Analogy · Core habits · Team benefit"
  },
  {
    tag: "PROBLEM SOLVING UNDER PRESSURE",
    persona: "behavioral",
    interviewerProfile: "interviewer4",
    interviewer: "Interview Assistant",
    role: "Round 14 · Pressure & Deadlines",
    prompts: [
      {
        question: "Suppose a bug appears one hour before your project demo. What steps do you take to stay calm and solve it?",
        sampleAnswer: "First I take a breath and note the exact error instead of making random edits. Next I test the last change I made, check logs or console errors, fix the smallest broken piece first, and re-test the main demo path."
      },
      {
        question: "How do you decide which tasks to finish first when you have multiple assignments due in the same week?",
        sampleAnswer: "I list every task, mark urgent deadlines and dependencies first, finish the core working requirements before small extras, and communicate early if any step needs extra time."
      }
    ],
    adviceTitle: "Show calm, steady triage.",
    advice: "Under pressure, interviewers want someone who isolates the problem step by step rather than guessing randomly.",
    hint: "Describe checking the exact error, isolating recent changes, prioritizing what matters most, and re-testing.",
    steps: [
      "Show how you stay calm and find the real issue.",
      "Explain how you prioritize critical work first.",
      "Share how you verify the demo works cleanly."
    ],
    framework: "Stay calm · Isolate cause · Prioritize · Verify"
  },
  {
    tag: "CODE REVIEW & FEEDBACK",
    persona: "behavioral",
    interviewerProfile: "interviewer4",
    interviewer: "Interview Assistant",
    role: "Round 15 · Code Review & Feedback",
    prompts: [
      {
        question: "When you review a teammate's code, what things do you look for first?",
        sampleAnswer: "First I check if the code solves the main problem correctly and handles empty or wrong inputs. Next I check if names are clear and functions are easy to read, and I leave polite, helpful suggestions."
      },
      {
        question: "How do you react when a senior developer points out several changes in your code?",
        sampleAnswer: "I treat code review as a chance to learn faster. I read every comment carefully, ask a quick question if anything is unclear, fix the issues, and test again."
      }
    ],
    adviceTitle: "Give kind, practical feedback.",
    advice: "Great teammates focus on improving the code calmly rather than criticizing the person.",
    hint: "Mention checking correctness and readability first, and treating suggestions as a way to grow.",
    steps: [
      "Check correctness and edge cases first.",
      "Look for clear naming and simple logic.",
      "Stay open and positive when receiving feedback."
    ],
    framework: "Correctness · Clarity · Respectful tone"
  },
  {
    tag: "PERFORMANCE & CACHING",
    persona: "design",
    interviewerProfile: "interviewer5",
    interviewer: "Interview Assistant",
    role: "Round 16 · Performance & Caching",
    prompts: [
      {
        question: "If a web page loads very slowly for users, how will you find and fix what is making it slow?",
        sampleAnswer: "First I check browser network timings to see if a slow API call, a large image, or a heavy database query causes the wait. Then I shrink large images, fetch only needed data, and add pagination or caching."
      },
      {
        question: "In simple words, what is caching, and when does it help an app run faster?",
        sampleAnswer: "Caching saves a copy of frequently used data in fast memory so the app does not repeat the same slow calculation or database query every time a user asks."
      }
    ],
    adviceTitle: "Measure before optimizing.",
    advice: "Always look at which step actually takes the most time before changing code.",
    hint: "Talk about checking network timing or database speed, compressing images, and saving repeat results in cache.",
    steps: [
      "Identify whether frontend, API, or database is slow.",
      "Apply simple fixes like smaller payloads or caching.",
      "Remember that cached data must update when values change."
    ],
    framework: "Measure bottleneck · Simple fix · Watch stale data"
  },
  {
    tag: "DATA STRUCTURES IN PRACTICE",
    persona: "coding",
    interviewerProfile: "interviewer5",
    interviewer: "Interview Assistant",
    role: "Round 17 · Data Structures",
    prompts: [
      {
        question: "When would you choose a hash map or dictionary instead of a regular list in a project?",
        sampleAnswer: "I use a list when item order matters and we loop through everything. I choose a hash map when I need instant lookup by a unique key, such as finding a student profile by roll number."
      },
      {
        question: "Give one everyday app example where a queue works better than a stack.",
        sampleAnswer: "A food order screen or ticket printer works like a queue because the first order placed should be served first. An undo button works like a stack because the latest edit is undone first."
      }
    ],
    adviceTitle: "Match the structure to the job.",
    advice: "Real examples like order tickets, undo buttons, and ID lookups explain data structures clearly.",
    hint: "Compare lookup speed and item order cleanly with one everyday software example.",
    steps: [
      "State how the structure stores or finds items.",
      "Contrast it with an alternative like list or stack.",
      "Give one quick real app use case."
    ],
    framework: "Behavior · Trade-off · Real app example"
  },
  {
    tag: "ASYNC & API RELIABILITY",
    persona: "technical",
    interviewerProfile: "interviewer5",
    interviewer: "Interview Assistant",
    role: "Round 18 · Async & Reliability",
    prompts: [
      {
        question: "What happens if an external service takes too long or fails while your website is loading data?",
        sampleAnswer: "If we do not handle delays carefully, the screen freezes or crashes. So we show a loading indicator, set a safe timeout, catch errors cleanly, and show a friendly retry message to the user."
      },
      {
        question: "Why do developers use asynchronous code instead of blocking the whole screen while waiting for data?",
        sampleAnswer: "Asynchronous code lets the user scroll, click buttons, or keep typing while network requests finish in the background, keeping the app smooth and responsive."
      }
    ],
    adviceTitle: "Keep the user screen responsive.",
    advice: "Good developers handle loading states, timeouts, and network errors smoothly so the app never looks broken.",
    hint: "Mention loading indicators, timeouts, clean error messages, and non-blocking background requests.",
    steps: [
      "Explain why blocking waits frustrate users.",
      "Describe showing loading states and setting timeouts.",
      "Mention safe fallback or retry messages."
    ],
    framework: "Non-blocking flow · Loading state · Safe recovery"
  },
  {
    tag: "OWNERSHIP & ADAPTABILITY",
    persona: "behavioral",
    interviewerProfile: "interviewer5",
    interviewer: "Interview Assistant",
    role: "Round 19 · Ownership & Growth",
    prompts: [
      {
        question: "Tell me about a mistake you made in a project or study task, and what you did after noticing it.",
        sampleAnswer: "Once I pushed a settings file change without checking mobile screen size, and buttons overlapped on phones. I quickly tested on a smaller viewport, fixed the layout wrap, and made mobile preview part of my checklist."
      },
      {
        question: "If you join a team using a language or framework you have never used before, how do you get ready in your first week?",
        sampleAnswer: "First I read the project setup guide and run the app locally. Then I study one small existing feature end to end and try a tiny starter task so I learn the team's style quickly."
      }
    ],
    adviceTitle: "Take responsibility and learn fast.",
    advice: "Honesty about mistakes paired with a clear habit change builds instant trust with interviewers.",
    hint: "Share one real mistake, how you fixed it cleanly, and the habit you built so it will not repeat.",
    steps: [
      "Admit the mistake plainly without blaming others.",
      "Explain how you fixed it quickly.",
      "Share what new habit or check you added."
    ],
    framework: "Honest example · Fast fix · Lasting habit"
  },
  {
    tag: "FINAL WRAP-UP & GOALS",
    persona: "hr",
    interviewerProfile: "interviewer5",
    interviewer: "Interview Assistant",
    role: "Round 20 · Final Wrap-up",
    prompts: [
      {
        question: "Before we finish, do you have any questions for us about the role, the team, or what you will learn here?",
        sampleAnswer: "Yes, thank you. Could you share what a typical first project looks like for a new joiner, and what skills help someone succeed in the first three months?"
      },
      {
        question: "Where do you want to grow in your first year, and how do you learn new tools quickly?",
        sampleAnswer: "In my first year, I want to write cleaner code, learn team code reviews, and build reliable backend APIs. I learn new tools by reading official guides and building a small working demo."
      }
    ],
    adviceTitle: "Finish with curiosity and confidence.",
    advice: "Asking one thoughtful question shows genuine interest in learning and contributing to the team.",
    hint: "Ask about daily team workflow, mentoring, or what makes a fresher successful in the first few months.",
    steps: [
      "Thank the interviewer briefly.",
      "Ask a clear question about the role or team.",
      "Connect your learning mindset to the work."
    ],
    framework: "Thank · Ask clearly · Show eagerness to learn"
  }
];

function buildCategoryCoach(subject) {
  const map = {
    "Programming": {
      persona: "coding",
      adviceTitle: "Define simply, then give a clear example.",
      advice: `Speak slowly and explain ${subject.name} concepts as if teaching a classmate.`,
      steps: [
        "Give a one-sentence definition in plain words.",
        "Explain how or when it is used in real code.",
        "Add a short example if helpful."
      ],
      framework: "Define · Purpose · Short example"
    },
    "Web Development": {
      persona: "technical",
      adviceTitle: "Connect the idea to what users see.",
      advice: `Show how ${subject.name} helps build clean, fast, and accessible web pages.`,
      steps: [
        "Explain what the concept does in the browser.",
        "Mention why developers use it.",
        "Share one practical tag, hook, or rule."
      ],
      framework: "Concept · User benefit · Example"
    },
    "Database": {
      persona: "technical",
      adviceTitle: "Be clear about tables, rows, and keys.",
      advice: "Use a simple example like a Users or Orders table to make database answers easy to follow.",
      steps: [
        "State what the SQL or DBMS term means.",
        "Explain how it affects data accuracy or speed.",
        "Give a quick table or query example."
      ],
      framework: "Definition · Table example · Trade-off"
    },
    "Computer Science": {
      persona: "design",
      adviceTitle: "Break core CS concepts into simple steps.",
      advice: "Avoid memorizing textbook paragraphs—explain how the system works in everyday words.",
      steps: [
        "State the main purpose in one clear line.",
        "Compare it with a related concept if asked.",
        "Mention one real-world use case."
      ],
      framework: "Core idea · How it works · Real use"
    },
    "Aptitude": {
      persona: "coding",
      adviceTitle: "Walk through each math step aloud.",
      advice: "State the formula first, plug in the given numbers cleanly, then say the final unit or ratio.",
      steps: [
        "Identify the given numbers and what to find.",
        "Apply the simple formula step by step.",
        "Double-check the final calculation."
      ],
      framework: "Given · Formula · Calculate · Check"
    },
    "Career": {
      persona: "hr",
      adviceTitle: "Keep career answers honest and structured.",
      advice: "Link your education, projects, and willingness to learn directly to the job.",
      steps: [
        "Answer the core question directly first.",
        "Support it with one honest example.",
        "End on a positive, forward-looking note."
      ],
      framework: "Direct point · Real example · Role fit"
    },
    "Company Interviews": {
      persona: "project",
      adviceTitle: "Think aloud like a calm teammate.",
      advice: `For ${subject.name}, clarify edge cases first and explain why your approach is safe and clean.`,
      steps: [
        "Restate the problem briefly to confirm understanding.",
        "Explain the cleanest approach and why it works.",
        "Mention edge cases, tests, or trade-offs."
      ],
      framework: "Clarify · Approach · Edge cases · Verify"
    }
  };

  const base = map[subject.category] || map["Programming"];
  return {
    tag: subject.name.toUpperCase(),
    persona: base.persona,
    interviewerProfile: "interviewer1",
    interviewer: "Interview Assistant",
    role: `${subject.name} · ${subject.category}`,
    prompts: subject.questions.map(([question, sampleAnswer]) => ({
      question,
      sampleAnswer
    })),
    adviceTitle: base.adviceTitle,
    advice: base.advice,
    hint: "Start with a one-line summary in plain English, then add one short example or reason.",
    steps: base.steps,
    framework: base.framework
  };
}

const subjectsList = Array.isArray(window.careerLaunchSubjects) ? window.careerLaunchSubjects : [];
const topicEntries = [
  ...interviewRounds.map((round, index) => ({ id: `round:${index}`, group: "round", data: round })),
  ...subjectsList.map((subject, index) => ({ id: `subject:${index}`, group: "subject", data: buildCategoryCoach(subject) }))
];

const roundSelect = document.getElementById("interviewRound");
const scene = document.getElementById("interviewScene");
const interviewerRobotCanvas = document.getElementById("interviewerRobotCanvas");
const interviewerRobot = createInterviewerRobot(scene, interviewerRobotCanvas);
const questionText = document.getElementById("roundQuestion");
const hrPromptProgress = document.getElementById("hrPromptProgress");
const hrPromptControls = document.getElementById("hrPromptControls");
const prevTopicQuestionButton = document.getElementById("prevTopicQuestion");
const nextHrPromptButton = document.getElementById("nextHrPrompt");
const adviceSteps = document.getElementById("roundAdviceSteps");
const speakButton = document.getElementById("speakSampleQuestion");
const hearAnswerButton = document.getElementById("hearSampleAnswer");
const speechNote = document.getElementById("speechNote");
const roundHintPanel = document.getElementById("roundHintPanel");
const sampleAnswerPanel = document.getElementById("sampleAnswerPanel");
const autoSpeakQuestions = document.getElementById("autoSpeakQuestions");
const interviewerVoice = document.getElementById("interviewerVoice");
const speechInputButton = document.getElementById("speechInputButton");
const practiceResponse = document.getElementById("practiceResponse");
const speechRecognitionStatus = document.getElementById("speechRecognitionStatus");
const transcriptionLanguage = document.getElementById("transcriptionLanguage");
const participantMicStatus = document.getElementById("participantMicStatus");
const participantMicIcon = document.getElementById("participantMicIcon");
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

// Populate unified Round + Subject dropdown
function populateTopicSelector() {
  roundSelect.replaceChildren();

  const roundGroup = document.createElement("optgroup");
  roundGroup.label = "Interview Rounds";
  interviewRounds.forEach((round, idx) => {
    const label = `Round ${idx + 1} · ${round.tag.replace(/\b\w+/g, w => w[0] + w.slice(1).toLowerCase())}`;
    roundGroup.appendChild(new Option(label, `round:${idx}`));
  });
  roundSelect.appendChild(roundGroup);

  if (subjectsList.length > 0) {
    const subjectGroup = document.createElement("optgroup");
    subjectGroup.label = "Practice by Subject (Simple English)";
    subjectsList.forEach((subject, idx) => {
      subjectGroup.appendChild(new Option(`${subject.name} (${subject.category})`, `subject:${idx}`));
    });
    roundSelect.appendChild(subjectGroup);
  }
}
populateTopicSelector();

let activeTopicIndex = 0;
let activePromptIndex = 0;
let speechRequestId = 0;
let currentAudio = null;
let audioContext = null;
let audioAnalyser = null;
const audioSourceMap = new WeakMap();
let speechRecognition = null;
let isListening = false;
let isRecognitionStarting = false;
let playQuestionAfterListeningStops = false;

function getCurrentTopic() {
  return topicEntries[activeTopicIndex] || topicEntries[0];
}

function getCurrentPrompt() {
  const topic = getCurrentTopic();
  const prompts = topic.data.prompts;
  return prompts[Math.max(0, Math.min(prompts.length - 1, activePromptIndex))];
}

function resetSampleSpeech(cancelAudio = true) {
  speechRequestId += 1;
  if (cancelAudio) {
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch {}
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }
  interviewerRobot?.stopSpeaking();
  scene.classList.remove("is-speaking");
  speakButton.innerHTML = '<i class="bi bi-volume-up me-2" aria-hidden="true"></i>Play interviewer question';
  speakButton.setAttribute("aria-pressed", "false");
  hearAnswerButton.innerHTML = '<i class="bi bi-volume-up me-2" aria-hidden="true"></i>Hear example answer';
  hearAnswerButton.setAttribute("aria-pressed", "false");
  if (speechNote) {
    speechNote.textContent = "Clear Indian English AI voice with live 3D gestures.";
  }
}

function updateQuestionUI() {
  const topic = getCurrentTopic();
  const prompts = topic.data.prompts;
  const prompt = getCurrentPrompt();

  questionText.textContent = prompt.question;
  document.getElementById("roundSampleAnswer").textContent = prompt.sampleAnswer;

  const hasMultiple = prompts.length > 1;
  hrPromptControls.hidden = !hasMultiple;
  if (hasMultiple) {
    hrPromptProgress.textContent = `Question ${activePromptIndex + 1} of ${prompts.length}`;
    prevTopicQuestionButton.disabled = activePromptIndex <= 0;
    nextHrPromptButton.disabled = activePromptIndex >= prompts.length - 1;
    nextHrPromptButton.textContent = activePromptIndex >= prompts.length - 1
      ? "Last question"
      : "Next question";
  }
}

function showTopic(topicIndex, promptIndex = 0) {
  if ((isListening || isRecognitionStarting) && speechRecognition) {
    speechRecognition.stop();
  }
  activeTopicIndex = Math.max(0, Math.min(topicEntries.length - 1, topicIndex));
  const topic = getCurrentTopic();
  const data = topic.data;
  activePromptIndex = Math.max(0, Math.min(data.prompts.length - 1, promptIndex));

  roundSelect.value = topic.id;
  scene.dataset.persona = data.persona;
  document.getElementById("roundProgress").textContent = `${activeTopicIndex + 1} of ${topicEntries.length}`;
  document.getElementById("previousRound").disabled = activeTopicIndex === 0;
  document.getElementById("nextRound").disabled = activeTopicIndex === topicEntries.length - 1;

  const tagPrefix = topic.group === "round" ? `ROUND ${activeTopicIndex + 1} · ` : "SUBJECT · ";
  document.getElementById("sceneRoundTag").textContent = `${tagPrefix}${data.tag}`;
  document.getElementById("interviewerName").textContent = getSelectedInterviewerDisplayName();
  document.getElementById("interviewerRole").textContent = data.role;
  document.getElementById("sidebarInterviewerName").textContent = getSelectedInterviewerDisplayName();
  document.getElementById("roundAdviceLabel").textContent = `${tagPrefix}${data.tag}`;
  document.getElementById("roundAdviceTitle").textContent = data.adviceTitle;
  document.getElementById("roundAdviceText").textContent = data.advice;
  document.getElementById("answerFramework").textContent = data.framework;
  document.getElementById("hintInterviewerName").textContent = getSelectedInterviewerDisplayName();
  document.getElementById("answerInterviewerName").textContent = getSelectedInterviewerDisplayName();
  document.getElementById("roundHintText").textContent = data.hint;

  roundHintPanel.hidden = true;
  sampleAnswerPanel.hidden = true;
  document.getElementById("getRoundHint").setAttribute("aria-expanded", "false");
  document.getElementById("showRoundAnswer").setAttribute("aria-expanded", "false");

  adviceSteps.replaceChildren(...data.steps.map(step => {
    const item = document.createElement("li");
    item.textContent = step;
    return item;
  }));

  updateQuestionUI();
  resetSampleSpeech();
}

function getSelectedInterviewerDisplayName() {
  const voiceId = interviewerVoice?.value || "";
  if (voiceId.includes("Neerja")) return "Neerja · Interviewer";
  return "Prabhat · Interviewer";
}

function selectTopic(topicIndex, promptIndex = 0, forceSpeak = false) {
  const wasListening = isListening || isRecognitionStarting;
  showTopic(topicIndex, promptIndex);
  const shouldSpeak = forceSpeak || autoSpeakQuestions.checked;
  if (shouldSpeak && wasListening) {
    playQuestionAfterListeningStops = true;
  } else if (shouldSpeak) {
    readQuestionAloud();
  }
}

window.startSubjectInterview = (subjectIndex, questionIndex = 0, autoPlay = true) => {
  const targetId = `subject:${subjectIndex}`;
  const foundIdx = topicEntries.findIndex(entry => entry.id === targetId);
  if (foundIdx === -1) return;
  document.getElementById("ai-interview")?.scrollIntoView({ behavior: "smooth", block: "start" });
  selectTopic(foundIdx, questionIndex, autoPlay);
};

roundSelect.addEventListener("change", () => {
  const idx = topicEntries.findIndex(entry => entry.id === roundSelect.value);
  if (idx !== -1) selectTopic(idx, 0);
});
document.getElementById("previousRound").addEventListener("click", () => selectTopic(activeTopicIndex - 1, 0));
document.getElementById("nextRound").addEventListener("click", () => selectTopic(activeTopicIndex + 1, 0));

prevTopicQuestionButton.addEventListener("click", () => {
  if (activePromptIndex <= 0) return;
  activePromptIndex -= 1;
  roundHintPanel.hidden = true;
  sampleAnswerPanel.hidden = true;
  updateQuestionUI();
  resetSampleSpeech();
  if (autoSpeakQuestions.checked) readQuestionAloud();
});

nextHrPromptButton.addEventListener("click", () => {
  const prompts = getCurrentTopic().data.prompts;
  if (activePromptIndex >= prompts.length - 1) return;
  activePromptIndex += 1;
  roundHintPanel.hidden = true;
  sampleAnswerPanel.hidden = true;
  updateQuestionUI();
  resetSampleSpeech();
  if (autoSpeakQuestions.checked) readQuestionAloud();
});

document.getElementById("getRoundHint").addEventListener("click", () => {
  resetSampleSpeech();
  roundHintPanel.hidden = false;
  sampleAnswerPanel.hidden = true;
  document.getElementById("getRoundHint").setAttribute("aria-expanded", "true");
  document.getElementById("showRoundAnswer").setAttribute("aria-expanded", "false");
});

document.getElementById("showRoundAnswer").addEventListener("click", () => {
  resetSampleSpeech();
  sampleAnswerPanel.hidden = false;
  roundHintPanel.hidden = true;
  document.getElementById("getRoundHint").setAttribute("aria-expanded", "false");
  document.getElementById("showRoundAnswer").setAttribute("aria-expanded", "true");
});

interviewerVoice.addEventListener("change", () => {
  const name = getSelectedInterviewerDisplayName();
  document.getElementById("interviewerName").textContent = name;
  document.getElementById("sidebarInterviewerName").textContent = name;
  document.getElementById("hintInterviewerName").textContent = name;
  document.getElementById("answerInterviewerName").textContent = name;
  if (scene.classList.contains("is-speaking")) {
    resetSampleSpeech();
  }
});

// Load Indian voices from server and fallback browser voices (preferring en-IN)
async function populateVoices() {
  const previousVoice = interviewerVoice.value;
  let hasServerVoices = false;
  try {
    const apiBase = await getApiBaseUrl();
    const res = await fetch(`${apiBase}/api/tts-voices`);
    if (res.ok) {
      const payload = await res.json();
      if (Array.isArray(payload.voices) && payload.voices.length > 0) {
        interviewerVoice.replaceChildren();
        for (const v of payload.voices) {
          interviewerVoice.add(new Option(v.label, v.id));
        }
        hasServerVoices = true;
      }
    }
  } catch {
    // Offline/static fallback
  }

  if ("speechSynthesis" in window) {
    const browserIndianVoices = window.speechSynthesis.getVoices()
      .filter(voice => /^en-IN/i.test(voice.lang))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!hasServerVoices) {
      interviewerVoice.replaceChildren();
      for (const v of browserIndianVoices) {
        interviewerVoice.add(new Option(`${v.name} (${v.lang})`, `browser:${v.voiceURI}`));
      }
      if (browserIndianVoices.length === 0) {
        interviewerVoice.add(new Option("Indian English (Server default)", "en-IN-PrabhatNeural"));
      }
    }
  }

  if (previousVoice && [...interviewerVoice.options].some(o => o.value === previousVoice)) {
    interviewerVoice.value = previousVoice;
  }
}

populateVoices();
window.speechSynthesis?.addEventListener?.("voiceschanged", populateVoices);

function ensureAudioAnalyser(audioElement) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioContext) audioContext = new AudioCtx();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    if (!audioSourceMap.has(audioElement)) {
      const source = audioContext.createMediaElementSource(audioElement);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.45;
      source.connect(analyser);
      analyser.connect(audioContext.destination);
      audioSourceMap.set(audioElement, analyser);
      audioAnalyser = analyser;
    }
    return audioSourceMap.get(audioElement) || audioAnalyser;
  } catch {
    return null;
  }
}

function speakWithBrowserFallback(text, button, activeLabel, requestId) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    resetSampleSpeech(false);
    speechNote.textContent = "Audio playback is unavailable in this browser. Please read the question above.";
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const indianVoice = voices.find(v => /^en-IN/i.test(v.lang))
    || voices.find(v => /india/i.test(v.name));
  utterance.lang = indianVoice?.lang || "en-IN";
  if (indianVoice) utterance.voice = indianVoice;
  utterance.rate = 0.92;

  utterance.onstart = () => {
    if (requestId !== speechRequestId) return;
    scene.classList.add("is-speaking");
    interviewerRobot?.attachAudio(null, null);
    interviewerRobot?.startSpeaking();
    button.innerHTML = `<i class="bi bi-stop-fill me-2" aria-hidden="true"></i>${activeLabel}`;
    button.setAttribute("aria-pressed", "true");
    speechNote.textContent = "Speaking in clear Indian English with 3D gestures.";
  };
  utterance.onend = () => {
    if (requestId === speechRequestId) resetSampleSpeech(false);
  };
  utterance.onerror = () => {
    if (requestId === speechRequestId) resetSampleSpeech(false);
  };

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

async function speakText(text, button, activeLabel) {
  const isAlreadyActive = button.getAttribute("aria-pressed") === "true";
  if (isAlreadyActive) {
    resetSampleSpeech();
    return;
  }

  resetSampleSpeech();
  const requestId = ++speechRequestId;
  const selectedVoice = interviewerVoice.value || "en-IN-PrabhatNeural";

  button.innerHTML = `<i class="bi bi-hourglass-split me-2" aria-hidden="true"></i>Loading Indian voice...`;
  button.setAttribute("aria-pressed", "true");

  if (selectedVoice.startsWith("browser:")) {
    speakWithBrowserFallback(text, button, activeLabel, requestId);
    return;
  }

  try {
    const apiBase = await getApiBaseUrl();
    const response = await fetch(`${apiBase}/api/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice: selectedVoice })
    });
    if (!response.ok) throw new Error(`TTS HTTP ${response.status}`);
    const payload = await response.json();
    if (requestId !== speechRequestId) return;

    if (!currentAudio) {
      currentAudio = new Audio();
      currentAudio.crossOrigin = "anonymous";
      currentAudio.preload = "auto";
    }
    const analyser = ensureAudioAnalyser(currentAudio);
    const resolvedAudioUrl = payload.audioUrl.startsWith("http")
      ? payload.audioUrl
      : `${apiBase}${payload.audioUrl}`;
    currentAudio.src = resolvedAudioUrl;

    currentAudio.onplay = () => {
      if (requestId !== speechRequestId) return;
      scene.classList.add("is-speaking");
      interviewerRobot?.attachAudio(currentAudio, analyser);
      interviewerRobot?.startSpeaking();
      button.innerHTML = `<i class="bi bi-stop-fill me-2" aria-hidden="true"></i>${activeLabel}`;
      button.setAttribute("aria-pressed", "true");
      speechNote.textContent = "Speaking in clear Indian English with 3D gestures.";
    };
    currentAudio.onended = () => {
      if (requestId === speechRequestId) resetSampleSpeech(false);
    };
    currentAudio.onerror = () => {
      if (requestId === speechRequestId) {
        speakWithBrowserFallback(text, button, activeLabel, requestId);
      }
    };

    await currentAudio.play();
  } catch {
    if (requestId === speechRequestId) {
      speakWithBrowserFallback(text, button, activeLabel, requestId);
    }
  }
}

function readQuestionAloud() {
  return speakText(
    questionText.textContent,
    speakButton,
    "Stop interviewer question"
  );
}

speakButton.addEventListener("click", readQuestionAloud);
autoSpeakQuestions.addEventListener("change", () => {
  if (autoSpeakQuestions.checked) readQuestionAloud();
});
hearAnswerButton.addEventListener("click", () => speakText(
  document.getElementById("roundSampleAnswer").textContent,
  hearAnswerButton,
  "Stop example answer"
));

function updateSpeechInputIndicator(active) {
  speechInputButton.classList.toggle("is-listening", active);
  speechInputButton.setAttribute("aria-pressed", String(active));
  speechInputButton.setAttribute("aria-label", active ? "Stop voice typing" : "Start voice typing");
  speechInputButton.title = active
    ? "Stop voice typing"
    : "Start voice typing. Your browser may process audio online.";
  speechInputButton.innerHTML = active
    ? '<i class="bi bi-stop-fill" aria-hidden="true"></i>'
    : '<i class="bi bi-mic-fill" aria-hidden="true"></i>';
  participantMicIcon.className = active ? "bi bi-mic-fill is-listening" : "bi bi-mic-mute-fill";
  participantMicIcon.setAttribute("aria-label", active ? "Voice typing active" : "Microphone off");
  participantMicStatus.textContent = active ? "Voice typing active" : "Practice tile · mic off";
  practiceResponse.readOnly = active;
  transcriptionLanguage.disabled = active;
}

if (!SpeechRecognitionAPI) {
  speechInputButton.disabled = true;
  speechRecognitionStatus.textContent = "Speech-to-text is not supported in this browser. You can type your answer instead.";
} else {
  speechRecognition = new SpeechRecognitionAPI();
  speechRecognition.continuous = true;
  speechRecognition.interimResults = true;
  speechRecognition.maxAlternatives = 1;

  let textBeforeDictation = "";
  let recognitionErrorMessage = "";
  let recognitionStopMessage = "";

  speechRecognition.onstart = () => {
    isRecognitionStarting = false;
    isListening = true;
    recognitionErrorMessage = "";
    updateSpeechInputIndicator(true);
    speechRecognitionStatus.dataset.state = "listening";
    speechRecognitionStatus.textContent = "Listening. Speak your answer, then tap the mic to stop.";
  };

  speechRecognition.onresult = event => {
    let finalText = "";
    let interimText = "";
    for (let index = 0; index < event.results.length; index += 1) {
      const result = event.results[index];
      const words = result[0]?.transcript?.trim();
      if (!words) continue;
      if (result.isFinal) finalText += `${words} `;
      else interimText += `${words} `;
    }
    practiceResponse.value = [textBeforeDictation, finalText.trim(), interimText.trim()]
      .filter(Boolean)
      .join(" ");
    practiceResponse.scrollTop = practiceResponse.scrollHeight;
  };

  speechRecognition.onerror = event => {
    const messages = {
      "not-allowed": "Microphone permission was blocked. You can type your answer instead.",
      "service-not-allowed": "The browser speech service is unavailable. You can type your answer instead.",
      "no-speech": "No speech was detected. Tap the mic to try again.",
      "audio-capture": "No microphone was found. Check your device or type your answer.",
      "network": "The browser speech service could not connect. You can type your answer instead."
    };
    recognitionErrorMessage = messages[event.error] || "Speech recognition stopped. You can type or try again.";
    speechRecognitionStatus.dataset.state = "error";
    speechRecognitionStatus.textContent = recognitionErrorMessage;
  };

  speechRecognition.onend = () => {
    isListening = false;
    isRecognitionStarting = false;
    updateSpeechInputIndicator(false);
    speechRecognitionStatus.dataset.state = recognitionErrorMessage ? "error" : "idle";
    speechRecognitionStatus.textContent = recognitionErrorMessage
      || recognitionStopMessage
      || (practiceResponse.value.trim() ? "Stopped. Your answer is ready to edit." : "Microphone is off.");
    recognitionErrorMessage = "";
    recognitionStopMessage = "";

    if (playQuestionAfterListeningStops) {
      playQuestionAfterListeningStops = false;
      if (autoSpeakQuestions.checked) readQuestionAloud();
    }
  };

  speechInputButton.addEventListener("click", () => {
    if (isListening || isRecognitionStarting) {
      recognitionStopMessage = "Voice typing stopped. Your answer is ready to edit.";
      speechRecognition.stop();
      return;
    }

    textBeforeDictation = practiceResponse.value.trim();
    recognitionErrorMessage = "";
    recognitionStopMessage = "";
    speechRecognition.lang = transcriptionLanguage.value;
    speechRecognitionStatus.dataset.state = "starting";
    speechRecognitionStatus.textContent = "Starting voice typing. Allow microphone access if your browser asks.";
    isRecognitionStarting = true;
    try {
      speechRecognition.start();
    } catch {
      isRecognitionStarting = false;
      speechRecognitionStatus.dataset.state = "error";
      speechRecognitionStatus.textContent = "Could not start speech recognition. Check browser support and microphone permission, or type your answer.";
    }
  });
}

window.startResumeInterview = (customTopic, autoPlay = true) => {
  if (!customTopic || !Array.isArray(customTopic.prompts) || customTopic.prompts.length === 0) return;
  const customId = "resume:tailored";
  const normalized = {
    id: customId,
    group: "round",
    data: {
      tag: (customTopic.tag || "RESUME INTERVIEW").toUpperCase(),
      persona: customTopic.persona || "technical",
      interviewerProfile: "interviewer1",
      interviewer: "Interview Assistant",
      role: customTopic.role || "Tailored Resume Mock Interview",
      prompts: customTopic.prompts,
      adviceTitle: customTopic.adviceTitle || "Connect answers to your resume projects.",
      advice: customTopic.advice || "Refer directly to the problem you solved, your technical contribution, and one measurable result from your resume.",
      hint: customTopic.hint || "Keep it practical: state the project goal, the stack you used, and one outcome you verified.",
      steps: Array.isArray(customTopic.steps) && customTopic.steps.length
        ? customTopic.steps
        : [
            "Reference the exact project or skill from your resume.",
            "Explain one technical choice and why you made it.",
            "Share the result or what you learned."
          ],
      framework: customTopic.framework || "Project · Architecture · Action · Result"
    }
  };
  const existingIdx = topicEntries.findIndex(entry => entry.id === customId);
  let targetIdx;
  if (existingIdx !== -1) {
    topicEntries[existingIdx] = normalized;
    const option = roundSelect?.querySelector(`option[value="${customId}"]`);
    if (option) option.textContent = `Resume Mock · ${normalized.data.role}`;
    targetIdx = existingIdx;
  } else {
    topicEntries.unshift(normalized);
    if (roundSelect) {
      let customGroup = roundSelect.querySelector('optgroup[data-custom-resume="true"]');
      if (!customGroup) {
        customGroup = document.createElement("optgroup");
        customGroup.label = "Tailored Resume Interview";
        customGroup.dataset.customResume = "true";
        roundSelect.prepend(customGroup);
      }
      customGroup.replaceChildren(new Option(`Resume Mock · ${normalized.data.role}`, customId));
    }
    targetIdx = 0;
  }
  document.getElementById("ai-interview")?.scrollIntoView({ behavior: "smooth", block: "start" });
  selectTopic(targetIdx, 0, autoPlay);
};

window.addEventListener("careerlaunch:locked", () => {
  resetSampleSpeech();
});

showTopic(0, 0);
