/** Words for the AI masterclass interest page. Date stays TBA until enough people register. */

export const masterclass = {
  seo: {
    title: "AI Masterclass",
    description:
      "Register your interest for an online masterclass on using AI effectively across industries and domains. Date announced once the cohort is ready.",
    path: "/ai-masterclass",
  },
  hero: {
    kicker: "Online masterclass",
    title: "Use AI effectively — across industries and domains",
    lede: "A practical session on how to apply AI in real work: marketing, operations, product, education, and more. Register your interest now. We’ll announce the date when enough people are ready.",
  },
  facts: [
    { label: "Format", value: "Online" },
    { label: "Date", value: "To be announced" },
    { label: "Cost", value: "Interest list first — details when we set the date" },
  ],
  blocks: [
    {
      title: "What we’ll cover",
      body: "Clear ways to use AI in day-to-day work — not hype. You’ll leave with concepts you can try in your own industry, and a sharper sense of where AI helps versus where people still lead.",
    },
    {
      title: "Who it’s for",
      body: "Founders, operators, marketers, educators, and teams who want practical AI habits — whether you’re just starting or already experimenting.",
    },
    {
      title: "Why register now",
      body: "We’re gauging interest before locking a date. Join the list and you’ll hear first when registration opens.",
    },
  ],
  topics: [
    "How to brief AI so answers actually help",
    "Marketing, sales, and customer conversations",
    "Operations, admin, and reporting",
    "Product, research, and content work",
    "Education, learning, and knowledge teams",
    "What to keep human — judgment, trust, and taste",
  ],
  form: {
    title: "Register your interest",
    success: "You’re on the list. We’ll email you when the date is set.",
    followUp: "No spam — only updates about this masterclass.",
    submit: "Join the interest list",
  },
  industries: [
    { value: "", label: "Select your industry" },
    { value: "marketing", label: "Marketing & communications" },
    { value: "tech", label: "Technology & product" },
    { value: "education", label: "Education & training" },
    { value: "finance", label: "Finance & professional services" },
    { value: "health", label: "Health & wellness" },
    { value: "retail", label: "Retail & e-commerce" },
    { value: "media", label: "Media & creative" },
    { value: "nonprofit", label: "Nonprofit & social impact" },
    { value: "other", label: "Other" },
  ],
  experienceLevels: [
    { value: "", label: "How familiar are you with AI?" },
    { value: "beginner", label: "Just getting started" },
    { value: "some", label: "I’ve tried a few tools" },
    { value: "regular", label: "I use AI regularly" },
    { value: "advanced", label: "I build or lead AI work" },
  ],
  footer: "Looking for studio help with AI in your business?",
  footerLink: "Start a project",
} as const;
