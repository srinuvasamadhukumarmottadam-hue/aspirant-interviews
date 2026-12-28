
const subjects = [
  {
    name: "HTML & CSS", icon: "bi-code-slash",
    category: "Web Development", level: "Beginner",
    description: "Web page structure, styling and responsive design.",
    questions: [
      ["What is HTML, and why do we use it?", "HTML is the markup language used to build the structure and content of web pages."],
      ["What is CSS, and what does it do?", "CSS controls the colors, fonts, spacing, and layout of web pages."],
      ["What is semantic HTML? Give a few examples.", "Semantic HTML uses meaningful tags like header, nav, main, and article so browsers and screen readers understand the page."],
      ["What is the CSS box model?", "Every element on a page is a box made of four parts: content, padding, border, and margin."],
      ["What is responsive design?", "Responsive design makes a website look clean and work well on phones, tablets, and laptops."]
    ]
  },
  {
    name: "JavaScript", icon: "bi-filetype-js",
    category: "Programming", level: "Beginner",
    description: "Learn variables, functions, objects and DOM.",
    questions: [
      ["What is JavaScript, and where is it used?", "JavaScript is a programming language that adds interactivity and dynamic behavior to websites."],
      ["What is the difference between let and const?", "Both are block-scoped. You can change the value of a let variable later, while a const variable cannot be reassigned."],
      ["What is a closure in JavaScript?", "A closure happens when an inner function remembers variables from its outer function even after the outer function finishes."],
      ["What is the DOM?", "The DOM, or Document Object Model, represents an HTML page as a tree of objects that JavaScript can read and update."],
      ["What is a Promise in JavaScript?", "A Promise represents a task that finishes in the future, either succeeding with a result or failing with an error."]
    ]
  },
  {
    name: "React.js", icon: "bi-boxes",
    category: "Web Development", level: "Intermediate",
    description: "Components, hooks, props and state.",
    questions: [
      ["What is React, and why do developers use it?", "React is a JavaScript library for building user interfaces using reusable components."],
      ["What are React hooks?", "Hooks let function components use React features such as state and side effects."],
      ["What are props in React?", "Props pass data from a parent component down to a child component."],
      ["What is useState used for?", "useState is a React hook that stores and updates changing data inside a component."],
      ["What is the virtual DOM?", "The virtual DOM is a lightweight copy in memory that React uses to update only the parts of the page that changed."]
    ]
  },
  {
    name: "Python", icon: "bi-terminal",
    category: "Programming", level: "Beginner",
    description: "Syntax, data types, functions and OOP.",
    questions: [
      ["What is Python, and why is it popular?", "Python is an easy-to-read programming language used for web development, automation, and data science."],
      ["What is the difference between a list and a tuple?", "A list can be changed after you create it, while a tuple cannot be changed once created."],
      ["What is a dictionary in Python?", "A dictionary stores data in key and value pairs for fast lookup."],
      ["What is PEP 8?", "PEP 8 is the official style guide for writing clean and readable Python code."],
      ["How does exception handling work in Python?", "Python uses try, except, and finally blocks to catch errors safely without crashing the program."]
    ]
  },
  {
    name: "Java", icon: "bi-cup-hot",
    category: "Programming", level: "Intermediate",
    description: "OOP, classes, inheritance and exceptions.",
    questions: [
      ["What is Java?", "Java is a class-based, object-oriented programming language designed to run on any device with a JVM."],
      ["What is inheritance in Java?", "Inheritance lets a new class reuse properties and methods from an existing parent class."],
      ["What is polymorphism in Java?", "Polymorphism lets the same method name behave differently depending on the object calling it."],
      ["What is the JVM?", "The JVM, or Java Virtual Machine, executes Java bytecode on your computer."],
      ["How does exception handling work in Java?", "Java uses try, catch, and finally blocks to handle errors cleanly while a program runs."]
    ]
  },
  {
    name: "C & C++", icon: "bi-cpu",
    category: "Programming", level: "Beginner",
    description: "Pointers, memory, functions and OOP basics.",
    questions: [
      ["What is a pointer in C and C++?", "A pointer stores the memory address of another variable."],
      ["What is a class in C++?", "A class is a blueprint that groups variables and functions together into one unit."],
      ["What is a constructor?", "A constructor runs automatically when an object is created to set up its starting values."],
      ["What is the main difference between C and C++?", "C is mainly procedural, while C++ supports both procedural and object-oriented programming."],
      ["What is a memory leak?", "A memory leak happens when a program allocates memory and forgets to release it after use."]
    ]
  },
  {
    name: "SQL & DBMS", icon: "bi-database",
    category: "Database", level: "Beginner",
    description: "Queries, joins, keys and normalization.",
    questions: [
      ["What is a primary key?", "A primary key uniquely identifies each row in a table and cannot be empty."],
      ["What is a foreign key?", "A foreign key links a row in one table to a matching row in another table."],
      ["What is normalization in a database?", "Normalization organizes database tables cleanly to reduce duplicate data and keep records accurate."],
      ["What is a JOIN in SQL?", "A JOIN combines matching rows from two or more tables in a database."],
      ["What is the difference between WHERE and HAVING?", "WHERE filters rows before grouping, while HAVING filters groups after aggregation."]
    ]
  },
  {
    name: "Operating Systems", icon: "bi-pc-display",
    category: "Computer Science", level: "Intermediate",
    description: "Processes, memory and scheduling.",
    questions: [
      ["What is an operating system?", "An operating system manages computer hardware, memory, files, and running programs."],
      ["What is a process?", "A process is a program that is currently running in memory."],
      ["What is a thread?", "A thread is a smaller execution unit running inside a process."],
      ["What is a deadlock?", "Deadlock happens when processes wait forever for resources held by each other."],
      ["What is virtual memory?", "Virtual memory combines RAM and disk storage so the system can run larger programs smoothly."]
    ]
  },
  {
    name: "Computer Networks", icon: "bi-globe2",
    category: "Computer Science", level: "Intermediate",
    description: "TCP/IP, DNS, HTTP and network layers.",
    questions: [
      ["What is an IP address?", "An IP address is a unique number that identifies a device on a network."],
      ["What is DNS, and why is it needed?", "DNS converts website names like example.com into IP addresses so browsers can connect."],
      ["What is the difference between TCP and UDP?", "TCP gives reliable, ordered delivery, while UDP is faster and does not verify lost packets."],
      ["What is HTTP?", "HTTP is the protocol web browsers and servers use to transfer pages and data."],
      ["What does a router do?", "A router forwards data packets between networks so they reach the right device."]
    ]
  },
  {
    name: "Data Structures", icon: "bi-diagram-3",
    category: "Computer Science", level: "Intermediate",
    description: "Arrays, linked lists, stacks and trees.",
    questions: [
      ["What is a data structure?", "A data structure is a way to organize and store data so we can access and update it efficiently."],
      ["What is a stack?", "A stack follows Last In, First Out, so the last item added is the first item removed."],
      ["What is a queue?", "A queue follows First In, First Out, so items leave in the same order they arrived."],
      ["What is a linked list?", "A linked list is a chain of nodes where each node holds data and a link to the next node."],
      ["What is Big O notation?", "Big O notation describes how an algorithm's speed or memory usage grows as the input gets larger."]
    ]
  },
  {
    name: "Aptitude", icon: "bi-calculator",
    category: "Aptitude", level: "Beginner",
    description: "Percentages, ratios, averages and speed.",
    questions: [
      ["What is 20 percent of 250?", "20 percent of 250 is (20 divided by 100) times 250, which equals 50."],
      ["What is the average of 10, 20, and 30?", "Add 10, 20, and 30 to get 60, then divide by 3. The average is 20."],
      ["A product costs 800 rupees and has a 10 percent discount. What is the final price?", "The discount is 80 rupees, so the final price is 720 rupees."],
      ["A car travels 120 kilometers in 2 hours. What is its average speed?", "Average speed equals distance divided by time, which is 120 divided by 2, or 60 kilometers per hour."],
      ["What is the ratio of 12 to 18 in simplest form?", "Divide both numbers by 6. The simplest ratio is 2 to 3."]
    ]
  },
  {
    name: "Logical Reasoning", icon: "bi-puzzle",
    category: "Aptitude", level: "Beginner",
    description: "Patterns, series and logical puzzles.",
    questions: [
      ["Find the next number in the pattern: 2, 4, 6, 8.", "The answer is 10, because each number increases by 2."],
      ["Find the next number in the pattern: 3, 6, 12, 24.", "The answer is 48, because each number is doubled."],
      ["What is deductive reasoning?", "Deductive reasoning uses general rules or facts to reach a clear logical conclusion."],
      ["What is an analogy?", "An analogy compares how two pairs of items are related in a similar way."],
      ["How should you solve a logic puzzle?", "List the given conditions, organize the known facts, rule out contradictions, and verify your final answer."]
    ]
  },
  {
    name: "Verbal Ability", icon: "bi-chat-left-text",
    category: "Aptitude", level: "Beginner",
    description: "Grammar, vocabulary and comprehension.",
    questions: [
      ["What is a synonym?", "A synonym is a word that has the same or nearly the same meaning as another word."],
      ["What is an antonym?", "An antonym is a word that has the opposite meaning of another word."],
      ["What is active voice?", "In active voice, the subject of the sentence performs the action directly."],
      ["How can you improve reading comprehension?", "Read carefully, identify the main idea of each paragraph, and use nearby clues to understand new words."],
      ["What is subject-verb agreement?", "A singular subject must use a singular verb, and a plural subject must use a plural verb."]
    ]
  },
  {
    name: "HR Interview", icon: "bi-people",
    category: "Career", level: "Beginner",
    description: "Common HR questions and answer strategies.",
    questions: [
      ["Tell me about yourself.", "Introduce your education, key skills, one or two projects, and why you want this job."],
      ["Why should we hire you?", "Connect your relevant skills, willingness to learn, and project work to what the company needs."],
      ["What are your strengths?", "Share two or three real strengths and support them with honest examples."],
      ["What is your weakness?", "Mention a real area you are improving and explain the steps you are taking to get better."],
      ["Where do you see yourself in five years?", "Share realistic career goals and how growing in this role matches your plans."]
    ]
  },
  {
    name: "Resume & Career", icon: "bi-file-earmark-person",
    category: "Career", level: "Beginner",
    description: "Resume writing, projects and career planning.",
    questions: [
      ["What should a fresher include on a resume?", "Include your contact details, education, skills, projects, internships, and key achievements."],
      ["How do you explain a project clearly?", "Explain the problem, what work you personally did, the tools you used, and what you learned."],
      ["What is an ATS-friendly resume?", "It uses clear headings, simple formatting, and truthful keywords so hiring software can scan it easily."],
      ["How should you describe a skill you are still learning?", "Be honest about your current level and mention what small projects or exercises you have practised."],
      ["How do you prepare for a company interview?", "Read the job description, revise key subjects, practice speaking your answers, and prepare questions for the interviewer."]
    ]
  },
  {
    name: "Cybersecurity", icon: "bi-shield-check",
    category: "Computer Science", level: "Intermediate",
    description: "Encryption, authentication and security basics.",
    questions: [
      ["What is cybersecurity?", "Cybersecurity protects computers, networks, and data from online attacks."],
      ["What is encryption?", "Encryption scrambles readable data into secret text using a key so only authorized users can read it."],
      ["What is phishing?", "Phishing is a fake email or message that tries to trick people into sharing passwords or private information."],
      ["What is multi-factor authentication?", "Multi-factor authentication asks for two or more checks, such as a password plus a code on your phone."],
      ["What is the principle of least privilege?", "Users and programs should receive only the minimum permissions needed to do their work."]
    ]
  },
  {
    name: "Cloud Computing", icon: "bi-cloud",
    category: "Computer Science", level: "Intermediate",
    description: "Cloud services, deployment and scalability.",
    questions: [
      ["What is cloud computing?", "Cloud computing delivers servers, storage, and software over the internet instead of buying local hardware."],
      ["What is IaaS?", "Infrastructure as a Service lets you rent virtual computers, networking, and storage online."],
      ["What is SaaS?", "Software as a Service lets you use full applications in a browser without installing them."],
      ["What is scalability in the cloud?", "Scalability means a system can handle higher or lower traffic by adjusting resources automatically."],
      ["What is a public cloud?", "A public cloud offers shared computing services over the internet to many customers."]
    ]
  },
  {
    name: "Software Company Coding Round", icon: "bi-code-square",
    category: "Company Interviews", level: "Fresher",
    description: "Common entry-level coding patterns with clear complexity explanations.",
    questions: [
      ["Suppose you have an array of numbers and a target sum. How will you find two numbers that add up to the target?", "Use a hash map to store numbers you have seen. For each number, check if target minus that number is already in the map. This runs in O(n) time."],
      ["How do you check if a word or sentence reads the same forward and backward, ignoring spaces and capital letters?", "Use two pointers from the start and end, skip spaces, compare lowercase characters, and move inward."],
      ["How do you check whether brackets in an expression are balanced?", "Push opening brackets onto a stack. When you see a closing bracket, check that it matches the top opening bracket."],
      ["How do you merge two sorted arrays into one sorted array?", "Use one pointer for each array, repeatedly pick the smaller value, and copy any remaining items at the end."],
      ["How does binary search find a value in a sorted array?", "Compare the target with the middle item and discard the half that cannot contain it until you find the value."]
    ]
  },
  {
    name: "Computer Science Fundamentals Round", icon: "bi-cpu",
    category: "Company Interviews", level: "Fresher",
    description: "OOP, operating systems, networking and test-case basics.",
    questions: [
      ["What is the difference between a process and a thread?", "A process has its own separate memory, while threads run inside a process and share memory with each other."],
      ["When should you choose TCP over UDP, or UDP over TCP?", "Choose TCP when every packet must arrive reliably in order, and choose UDP when speed matters more than occasional packet loss."],
      ["What are the four main principles of object-oriented programming?", "They are encapsulation, abstraction, inheritance, and polymorphism."],
      ["What happens after you type a website name in a browser and press Enter?", "The browser looks up the IP address using DNS, opens a secure TLS connection, sends an HTTP request, and renders the page."],
      ["What test cases should you check for a function that takes an array?", "Test an empty array, a single item, duplicate numbers, negative numbers, normal values, and invalid inputs."]
    ]
  },
  {
    name: "SQL and Database Interview Round", icon: "bi-database-check",
    category: "Company Interviews", level: "Fresher",
    description: "Joins, grouping, keys and query performance.",
    questions: [
      ["What is the difference between INNER JOIN and LEFT JOIN?", "INNER JOIN returns only matching rows from both tables, while LEFT JOIN keeps all rows from the left table even when there is no match."],
      ["How do you find email addresses that appear more than once in a table?", "Group rows by email and use HAVING COUNT(*) > 1 to show duplicates."],
      ["How can you find the second highest salary in a table?", "Rank unique salaries in descending order with DENSE_RANK and pick the row with rank 2."],
      ["What is the difference between a primary key and a foreign key?", "A primary key uniquely identifies a row in its own table, while a foreign key connects to a key in another table."],
      ["What does a database index do, and what is its trade-off?", "An index speeds up data reads and searches, but takes extra storage and slightly slows down inserts and updates."]
    ]
  },
  {
    name: "Web Developer Company Round", icon: "bi-window-stack",
    category: "Company Interviews", level: "Fresher",
    description: "Frontend, APIs, accessibility, security and performance scenarios.",
    questions: [
      ["How should a web page handle an API call that is loading, fails, or returns empty data?", "Show a loading message while waiting, a clear retry message if it fails, and a helpful empty state when no items exist."],
      ["How do you keep a website safe when showing text typed by users?", "Treat user text as untrusted and insert it safely using textContent instead of raw HTML."],
      ["How do you make a web form easy to use with a keyboard and screen reader?", "Connect clear labels to inputs, support keyboard tabbing, show visible focus, and announce validation errors clearly."],
      ["If a web page feels slow, how will you check what is wrong before changing code?", "Measure load speed and rendering in browser developer tools first, find the biggest bottleneck, then optimize it."],
      ["What is CORS, and where should cross-origin access be controlled?", "CORS lets a server tell the browser which external websites are allowed to call its APIs."]
    ]
  },
  {
    name: "Project and Debugging Interview Round", icon: "bi-bug",
    category: "Company Interviews", level: "Fresher",
    description: "Explain your contribution, investigate bugs and show how you test.",
    questions: [
      ["Walk me through a project you built. What problem did it solve, and what work did you do?", "Explain the problem, the exact part you built, the tools you chose, the outcome, and one lesson you learned."],
      ["Tell me about a difficult bug you faced and how you found the cause.", "Explain how you reproduced the bug, checked step by step to find the root cause, fixed it, and tested it."],
      ["If an API sometimes gives an error, how will you make the experience smooth for the user?", "Handle timeouts and errors gracefully, show a friendly message, and allow a safe retry."],
      ["How do you decide what tests to write for a project?", "Test the normal flow first, then check edge cases, empty inputs, and error cases."],
      ["If a teammate asks for a feature change close to a deadline, what will you do?", "Discuss what is most urgent, check how much time and risk it adds, agree on a safe scope, and test carefully."]
    ]
  },
  {
    name: "Behavioral Questions for Software Roles", icon: "bi-chat-square-heart",
    category: "Company Interviews", level: "Fresher",
    description: "Practice truthful examples about teamwork, feedback and learning.",
    questions: [
      ["Tell me about a time you disagreed with a teammate, and how you handled it.", "Focus on the shared goal, listen calmly, compare options together, and explain the outcome honestly."],
      ["Tell me about a time you got feedback and used it to improve your work.", "Mention the feedback you received, what you changed, and how it improved your result."],
      ["Tell me about a mistake in a project and what you learned from it.", "Explain what happened honestly without blaming others, how you fixed it, and what you changed afterward."],
      ["How do you learn a new tool or language you have not used before?", "Read the official basics, build a small working example, ask good questions, and apply it in a project."],
      ["Why are you interested in this software role or company?", "Connect the role's work to your skills and mention a specific product or problem area you like."]
    ]
  },
  {
    name: "System Design Starters", icon: "bi-diagram-3-fill",
    category: "Company Interviews", level: "Intermediate",
    description: "Entry-level design scenarios; clarify requirements before proposing components.",
    questions: [
      ["How would you design a simple URL shortener?", "Ask about traffic and expiry rules, build create and redirect endpoints, store short code mappings, and handle collisions."],
      ["If a service suddenly gets ten times more traffic, what will you check first?", "Check response time, error rates, and database load, protect it with rate limits or caching, then scale the bottleneck."],
      ["How would you design a safe image upload feature?", "Check file size and file type on the server, rename uploaded files safely, and store them securely."],
      ["How can an API avoid saving duplicate data when a user clicks twice or retries?", "Send a unique request key with the action so the server recognizes repeats and avoids creating duplicates."],
      ["What questions should you ask before designing a chat feature?", "Ask about group size, message history, file sharing, online status, and expected number of users."]
    ]
  }
];

