// Mock Database Seed Data for EduShare

export const defaultUsers = [
  {
    username: "alice_educator",
    password: "password123",
    firstname: "Alice",
    lastname: "Smith",
    dob: "1988-04-12",
    mobile: "+15550199",
    email: "alice@edushare.edu",
    occupation: "Educator",
    college: "State Tech College",
    skillsKnown: ["React", "JavaScript", "Web Design", "CSS"],
    skillsToLearn: ["Machine Learning"],
    role: "educator"
  },
  {
    username: "bob_student",
    password: "password123",
    firstname: "Bob",
    lastname: "Jones",
    dob: "2004-09-21",
    mobile: "+15550188",
    email: "bob@student.net",
    occupation: "Student",
    college: "Metro University",
    year: "2",
    branch: "Computer Science",
    skillsKnown: ["Python", "HTML"],
    skillsToLearn: ["React", "JavaScript", "Web Design"],
    role: "learner"
  },
  {
    username: "moderator_dan",
    password: "password123",
    firstname: "Dan",
    lastname: "Clean",
    dob: "1990-01-01",
    mobile: "+15550100",
    email: "dan@moderator.org",
    occupation: "Employee",
    skillsKnown: ["Security", "Moderation"],
    skillsToLearn: ["Ethics"],
    role: "moderator"
  }
];

export const defaultCourses = [
  {
    id: "course-react-basics",
    title: "Mastering React & Modern CSS",
    description: "An intensive course cover components, props, hooks, custom styles, and beautiful animations using vanilla CSS layouts like Grid and Flexbox.",
    publisher: "alice_educator",
    skills: ["React", "JavaScript", "Web Design", "CSS"],
    chapters: [
      {
        id: "react-ch1",
        title: "Chapter 1: The Core Principles of React",
        type: "video",
        link: "https://www.w3schools.com/html/mov_bbb.mp4",
        content: "Watch the introductory video describing functional components, JSX syntax, and why React dominates modern frontend development.",
        completedBy: []
      },
      {
        id: "react-ch2",
        title: "Chapter 2: Dynamic Layouts with CSS Variables",
        type: "notes",
        link: "",
        content: `
# Dynamic Layouts and Themes
CSS Custom Properties (also known as CSS variables) allow you to write clean, maintainable, and highly reusable design rules.

## Core Advantages:
1. **Dynamic Scoping**: You can redefine variables in specific selector classes (e.g., changing \`--bg-primary\` for dark modes).
2. **JavaScript Integration**: You can change CSS variables programmatically using:
   \`document.documentElement.style.setProperty('--bg-accent', '#ff0000')\`

## Styling Cards with Book Aesthetic:
To achieve a parchment/book feel, use warm colors, soft background gradients, and double-line borders (\`border: 3px double\`). Add shadows to simulate book page depth.
        `,
        completedBy: []
      },
      {
        id: "react-ch3",
        title: "Chapter 3: Custom Component Design",
        type: "ppt",
        link: "",
        content: JSON.stringify([
          {
            title: "What are React Components?",
            body: "Components are the building blocks of React. They are reusable, self-contained functions that return JSX describing the user interface structure."
          },
          {
            title: "Props vs. State",
            body: "Props are read-only properties passed from parent to child to configuration. State is internal data managed within the component itself that can trigger re-renders."
          },
          {
            title: "Designing for Aesthetics",
            body: "Components should utilize consistent CSS classes derived from CSS variables. Use transitions (\`transition: transform 0.3s\`) to make your elements feel responsive and premium."
          }
        ]),
        completedBy: []
      }
    ],
    exam: [
      {
        question: "Which hook is utilized to perform side effects in functional React components?",
        options: ["useState", "useContext", "useEffect", "useReducer"],
        correctIndex: 2
      },
      {
        question: "How do you read a CSS Variable in stylesheet syntax?",
        options: ["get(--variable)", "var(--variable)", "val(--variable)", "$variable"],
        correctIndex: 1
      },
      {
        question: "What is the primary characteristic of React Props?",
        options: ["They are mutable", "They are read-only", "They belong solely to class components", "They hold local component state"],
        correctIndex: 1
      }
    ]
  },
  {
    id: "course-python-foundations",
    title: "Python & Algorithms for Beginners",
    description: "Learn fundamental computer science concepts using Python, including lists, dictionaries, time complexities, and basic algorithm structures.",
    publisher: "alice_educator",
    skills: ["Python", "Algorithms", "Backend"],
    chapters: [
      {
        id: "py-ch1",
        title: "Chapter 1: Dynamic Lists & Data Management",
        type: "video",
        link: "https://www.w3schools.com/html/movie.mp4",
        content: "Introduction to list manipulation and indexing in Python.",
        completedBy: []
      },
      {
        id: "py-ch2",
        title: "Chapter 2: Understanding Big-O Notation",
        type: "notes",
        link: "",
        content: `
# Introduction to Algorithmic Complexity

When designing software, we measure performance in terms of **Time Complexity** and **Space Complexity** using **Big-O Notation**.

## Common Complexities:
- **O(1) - Constant Time**: Running time is independent of input size. Example: accessing a list element by index.
- **O(log N) - Logarithmic Time**: Search space is halved each step. Example: Binary Search.
- **O(N) - Linear Time**: Operations grow proportionally with input size. Example: standard linear search.
- **O(N^2) - Quadratic Time**: Nested loops over the collection. Example: Bubble Sort.
        `,
        completedBy: []
      }
    ],
    exam: [
      {
        question: "What is the time complexity of accessing an array item by its direct index?",
        options: ["O(N)", "O(log N)", "O(1)", "O(N log N)"],
        correctIndex: 2
      },
      {
        question: "Which built-in Python data structure represents key-value pairings?",
        options: ["List", "Tuple", "Set", "Dictionary"],
        correctIndex: 3
      }
    ]
  }
];

export const defaultComments = [
  {
    id: "comm-1",
    courseId: "course-react-basics",
    chapterId: "react-ch1",
    username: "bob_student",
    text: "This introduction makes React look extremely straightforward! Looking forward to the coding projects.",
    timestamp: "2026-06-17T10:15:00Z",
    status: "approved"
  },
  {
    id: "comm-2",
    courseId: "course-react-basics",
    chapterId: "react-ch1",
    username: "bob_student",
    text: "Can anyone explain why JSX is preferred over standard HTML strings?",
    timestamp: "2026-06-17T10:18:00Z",
    status: "approved"
  },
  {
    id: "comm-3",
    courseId: "course-react-basics",
    chapterId: "react-ch1",
    username: "bob_student",
    text: "This is stupid trash, educators are garbage.",
    timestamp: "2026-06-17T10:19:00Z",
    status: "pending"
  }
];