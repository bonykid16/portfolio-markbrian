import type { SocialPlatform, TrackId } from "./types";

/** All the words on the page. Edit them here without touching components. */
export const SITE = {
  name: "Mark Bonilla",

  nav: [
    { label: "Work", href: "#selected-work" },
    { label: "Services", href: "#services" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    headline: "Websites, edits and animated reels for small businesses.",
    sub: "I handle the whole project, from the first draft to the final export. Click any clip below to see the work.",
    cta: "Message me",
    timelineNote: "Each track is one service. Each clip is one project.",
  },

  work: {
    heading: "Selected work",
    intro: "Websites and videos I made for small businesses.",
    websitesHeading: "Websites",
    videosHeading: "Video edits",
  },

  services: {
    heading: "What I make",
    items: [
      {
        track: "animation",
        title: "Animated reels",
        body: "A 15–30 second cartoon with your product or mascot, ready to post on TikTok and Reels.",
      },
      {
        track: "video",
        title: "Video editing",
        body: "Your raw footage cut into a promo, vlog or event video, with captions, music and color.",
      },
      {
        track: "social",
        title: "Social media design",
        body: "Posts, pubmats and ads that match your brand, sized for Facebook, Instagram and TikTok.",
      },
      {
        track: "web",
        title: "Websites",
        body: "A fast site that works on phones and shows customers your hours, menu, prices and location.",
      },
    ] satisfies { track: TrackId; title: string; body: string }[],
  },

  process: {
    heading: "How a project goes",
    steps: [
      { title: "Talk about the project", body: "You tell me what you need, your deadline and your budget." },
      { title: "First draft", body: "I send a first version within the time we agreed on." },
      { title: "Revisions", body: "You point out what to change, and I fix it." },
      { title: "Final files", body: "You get the finished files, ready to post or publish." },
    ],
  },

  about: {
    heading: "Who you'll work with",
    paragraphs: [
      "I'm Mark Bonilla, a web designer and video editor in the Philippines. I also make AI-assisted ads and animated short stories. It started as a hobby; now I use those skills to help small businesses reach more customers.",
      "Before I build anything, I plan the project with you and get your approval.",
    ],
    facts: [
      { label: "Based in", value: "Philippines" },
      { label: "Available for", value: "Freelance, part-time or full-time" },
      { label: "Languages", value: "English, Filipino" },
      { label: "Replies", value: "Within a day" },
    ],
    toolsHeading: "Tools I use",
    // logo: a file in public/tools/ (official app icons).
    tools: [
      { name: "Blender", logo: "/tools/blender.svg" },
      { name: "Premiere Pro", logo: "/tools/premiere-pro.svg" },
      { name: "After Effects", logo: "/tools/after-effects.svg" },
      { name: "CapCut", logo: "/tools/capcut.svg" },
      { name: "Photoshop", logo: "/tools/photoshop.svg" },
      { name: "Canva", logo: "/tools/canva.png" },
      { name: "Next.js", logo: "/tools/nextjs.svg" },
      { name: "React", logo: "/tools/react.svg" },
      { name: "WordPress", logo: "/tools/wordpress.svg" },
      { name: "Visual Studio", logo: "/tools/visual-studio.svg" },
      { name: "Microsoft Office", logo: "/tools/microsoft-365.svg" },
      { name: "Slack", logo: "/tools/slack.svg" },
      { name: "Claude", logo: "/tools/claude.svg" },
      { name: "OpenAI", logo: "/tools/openai.svg" },
    ] as { name: string; logo?: string }[],
  },

  contact: {
    heading: ["Got a project?", "Let's make it."],
    sub: "Tell me what you need, who it's for and when you need it. I'll reply with ideas and a price.",
    formHeading: "Send a message",
    formSub: "Name, email and a few lines are enough. It goes straight to my inbox.",
    // Your public email, shown with a copy button. Leave empty to hide it.
    email: "",
    // Your profiles, shown as round icons. platform: facebook, instagram, tiktok, youtube or linkedin.
    socials: [] as { platform: SocialPlatform; href: string }[],
    labels: {
      name: "Name",
      email: "Email",
      service: "Which service",
      message: "Message",
    },
    serviceOptions: [
      { value: "animation", label: "Animated reel" },
      { value: "video", label: "Video editing" },
      { value: "social", label: "Social media design" },
      { value: "web", label: "Website" },
      { value: "unsure", label: "Not sure yet" },
    ],
    submit: "Send message",
    sending: "Sending…",
    success: "Message sent. I'll reply within 1–2 days.",
    error: "Your message didn't send. Check your connection and try again.",
    // Shown under the error so a visitor can still reach you. Leave href empty to hide it.
    fallback: { label: "", href: "" },
  },

  footer: { backToTop: "Back to top" },
} as const;