const quizQuestions = [
  {
    question: "Which language is primarily used to structure web pages?",
    options: ["Python", "HTML", "SQL", "C++"],
    answer: 1,
    explanation: "HTML defines the structure and content of web pages."
  },
  {
    question: "Which React hook is used to manage component state?",
    options: ["useState", "usePage", "useStyle", "useLink"],
    answer: 0,
    explanation: "useState lets function components manage local state."
  },
  {
    question: "Which SQL command retrieves records?",
    options: ["INSERT", "DELETE", "SELECT", "UPDATE"],
    answer: 2,
    explanation: "SELECT retrieves data from one or more database tables."
  },
  {
    question: "What is 20% of 250?",
    options: ["25", "40", "50", "75"],
    answer: 2,
    explanation: "250 × 20 / 100 = 50."
  },
  {
    question: "Which data structure follows FIFO?",
    options: ["Stack", "Queue", "Tree", "Graph"],
    answer: 1,
    explanation: "FIFO means First In, First Out, which is the usual queue behavior."
  }
];

const grid = document.getElementById("subjectGrid");
const searchInput = document.getElementById("subjectSearch");
const clearSearch = document.getElementById("clearSearch");
const emptyState = document.getElementById("emptyState");
const filterList = document.getElementById("filterList");

let activeFilter = "All";
let quizIndex = 0;
let quizScore = 0;
let selectedAnswer = null;
let quizAnswers = [];

