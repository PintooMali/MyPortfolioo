export const profile = {
  name: "Pintu Mali",
  jobTitle: "Full Stack & AI Software Engineer",
  location: "Mumbai, India",
  greeting: "Hello, Universe",
  roles: [
    "Full Stack & AI Software Engineer.",
    "React & TypeScript Engineer.",
    "GenAI & AI Agents Builder.",
    "Open Source Enthusiast.",
  ],
  about: [
    "Full Stack Software Engineer with 2.5+ years of experience building scalable web applications, Python and FastAPI microservices, AWS cloud infrastructure, and production GenAI and agentic AI platforms. I ship React and TypeScript interfaces, streaming RAG APIs, and autonomous AI agents built with Anthropic Claude and Agno.",
    "I enjoy designing clean, reusable systems, creating intuitive user experiences, and solving complex business problems with practical engineering solutions. Outside of work, you'll usually find me exploring new technologies, gaming, playing cricket, or experimenting with creative side projects.",
  ],
  stats: [
    { value: "2.5+", label: "Years of experience" },
    { value: "4", label: "Certifications" },
    { value: "4", label: "Projects" },
  ],
  resumeUrl: "/pintu-mali-resume.pdf",
  email: "pintoomali1@gmail.com",
  contactIntro:
    "Have a project in mind, a role to fill, or just want to say hi? My inbox is always open. I'll get back to you within 24 hours.",
} as const;

export const socials = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/pintoo-mali-476b9624a/",
    display: "linkedin.com/in/pintoo-mali",
  },
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/PintooMali",
    display: "github.com/PintooMali",
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/pintooo1308/?hl=en",
    display: "instagram.com/pintooo1308",
  },
] as const;

export type SocialId = (typeof socials)[number]["id"];
