/** Words for the AI masterclass interest page — signup only, no schedule or pricing yet. */

export const masterclass = {
  seo: {
    title: "AI Masterclass",
    description:
      "Register your interest for practical sessions on applying AI in day-to-day work across industries and domains. We’ll share details when they’re ready.",
    path: "/ai-masterclass",
  },
  hero: {
    kicker: "AI Masterclass",
    title: "Effective use of AI",
    lede: "Practical sessions on applying AI in your day-to-day activities: marketing, operations, product, education, finance, health, retail, and more.",
  },
  form: {
    title: "Register your interest",
    intro: "Leave your details. We’ll only use them to update you about this masterclass.",
    success: "Thanks — you’re on the interest list. We’ll be in touch when the session is ready.",
    followUp: "No spam — only updates about this masterclass.",
    submit: "Register your interest",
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