window.careerLaunchSubjects = subjects;

const totalQuestions = subjects.reduce((total, subject) => total + subject.questions.length, 0);
document.getElementById("subjectCount").textContent = subjects.length;
document.getElementById("questionCountTotal").textContent = totalQuestions;
document.getElementById("quizQuestionCount").textContent = quizQuestions.length;

document.getElementById("year").textContent = new Date().getFullYear();

function renderSubjects() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = subjects.filter(subject => {
    const categoryMatch =
      activeFilter === "All" || subject.category === activeFilter;

    const searchableText = [
      subject.name,
      subject.category,
      subject.description,
      ...subject.questions.flat()
    ].join(" ").toLowerCase();

    return categoryMatch && searchableText.includes(query);
  });

  grid.innerHTML = filtered.map((subject, index) => {
    const originalIndex = subjects.indexOf(subject);

    return `
      <div class="col-sm-6 col-lg-4">
        <article class="subject-card" style="animation-delay:${Math.min(index * 45, 400)}ms">
          <div class="subject-top">
            <div class="subject-icon"><i class="bi ${subject.icon}"></i></div>
            <span class="subject-level">${subject.level}</span>
          </div>
          <span class="subject-category">${subject.category}</span>
          <h3>${subject.name}</h3>
          <p>${subject.description}</p>
          <span class="subject-question-count"><i class="bi bi-chat-left-text" aria-hidden="true"></i> ${subject.questions.length} practice questions</span>
          <div class="subject-card-actions">
            <button class="subject-open" type="button" data-subject="${originalIndex}">
              Explore questions and answers
              <i class="bi bi-arrow-up-right"></i>
            </button>
            <button class="subject-ask-btn" type="button" data-ask-subject="${originalIndex}">
              <i class="bi bi-volume-up" aria-hidden="true"></i> Ask with voice assistant
            </button>
          </div>
        </article>
      </div>`;
  }).join("");

  emptyState.classList.toggle("d-none", filtered.length > 0);
  document.getElementById("subjectResults").textContent = filtered.length === 0
    ? ""
    : `${filtered.length} ${filtered.length === 1 ? "subject" : "subjects"} found`;
}

