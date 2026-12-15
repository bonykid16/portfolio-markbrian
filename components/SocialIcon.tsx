import type { SocialPlatform } from "@/content/types";

export const SOCIAL_LABEL: Record<SocialPlatform, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  linkedin: "LinkedIn",
};

/** Small line icons for the contact links, drawn at 16px in the current text color. */
export function SocialIcon({ platform }: { platform: SocialPlatform }) {
  const common = {
    viewBox: "0 0 16 16",
    className: "size-4",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (platform) {
    case "facebook":
      return (
        <svg {...common}>
          <path d="M10 2.5H8.8A2.3 2.3 0 0 0 6.5 4.8V14M4.5 7.5h5" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="12" height="12" rx="3.5" />
          <circle cx="8" cy="8" r="2.7" />
          <circle cx="11.6" cy="4.4" r="0.4" fill="currentColor" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common}>
          <path d="M8.5 2v8.3a2.3 2.3 0 1 1-2.3-2.3M8.5 2a3.5 3.5 0 0 0 3.5 3.5" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <rect x="1.5" y="3.5" width="13" height="9" rx="2.5" />
          <path d="M6.7 6v4l3.3-2z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <path d="M3.5 6.5V13M3.5 3.5v.01M7 13V6.5M7 9.5a2.5 2.5 0 0 1 5 0V13" />
        </svg>
      );
  }
}
