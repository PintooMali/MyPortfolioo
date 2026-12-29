/** A note such as "familiar" is shown beside the skill. */
type Skill = string | { name: string; note: string };

const familiar = (name: string): Skill => ({ name, note: "familiar" });

export const skillGroups: { title: string; skills: Skill[] }[] = [
  {
    title: "AI & Agents",
    skills: ["Anthropic Claude API", "Claude Code", "AI Agents", "Agentic Workflows", "RAG", "Tool Calling", "Prompt Engineering", "LLM Evaluation", "Agno", "Streaming (SSE)", "Machine Learning"],
  },
  {
    title: "Backend & Data",
    skills: ["Python", "FastAPI", "AsyncIO", "Pydantic", "REST APIs", "Node.js", "Express", "PostgreSQL", "MySQL", "SQLite", "Prisma", "JWT Auth", "Stripe", familiar("Django"), familiar("MongoDB"), familiar("Firebase"), { name: "Rust / Axum", note: "basics" }],
  },
  {
    title: "Frontend & Mobile",
    skills: ["TypeScript", "JavaScript", "React", "Redux", "Vite", "Tailwind CSS", "ShadCN UI", "Sass", "HTML5", "CSS3", "Android", familiar("Ionic Angular")],
  },
  {
    title: "Cloud & DevOps",
    skills: ["AWS ECS & EC2", "AWS Lambda", "API Gateway", "Amazon S3", "AWS Cost Optimization", "Docker", "Terraform", "CI/CD", "Git & GitHub", "Jest", "Unit Testing"],
  },
];

export const skillName = (skill: Skill) => (typeof skill === "string" ? skill : skill.name);
export const skillNote = (skill: Skill) => (typeof skill === "string" ? undefined : skill.note);
