import type { AskQuestion, ProcessStep, SocialPlatform, TrackId } from "./types";

/** All the words on the page. Edit them here without touching components. */
export const SITE = {
  name: "Mark Bonilla",

  nav: [
    { label: "Work", href: "#selected-work" },
    { label: "What I make", href: "#services" },
    { label: "Process", href: "#process" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],

  hero: {
    headline: {
      words: ["Websites", "Videos", "Reels", "Posts", "Ads"],
      rest: "for small businesses.",
      full: "Websites, videos, reels, posts and ads for small businesses.",
    },
    // Footage that plays inside the letters of a word above. A word with no entry stays solid black.
    clips: {
      Websites: { src: "/work/hero/websites.mp4", poster: "/work/hero/websites.jpg" },
      Videos: { src: "/work/hero/videos.mp4", poster: "/work/hero/videos.jpg" },
      Reels: { src: "/work/hero/reels.mp4", poster: "/work/hero/reels.jpg" },
      Posts: { src: "/work/hero/posts.mp4", poster: "/work/hero/posts.jpg" },
      Ads: { src: "/work/hero/ads.mp4", poster: "/work/hero/ads.jpg" },
    } as Partial<Record<string, { src: string; poster: string }>>,
    sub: "I'm Mark Bonilla. I make websites, video edits, social media designs and animated reels, from the first draft to the final files.",
    primaryCta: "See my work",
    secondaryCta: "Send a message",
    status: "Available for work",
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
        // The screen plays this clip instead of a sketch: a small silent copy of the Fresca Cola ad.
        screen: { video: "/work/animation/fresca-cola-screen.mp4", poster: "/work/animation/fresca-cola-ad.jpg" },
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
    ] satisfies { track: TrackId; title: string; body: string; screen?: { video: string; poster: string } }[],
  },

  process: {
    heading: "How a project goes",
    // Everything from day to answerFiles is a sample chat for each step. Rewrite it in your own words.
    steps: [
      {
        title: "Talk about the project",
        body: "You tell me what you need, your deadline and your budget.",
        day: "Day 1",
        ask: "Hi Mark, I need a 30 second promo for our bakery. Deadline is the end of the month.",
        askTime: "9:12 AM",
        askFiles: ["bakery-logo.png", "footage.zip"],
        answer: "Got it. I have your footage and logo. Tell me your budget and I'll confirm the plan today.",
        answerTime: "9:14 AM",
      },
      {
        title: "First draft",
        body: "I send a first version within the time we agreed on.",
        day: "Day 4",
        ask: "Any update on the promo?",
        askTime: "2:05 PM",
        answer: "First draft is ready. Tell me what you think.",
        answerTime: "2:07 PM",
        answerVideo: { name: "promo-draft-1.mp4", length: "0:30" },
      },
      {
        title: "Revisions",
        body: "You point out what to change, and I fix it.",
        day: "Day 6",
        ask: "Love it! Can the music be calmer and the logo bigger at the end?",
        askTime: "10:31 AM",
        askLiked: true,
        answer: "Done. Calmer track, bigger logo. The new version is up.",
        answerTime: "11:02 AM",
        answerVideo: { name: "promo-draft-2.mp4", length: "0:30" },
      },
      {
        title: "Final files",
        body: "You get the finished files, ready to post or publish.",
        day: "Day 7",
        ask: "Perfect, we'll take it.",
        askTime: "3:40 PM",
        answer: "Sending the final files now: 9:16 for Reels and 16:9 for Facebook.",
        answerTime: "3:42 PM",
        answerFiles: ["promo-9x16.mp4", "promo-16x9.mp4"],
      },
    ] as ProcessStep[],
  },

  about: {
    heading: "Who you'll work with",
    paragraphs: [
      "I'm Mark Bonilla, a web designer and video editor in the Philippines. I also make AI-assisted ads and animated short stories. It started as a hobby; now I use those skills to help small businesses reach more customers.",
      "Before I build anything, I plan the project with you and get your approval.",
    ],
    // Visitors tap a question and the answer appears in a small chat, with a card of quick facts.
    ask: {
      greeting: "Hi, I'm Mark. Tap a question or type your own and I'll answer.",
      status: "Available for work",
      // What the chat says when typed words match nothing in the list below.
      fallback: "I don't have an answer for that yet, but I reply to every message.",
      // Sample answers. Rewrite them in your own words, especially pricing, timing and payment.
      // The first four are the suggested buttons; typed questions are matched on keywords.
      questions: [
        {
          question: "Where are you based?",
          answer: "I'm based in the Philippines.",
          card: { label: "Based in", items: ["Philippines", "UTC+8"] },
          keywords: ["where", "based", "location", "country", "philippines", "timezone", "time zone"],
        },
        {
          question: "Are you available?",
          answer: "Yes, for freelance, part-time or full-time work.",
          card: { label: "Open to", items: ["Freelance", "Part-time", "Full-time"] },
          keywords: ["available", "availab", "hire", "freelance", "part-time", "full-time", "slot"],
        },
        {
          question: "What languages do you speak?",
          answer: "English and Filipino.",
          card: { label: "Speaks", items: ["English", "Filipino"] },
          keywords: ["language", "speak", "english", "filipino", "tagalog", "communicat"],
        },
        {
          question: "How fast do you reply?",
          answer: "Within a day.",
          card: { label: "Replies", items: ["Within a day"] },
          keywords: ["reply", "respond", "response", "answer", "get back", "contact"],
        },
        {
          question: "What do you offer?",
          answer: "Websites, video editing, social media designs and animated reels.",
          card: { label: "I make", items: ["Websites", "Video editing", "Social media designs", "Animated reels"] },
          keywords: ["offer", "service", "what do you do", "what can you", "what do you make", "do you make", "do you do", "do you offer"],
        },
        {
          question: "How much does it cost?",
          answer: "It depends on the project. Send me the details and I'll reply with a price.",
          card: { label: "Pricing", items: ["Per project", "Quote after a short chat"] },
          keywords: ["cost", "price", "pric", "how much", "rate", "budget", "charge", "fee", "quote", "afford", "cheap"],
        },
        {
          question: "How long does a project take?",
          answer: "A short edit can take a few days and a website takes longer. We agree on the date before I start.",
          card: { label: "Usually", items: ["Edits: a few days", "Websites: a few weeks"] },
          keywords: ["how long", "how fast", "turnaround", "deadline", "deliver", "finish", "days", "weeks", "rush", "urgent", "timeline", "when"],
        },
        {
          question: "How many revisions do I get?",
          answer: "I fix what you point out until you're happy, within what we agreed on at the start.",
          card: { label: "Revisions", items: ["Agreed before I start"] },
          keywords: ["revision", "revise", "change", "edit again", "fix", "unlimited", "redo", "adjust"],
        },
        {
          question: "How do I pay?",
          answer: "We agree on payment before I start, and I share the details once you approve the plan.",
          card: { label: "Payment", items: ["Agreed upfront", "Details after approval"] },
          keywords: ["pay", "payment", "gcash", "paypal", "invoice", "deposit", "downpayment", "down payment", "bank"],
        },
        {
          question: "What do you need from me?",
          answer: "Tell me what you want, your deadline and your budget. If you have a logo, footage or photos, send those too.",
          card: { label: "Send me", items: ["Your goal", "Deadline", "Budget", "Logo or footage"] },
          keywords: ["need from", "start", "begin", "send", "prepare", "bring", "provide", "require", "how do i", "get started"],
        },
      ] as AskQuestion[],
    },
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
    formHeading: "Send a message",
    formSub: "Name, email and a few lines are enough. It goes straight to my inbox.",
    sub: "Tell me what you need, who it's for and when you need it. I'll reply with ideas and a price.",
    // Your public email, shown with a copy button. Leave empty to hide it.
    email: "iammarkbonilla@gmail.com",
    // Your profiles, shown as round icons. platform: facebook, instagram, tiktok, youtube or linkedin.
    socials: [] as { platform: SocialPlatform; href: string }[],
    labels: {
      name: "Name",
      email: "Email",
      message: "Message",
    },
    submit: "Send message",
    sending: "Sending…",
    success: "Message sent. I'll reply within 1–2 days.",
    error: "Your message didn't send. Check your connection and try again.",
    // Shown under the error so a visitor can still reach you. Leave href empty to hide it.
    fallback: { label: "", href: "" },
  },
} as const;