filterList.addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;

  activeFilter = button.dataset.filter;

  filterList.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.toggle("active", btn === button);
    btn.setAttribute("aria-pressed", String(btn === button));
  });

  renderSubjects();
});

document.getElementById("resetSubjectFilters").addEventListener("click", () => {
  searchInput.value = "";
  activeFilter = "All";
  filterList.querySelectorAll(".filter-btn").forEach(btn => {
    const isAll = btn.dataset.filter === "All";
    btn.classList.toggle("active", isAll);
    btn.setAttribute("aria-pressed", String(isAll));
  });
  renderSubjects();
  searchInput.focus();
});

document.querySelectorAll("[data-category-target]").forEach(link => {
  link.addEventListener("click", () => {
    activeFilter = link.dataset.categoryTarget;
    filterList.querySelectorAll(".filter-btn").forEach(button => {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    renderSubjects();
  });
});

searchInput.addEventListener("input", renderSubjects);

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  renderSubjects();
  searchInput.focus();
});

grid.addEventListener("click", event => {
  const askButton = event.target.closest("[data-ask-subject]");
  if (askButton) {
    const subjectIndex = Number(askButton.dataset.askSubject);
    if (typeof window.startSubjectInterview === "function") {
      window.startSubjectInterview(subjectIndex, 0, true);
    }
    return;
  }

  const button = event.target.closest("[data-subject]");
  if (!button) return;

  const subjectIndex = Number(button.dataset.subject);
  const subject = subjects[subjectIndex];
  if (!subject) return;

  document.getElementById("modalTitle").textContent = subject.name;

  document.getElementById("modalQuestions").innerHTML =
    subject.questions.map(([question, answer], index) => `
      <div class="modal-question">
        <h5><span class="accent">${String(index + 1).padStart(2, "0")}.</span> ${question}</h5>
        <div class="d-flex flex-wrap gap-2 mt-2">
          <button class="btn btn-sm btn-outline-light rounded-pill"
            type="button" data-answer="${index}" aria-controls="answer-${index}" aria-expanded="false">
            <i class="bi bi-eye me-1"></i> Show answer
          </button>
          <button class="btn btn-sm btn-glow rounded-pill"
            type="button" data-ask-modal-subject="${subjectIndex}" data-ask-modal-question="${index}">
            <i class="bi bi-volume-up me-1"></i> Ask in voice room
          </button>
        </div>
        <div class="answer-reveal mt-3 d-none" id="answer-${index}">
          <strong class="accent">Sample answer</strong>
          <p class="sample-answer mb-0 mt-2">${answer}</p>
        </div>
      </div>
    `).join("");

  bootstrap.Modal.getOrCreateInstance(
    document.getElementById("subjectModal")
  ).show();
});

