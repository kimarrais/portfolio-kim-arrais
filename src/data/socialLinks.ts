export interface SocialLinkItem {
  id: string;
  label: string;
  href: string;
  iconSrc: string;
  maskSrc?: string;
  inset?: string;
  maskPosition?: string;
  verified: boolean;
}

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/kimarrais/",
    iconSrc: "/assets/icons/linkedin.svg",
    verified: true,
  },
  {
    id: "instagram",
    label: "Instagram",
    href: "https://www.instagram.com/kimarrais/",
    iconSrc: "/assets/icons/instagram.svg",
    verified: true,
  },
  {
    id: "x",
    label: "X",
    href: "https://x.com/kimarrais",
    iconSrc: "/assets/icons/x.svg",
    verified: true,
  },
  {
    id: "threads",
    label: "Threads",
    href: "https://www.threads.com/@kimarrais",
    iconSrc: "/assets/icons/threads.svg",
    verified: true,
  },
  {
    id: "tiktok",
    label: "TikTok",
    href: "https://www.tiktok.com/@kimarrais",
    iconSrc: "/assets/icons/tiktok.svg",
    verified: true,
  },
  {
    id: "github",
    label: "GitHub",
    href: "https://github.com/kimarrais",
    iconSrc: "/assets/icons/github.svg",
    maskSrc: "/assets/icons/icon-mask.svg",
    inset: "0 0 2.47% 0",
    verified: true,
  },
  {
    id: "behance",
    label: "Behance",
    href: "https://www.behance.net/kimarrais",
    iconSrc: "/assets/icons/behance.svg",
    maskSrc: "/assets/icons/icon-mask.svg",
    inset: "20.84% 0 16.66% 0",
    maskPosition: "0px -4.063px",
    verified: true,
  },
  {
    id: "dribbble",
    label: "Dribbble",
    href: "https://dribbble.com/kimarrais",
    iconSrc: "/assets/icons/dribbble.svg",
    maskSrc: "/assets/icons/icon-mask.svg",
    inset: "0",
    verified: true,
  },
  {
    id: "pinterest",
    label: "Pinterest",
    href: "https://www.pinterest.com/kimarrais/",
    iconSrc: "/assets/icons/pinterest.svg",
    maskSrc: "/assets/icons/icon-mask.svg",
    inset: "0",
    verified: true,
  },
];
