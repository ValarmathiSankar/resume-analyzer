/**
 * Role-based skill expectations and resume analysis patterns
 */
const SkillsDB = {
  roles: {
    general: {
      label: "General",
      required: ["communication", "teamwork", "problem solving"],
      preferred: ["leadership", "project management", "microsoft office", "excel"],
      keywords: []
    },
    software: {
      label: "Software Engineer",
      required: ["javascript", "python", "git", "api"],
      preferred: ["react", "node", "sql", "aws", "docker", "typescript", "java", "kubernetes", "ci/cd", "agile"],
      keywords: ["software", "engineer", "developer", "full stack", "backend", "frontend"]
    },
    data: {
      label: "Data Scientist",
      required: ["python", "sql", "machine learning", "statistics"],
      preferred: ["pandas", "tensorflow", "pytorch", "r", "tableau", "power bi", "spark", "nlp", "deep learning"],
      keywords: ["data", "analyst", "scientist", "analytics", "ml", "ai"]
    },
    product: {
      label: "Product Manager",
      required: ["roadmap", "stakeholder", "agile", "user research"],
      preferred: ["jira", "analytics", "a/b testing", "sql", "figma", "kpis", "prd", "scrum"],
      keywords: ["product", "pm", "manager", "roadmap"]
    },
    design: {
      label: "UX Designer",
      required: ["figma", "user research", "wireframe", "prototype"],
      preferred: ["sketch", "adobe", "usability", "design system", "accessibility", "ui", "ux"],
      keywords: ["design", "ux", "ui", "user experience"]
    },
    marketing: {
      label: "Marketing",
      required: ["seo", "content", "analytics", "campaign"],
      preferred: ["google analytics", "social media", "crm", "email marketing", "sem", "copywriting", "hubspot"],
      keywords: ["marketing", "brand", "growth", "digital"]
    },
    business: {
      label: "Business / Consulting",
      required: ["analysis", "strategy", "presentation", "excel"],
      preferred: ["powerpoint", "financial modeling", "stakeholder", "mba", "consulting", "power bi"],
      keywords: ["consultant", "analyst", "business", "strategy"]
    }
  },

  allSkills: [
    "javascript", "python", "java", "typescript", "react", "node", "angular", "vue",
    "sql", "mongodb", "postgresql", "mysql", "aws", "azure", "gcp", "docker", "kubernetes",
    "git", "ci/cd", "agile", "scrum", "api", "rest", "graphql", "machine learning",
    "deep learning", "tensorflow", "pytorch", "pandas", "numpy", "r", "statistics",
    "tableau", "power bi", "excel", "figma", "sketch", "seo", "sem", "crm",
    "leadership", "communication", "teamwork", "project management", "problem solving",
    "stakeholder", "roadmap", "jira", "user research", "wireframe", "prototype",
    "marketing", "campaign", "content", "copywriting", "financial modeling",
    "presentation", "powerpoint", "consulting", "strategy", "nlp", "spark"
  ],

  sectionPatterns: {
    experience: /\b(experience|employment|work history|professional experience|career)\b/i,
    education: /\b(education|degree|university|college|b\.?s\.?|m\.?s\.?|mba|ph\.?d)\b/i,
    skills: /\b(skills|technical skills|competencies|technologies|tools)\b/i,
    summary: /\b(summary|profile|objective|about me)\b/i,
    projects: /\b(projects|portfolio|personal projects)\b/i,
    certifications: /\b(certifications?|certificates?|licenses?)\b/i
  },

  actionVerbs: [
    "achieved", "built", "created", "delivered", "designed", "developed", "drove",
    "engineered", "implemented", "improved", "increased", "launched", "led",
    "managed", "optimized", "reduced", "scaled", "spearheaded", "streamlined",
    "transformed", "automated", "architected", "collaborated", "coordinated"
  ],

  weakPhrases: [
    "responsible for",
    "duties included",
    "helped with",
    "worked on",
    "assisted in",
    "involved in"
  ],

  metricsPattern: /\b(\d+%|\$\d+[\d,]*|\d+[\d,]*\+?|\d+\s*(users|customers|clients|projects|team members|engineers|people|months|years|k|m|b))\b/gi
};