document.getElementById("modalQuestions").addEventListener("click", event => {
  const askModalButton = event.target.closest("[data-ask-modal-subject]");
  if (askModalButton) {
    const subjectIndex = Number(askModalButton.dataset.askModalSubject);
    const questionIndex = Number(askModalButton.dataset.askModalQuestion);
    bootstrap.Modal.getInstance(document.getElementById("subjectModal"))?.hide();
    if (typeof window.startSubjectInterview === "function") {
      window.startSubjectInterview(subjectIndex, questionIndex, true);
    }
    return;
  }

  const button = event.target.closest("[data-answer]");
  if (!button) return;

  const index = button.dataset.answer;
  const answer = document.getElementById(`answer-${index}`);
  const isHidden = answer.classList.toggle("d-none");

  button.setAttribute("aria-expanded", String(!isHidden));
  button.innerHTML = isHidden
    ? '<i class="bi bi-eye me-1"></i> Show answer'
    : '<i class="bi bi-eye-slash me-1"></i> Hide answer';
});

// Mock test
function renderQuiz({ focusQuestion = false } = {}) {
  const question = quizQuestions[quizIndex];

  selectedAnswer = null;
  document.getElementById("quizContent").classList.remove("d-none");
  document.getElementById("quizResult").classList.add("d-none");
  document.getElementById("quizHeading").textContent = "Try a quick knowledge check";

  document.getElementById("questionCount").textContent =
    `Question ${quizIndex + 1} of ${quizQuestions.length}`;

  const percent = Math.round((quizIndex / quizQuestions.length) * 100);

  document.getElementById("quizPercent").textContent = `${percent}% completed`;
  document.getElementById("quizProgressBar").style.width = `${percent}%`;
  document.querySelector(".quiz-progress").setAttribute("aria-valuenow", String(percent));
  document.getElementById("quizQuestion").textContent = question.question;

  document.getElementById("answerOptions").innerHTML =
    question.options.map((option, index) => `
      <button class="answer-option" type="button" data-option="${index}" aria-pressed="false">
        <span class="option-letter">${String.fromCharCode(65 + index)}</span>
        <span>${option}</span>
      </button>
    `).join("");

  const nextButton = document.getElementById("nextQuestion");
  nextButton.disabled = true;
  nextButton.innerHTML = quizIndex === quizQuestions.length - 1
    ? 'Finish Test <i class="bi bi-check2 ms-2"></i>'
    : 'Next Question <i class="bi bi-arrow-right ms-2"></i>';

  if (focusQuestion) document.getElementById("quizQuestion").focus();
}

