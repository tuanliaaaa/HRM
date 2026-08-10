function Icon({ children, ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      {children}
    </svg>
  )
}

export const IconGrid = (p) => (
  <Icon {...p}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Icon>
)
export const IconHome = (p) => (
  <Icon {...p}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></Icon>
)
export const IconBriefcase = (p) => (
  <Icon {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></Icon>
)
export const IconDollar = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v10M15 9.5c0-1.4-1.3-2.5-3-2.5s-3 1-3 2.3c0 3 6 1.4 6 4.3 0 1.4-1.3 2.4-3 2.4s-3-1-3-2.4" /></Icon>
)
export const IconWallet = (p) => (
  <Icon {...p}><path d="M3 7h13a3 3 0 0 1 3 3v7H6a3 3 0 0 1-3-3V7z" /><path d="M16 12h5v3a2 2 0 0 1-2 2h-3z" /></Icon>
)
export const IconIdCard = (p) => (
  <Icon {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M6 17c.5-2 2-3 3-3s2.5 1 3 3" /><path d="M14 9h4M14 13h4" /></Icon>
)
export const IconSparkle = (p) => (
  <Icon {...p}><path d="M12 3l1.5 3 3.3.5-2.4 2.3.6 3.3L12 10.5 9 12.1l.6-3.3L7.2 6.5l3.3-.5L12 3z" /><path d="M5 21v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" /></Icon>
)
export const IconAtom = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 3v2.4M12 18.6V21M21 12h-2.4M5.4 12H3M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7M18.4 18.4l-1.7-1.7M7.3 7.3 5.6 5.6" /></Icon>
)
export const IconBookmark = (p) => (
  <Icon {...p}><path d="M6 3h12v18l-6-4-6 4V3z" /></Icon>
)
export const IconChat = (p) => (
  <Icon {...p}><path d="M4 4h16v12H8l-4 4V4z" /></Icon>
)
export const IconBell = (p) => (
  <Icon {...p}><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z" /><path d="M10 20a2 2 0 0 0 4 0" /></Icon>
)
export const IconChevronDown = (p) => (
  <Icon strokeWidth="2.4" {...p}><path d="M6 9l6 6 6-6" /></Icon>
)
export const IconChevronUp = (p) => (
  <Icon strokeWidth="2.4" {...p}><path d="M18 15l-6-6-6 6" /></Icon>
)
export const IconChevronLeft = (p) => (
  <Icon strokeWidth="2.2" {...p}><path d="M15 18l-6-6 6-6" /></Icon>
)
export const IconChevronRight = (p) => (
  <Icon strokeWidth="2.2" {...p}><path d="M9 18l6-6-6-6" /></Icon>
)
export const IconMinus = (p) => (
  <Icon strokeWidth="2.4" {...p}><path d="M5 12h14" /></Icon>
)
export const IconClock = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Icon>
)
export const IconCalendar = (p) => (
  <Icon {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Icon>
)
export const IconCheck = (p) => (
  <Icon {...p}><path d="M20 6L9 17l-5-5" /></Icon>
)
export const IconCheckCircle = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.3 2.3 4.7-5" /></Icon>
)
export const IconAlert = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v4M12 16h.01" /></Icon>
)
export const IconMail = (p) => (
  <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 6l9 7 9-7" /></Icon>
)
export const IconPhone = (p) => (
  <Icon {...p}><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1.5 1.5 0 0 1 1.5-.4c1.2.4 2.5.6 3.8.6a1.5 1.5 0 0 1 1.5 1.5V21a1.5 1.5 0 0 1-1.5 1.5C10.4 22.5 1.5 13.6 1.5 3.5A1.5 1.5 0 0 1 3 2h3.7a1.5 1.5 0 0 1 1.5 1.5c0 1.3.2 2.6.6 3.8.1.5 0 1.1-.4 1.5L6.6 10.8z" /></Icon>
)
export const IconPin = (p) => (
  <Icon {...p}><path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.3" /></Icon>
)
export const IconStar = (p) => (
  <Icon {...p}><path d="M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5L12 16l-4.9 2.7.9-5.5-4-3.9 5.5-.8L12 3.5z" /></Icon>
)
export const IconUser = (p) => (
  <Icon {...p}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1-3.5 3.7-5.5 7-5.5s6 2 7 5.5" /></Icon>
)
export const IconExternalLink = (p) => (
  <Icon {...p}><path d="M14 4h6v6" /><path d="M20 4L10 14" /><path d="M18 14v6H4V6h6" /></Icon>
)
export const IconFilter = (p) => (
  <Icon {...p}><path d="M4 5h16M7 12h10M10 19h4" /></Icon>
)
export const IconEye = (p) => (
  <Icon {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></Icon>
)
export const IconHeart = (p) => (
  <Icon {...p}><path d="M12 20s-7.5-4.6-9.6-9.4C1.2 7.4 3 4.5 6.3 4.5c2 0 3.3 1 4.7 2.8C12.4 5.5 13.7 4.5 15.7 4.5c3.3 0 5.1 2.9 3.9 6.1C17.5 15.4 12 20 12 20z" /></Icon>
)
export const IconBarChart = (p) => (
  <Icon {...p}><path d="M4 19V10M11 19V5M18 19v-7" /></Icon>
)
export const IconUpload = (p) => (
  <Icon {...p}><path d="M12 16V4M8 8l4-4 4 4" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></Icon>
)
export const IconPencil = (p) => (
  <Icon {...p}><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z" /></Icon>
)
export const IconSearch = (p) => (
  <Icon {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></Icon>
)
export const IconPlus = (p) => (
  <Icon strokeWidth="2.4" {...p}><path d="M12 5v14M5 12h14" /></Icon>
)
export const IconGlobe = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9s1.3-6.5 3.8-9z" /></Icon>
)
export const IconLayers = (p) => (
  <Icon {...p}><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></Icon>
)
export const IconFolder = (p) => (
  <Icon {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></Icon>
)
export const IconShuffle = (p) => (
  <Icon {...p}><path d="M4 6h4l9 12h3M4 18h4l3-4M17 6h3M15 9l5-3-5-3M15 21l5-3-5-3" /></Icon>
)
export const IconBook = (p) => (
  <Icon {...p}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v14H6.5A2.5 2.5 0 0 0 4 19.5v-14z" /><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /></Icon>
)
export const IconSignature = (p) => (
  <Icon {...p}><path d="M3 17s2-1 3-3 1-4 3-4 1 5 3 5 2-6 4-6 2 5 5 5" /></Icon>
)
export const IconDocument = (p) => (
  <Icon {...p}><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></Icon>
)
export const IconArchive = (p) => (
  <Icon {...p}><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9" /><path d="M10 13h4" /></Icon>
)
export const IconClipboard = (p) => (
  <Icon {...p}><rect x="6" y="4" width="12" height="17" rx="2" /><path d="M9 4V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1" /><path d="M9 11h6M9 15h6" /></Icon>
)
export const IconUserPlus = (p) => (
  <Icon {...p}><circle cx="10" cy="8" r="3.5" /><path d="M3 20c1-3.3 3.6-5.2 7-5.2s6 1.9 7 5.2" /><path d="M18 8v4M16 10h4" /></Icon>
)
export const IconUsers = (p) => (
  <Icon {...p}><circle cx="9" cy="8" r="3" /><path d="M2.5 19c.8-2.8 3-4.5 6.5-4.5s5.7 1.7 6.5 4.5" /><circle cx="17" cy="9" r="2.3" /><path d="M15.5 14.3c2.4.4 4 1.8 4.6 4" /></Icon>
)
export const IconUmbrella = (p) => (
  <Icon {...p}><path d="M2 11a10 10 0 0 1 20 0z" /><path d="M12 11v8a2 2 0 0 1-4 0" /><path d="M12 3v2" /></Icon>
)
export const IconGraduation = (p) => (
  <Icon {...p}><path d="M2 8l10-4 10 4-10 4-10-4z" /><path d="M6 10.5v4.5c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" /></Icon>
)
export const IconTarget = (p) => (
  <Icon {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.6" fill="currentColor" /></Icon>
)
