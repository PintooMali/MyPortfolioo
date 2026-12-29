export const jobs = [
  {
    company: "Deloitte",
    role: "Software Developer (Full Stack & GenAI)",
    period: "Feb 2024 – Present",
    mode: "Hybrid",
    work: [
      {
        title: "Production RAG chatbot",
        text: "Designed and implemented REST API Gateway services and FastAPI backends with real-time streaming responses and low-latency query handling.",
      },
      {
        title: "AI agents that test AI",
        text: "Built testing, simulation and workflow agents with Anthropic Claude and Agno for automated multi-turn conversations, tool execution and edge-case validation.",
      },
      {
        title: "Planner collaboration platform",
        text: "Led frontend development using React, TypeScript, Context API and FastAPI integrations.",
      },
      {
        title: "GenAI security automation",
        text: "Developed the interfaces for Security Control Document automation, with Terraform-based enforcement, and for Operational Technology risk assessment.",
      },
      {
        title: "Risk analytics dashboards",
        text: "Engineered interactive React and TypeScript dashboards, in the style of AWS QuickSight, for real-time security gap and risk insights.",
      },
      {
        title: "ERP automation architecture",
        text: "Refactored it around reusable repository and registry models, simplifying onboarding across SAP, Oracle, Dynamics 365 and Workday.",
      },
      {
        title: "CI/CD and AWS operations",
        text: "Built pipelines and automated cloud operations, including Lambda-based ECR image cleanup and cost-allocation tagging for ECS and EC2.",
      },
      {
        title: "Point of contact in 10 months",
        text: "Became the point of contact for SAP Global Systems (SAP ERP, GRC and BTP access governance), working directly with global clients and mentoring junior engineers.",
      },
    ],
  },
  {
    company: "rePUSHTI",
    role: "Frontend Developer Intern",
    period: "Jun 2022 – Sep 2022",
    mode: "On-site",
    work: [
      {
        title: "Responsive UI components",
        text: "Developed and maintained frontend components in an agile team, resolving UI defects and delivering sprint tasks on schedule.",
      },
    ],
  },
] as const;

export const education = {
  degree: "B.Sc. in Information Technology",
  school: "K.C. College, Mumbai",
  period: "2020 – 2023",
  score: "9.93",
  outOf: "10",
} as const;

export const certifications = [
  { name: "Claude Developer Associate", year: 2026 },
  { name: "AWS Certified Developer – Associate", year: 2026 },
  { name: "AWS Certified Cloud Practitioner", year: 2025 },
  { name: "Meta Advanced React", year: 2024 },
] as const;

export const award = {
  name: "Deloitte Spot Award",
  text: "For high-impact engineering contributions to the enterprise GenAI Security Control Document module.",
} as const;