document.getElementById("answerOptions").addEventListener("click", event => {
  const button = event.target.closest("[data-option]");
  if (!button) return;

  selectedAnswer = Number(button.dataset.option);

  document.querySelectorAll(".answer-option").forEach(option => {
    option.classList.toggle("selected", option === button);
    option.setAttribute("aria-pressed", String(option === button));
  });

  document.getElementById("nextQuestion").disabled = false;
});

document.getElementById("nextQuestion").addEventListener("click", () => {
  if (selectedAnswer === null) return;

  const question = quizQuestions[quizIndex];

  quizAnswers[quizIndex] = selectedAnswer;

  if (selectedAnswer === question.answer) {
    quizScore++;
  }

  if (quizIndex < quizQuestions.length - 1) {
    quizIndex++;
    renderQuiz({ focusQuestion: true });
  } else {
    showQuizResult();
  }
});

function showQuizResult() {
  document.getElementById("quizContent").classList.add("d-none");
  document.getElementById("quizResult").classList.remove("d-none");
  document.getElementById("quizHeading").textContent = "Test Completed";
  document.getElementById("quizPercent").textContent = "100% completed";
  document.getElementById("quizProgressBar").style.width = "100%";
  document.querySelector(".quiz-progress").setAttribute("aria-valuenow", "100");
  document.getElementById("questionCount").textContent =
    `${quizQuestions.length} questions completed`;

  document.getElementById("resultScore").textContent =
    `${quizScore} / ${quizQuestions.length}`;

  const message = quizScore === quizQuestions.length
    ? "Excellent! You answered every question correctly."
    : quizScore >= 3
      ? "Good work! Review the topics you missed and keep improving."
      : "Keep practising! Review the basics and try the test again.";

  document.getElementById("resultMessage").textContent = message;

  const result = document.getElementById("quizResult");
  result.querySelector(".result-feedback")?.remove();

  const feedback = document.createElement("div");
  feedback.className = "result-feedback text-start mt-4";

  quizQuestions.forEach((question, index) => {
    const correct = quizAnswers[index] === question.answer;

    const wrapper = document.createElement("div");
    wrapper.className = "modal-question";

    const heading = document.createElement("h5");
    heading.textContent = `${correct ? "Correct" : "Review"}: ${question.question}`;

    const explanation = document.createElement("p");
    explanation.className = "quiz-explanation";
    explanation.textContent = `Correct answer: ${question.options[question.answer]}. ${question.explanation}`;

    wrapper.append(heading, explanation);
    feedback.appendChild(wrapper);
  });

  result.insertBefore(feedback, result.querySelector("#restartQuiz"));
  window.dispatchEvent(new CustomEvent("careerlaunch:quiz-completed", {
    detail: { score: quizScore, total: quizQuestions.length }
  }));
}

