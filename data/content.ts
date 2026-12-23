export const portfolioProfile = {
  name: "Aniket Karmakar",
  pronouns: "He/Him",
  role: "Junior Executive Engineer, R&D",
  headline: "Junior Executive Engineer, R&D",
  location: "Kolkata, West Bengal, India",
  currentStatus: "Junior Executive Engineer, R&D @ Security Engineers Pvt. Ltd. (SEPLE)",
  availability: "Open to full-stack roles in agentic AI and GenAI.",
  summary:
    "Software Engineer with experience in full-stack development, AI/ML systems, IoT, and cloud infrastructure. Proficient in Java, TypeScript, and Python, with a record of shipping real products across startup and enterprise settings. Targeting Generative AI and software development roles.",
  about:
    "I build web applications, AI tools and connected devices at Security Engineers Pvt. Ltd. (SEPLE).",
  focusAreas: [
    "Full-stack development and API architecture",
    "AI/ML integrations and Generative AI",
    "IoT automation and embedded systems",
    "Cloud infrastructure and deployment",
    "Front-end UI/UX development with React.js",
  ],
  services: [
    "Web Design",
    "Software Testing",
    "Web Development",
    "Application Development",
    "Cloud Application Development",
  ],
  links: {
    github: "github.com/Itinerant18",
    linkedin: "linkedin.com/in/itinerant018",
    email: "aniketkarmakar018@gmail.com",
    phone: "+91 76026 76448",
    website: "aniket.site",
  },
} as const;

export const skillMatrix = {
  languages: [
    "Go",
    "Java",
    "TypeScript",
    "Python",
    "JavaScript",
    "Dart",
    "SQL",
  ],
  frontend: [
    "React",
    "JSP",
    "Flutter",
    "Capacitor",
    "HTML/CSS",
  ],
  backend: [
    "Node.js",
    "REST APIs",
    "Firebase",
    "WebSockets",
  ],
  aiAndData: [
    "Model Context Protocol",
    "Retrieval-augmented generation",
    "Computer Vision",
    "Gesture Recognition",
    "Time-Series ML",
    "Vector Embeddings",
    "RAG",
    "LangChain",
  ],
  tooling: [
    "AWS (S3, Lambda)",
    "ESP32",
    "MQTT",
    "Git/GitHub",
    "Zoho Creator",
    "MLKit",
    "Agile/Scrum",
    "Docker",
    "GitHub Actions",
  ],
} as const;

export const experienceTimeline = [
  {
    company: "Security Engineers Pvt. Ltd. (SEPLE)",
    role: "Junior Executive Engineer, R&D",
    period: "Dec 2024 – Present",
    location: "Kolkata, India",
    type: "Full-time",
    summary:
      "Building FAS-Control app, internal R&D tools, company website, Swatch360 mobile app, and IoT automation workflows.",
    wins: [
      "Built FAS-Control: React + TypeScript Capacitor app using MLKit for QR-based ESP32 server management.",
      "Developed Dexter Tech Support AI — a cloud-native RAG system for industrial control panels.",
      "Built Swatch360 Flutter mobile app on ThingsBoard PE platform.",
      "Developed internal R&D tools in Python and JavaScript; built the company website using Zoho and custom CSS.",
      "Engineered IoT automation workflows integrating embedded hardware with cloud services.",
    ],
  },
  {
    company: "QSpiders & JSpiders", role: "Full-Stack Development Intern",
    period: "Mar 2024 – Jul 2024", location: "India", type: "Internship",
    wins: ["I built a real-time chat application in Java and JSP and tested procedurally generated game environments."],
  },
  {
    company: "EduSkills", role: "AI & Machine Learning Intern",
    period: "Jun 2023 – Aug 2023", location: "India", type: "Internship",
    wins: ["I used Python and OpenCV to translate hand gestures into mouse movements and developed a facial recognition algorithm."],
  },
  {
    company: "Amazon Web Services", role: "Cloud Computing Intern",
    period: "Jan 2023 – Jun 2023", location: "India", type: "Internship",
    wins: ["I deployed cloud data pipelines using Amazon S3 and AWS Lambda."],
  },
] as const;

export const educationTimeline = [
  {
    institution: "NSHM Knowledge Campus, Kolkata",
    degree: "Bachelor of Technology - BTech, Electronics and Communication Engineering",
    period: "Aug 2021 – Aug 2024",
    grade: "8.2/10",
    location: "Kolkata, India",
  },
  {
    institution: "Jemo NN High School",
    degree: "Higher Secondary",
    period: "Feb 2018 - Jun 2020",
    location: "India",
  },
] as const;

export const certifications = [
  {
    name: "Cloud Computing",
    issuer: "Amazon Web Services",
    date: "Jun 2023",
  },
  {
    name: "AI & Machine Learning",
    issuer: "EduSkills",
    date: "Aug 2023",
  },
] as const;

export const contactDetails = {
  email: "aniketkarmakar018@gmail.com",
  github: "github.com/Itinerant18",
  linkedin: "linkedin.com/in/itinerant018",
  phone: "+91 76026 76448",
  status: "Usually replies within 24 hours.",
} as const;

export const starterMessages = [
  {
    id: "welcome-assistant",
    role: "assistant" as const,
    content:
      "Ask about projects, skills, or professional experience. I'm Aniket's portfolio copilot.",
  },
] as const;