document.getElementById("restartQuiz").addEventListener("click", () => {
  quizIndex = 0;
  quizScore = 0;
  selectedAnswer = null;
  quizAnswers = [];
  renderQuiz({ focusQuestion: true });
});

// Navbar scroll effect
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 30);
}, { passive: true });

// Close mobile navigation after choosing a link
document.querySelectorAll("#navMenu .nav-link, #navMenu .btn, #navMenu .theme-toggle, #navMenu .auth-nav-btn").forEach(link => {
  link.addEventListener("click", () => {
    const menu = document.getElementById("navMenu");

    if (menu.classList.contains("show")) {
      bootstrap.Collapse.getOrCreateInstance(menu).hide();
    }
  });
});

const themeToggles = Array.from(document.querySelectorAll("[data-theme-toggle]"));
let savedTheme = "dark";

try {
  savedTheme = localStorage.getItem("careerlaunch-theme") || "dark";
} catch {
  // Theme switching still works for this visit if browser storage is unavailable.
}

function applyTheme(theme) {
  const isLight = theme === "light";
  document.body.dataset.theme = isLight ? "light" : "dark";
  themeToggles.forEach(toggle => {
    toggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
    const label = toggle.querySelector(".theme-toggle-label");
    const icon = toggle.querySelector("i");
    if (label) label.textContent = isLight ? "Dark theme" : "Light theme";
    if (icon) icon.className = `bi ${isLight ? "bi-moon" : "bi-sun"}`;
  });
  document.querySelector('meta[name="theme-color"]').content = isLight ? "#f6f7f5" : "#08090c";
}

applyTheme(savedTheme === "light" ? "light" : "dark");
themeToggles.forEach(toggle => {
  toggle.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
    applyTheme(nextTheme);
    try {
      localStorage.setItem("careerlaunch-theme", nextTheme);
    } catch {
      // Keep the selected theme active for this visit if browser storage is unavailable.
    }
  });
});

// Scroll-reveal animations
const revealElements = document.querySelectorAll(".reveal");

function revealVisibleInViewport() {
  const vh = window.innerHeight || document.documentElement.clientHeight;
  revealElements.forEach(element => {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.top < vh * 0.96 && rect.bottom > 0) {
      element.classList.add("visible");
    }
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(element => observer.observe(element));
  window.addEventListener("careerlaunch:unlocked", () => {
    requestAnimationFrame(revealVisibleInViewport);
  });
} else {
  revealElements.forEach(element => element.classList.add("visible"));
}

renderSubjects();
renderQuiz();
