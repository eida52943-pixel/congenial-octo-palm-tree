// Initial contacts dataset (8+ contacts as required)
const DEFAULT_CONTACTS = [
  {
    id: "c1",
    name: "Nora Ellis",
    initials: "NE",
    color: "#2b6cb0",
    status: "online",
    lastSeen: "Online now",
    unread: 0,
    pinned: true,
    muted: false,
    lastMessage: "I saw it — the spacing feels much calmer now.",
    lastTime: "09:42 AM",
    updatedAt: 1732786920000
  },
  {
    id: "c2",
    name: "James Wilson",
    initials: "JW",
    color: "#4a5568",
    status: "online",
    lastSeen: "Online now",
    unread: 2,
    pinned: false,
    muted: false,
    lastMessage: "Can you send the final deck?",
    lastTime: "09:15 AM",
    updatedAt: 1732785300000
  },
  {
    id: "c3",
    name: "Sofia Reyes",
    initials: "SR",
    color: "#b83280",
    status: "offline",
    lastSeen: "Last seen yesterday",
    unread: 0,
    pinned: false,
    muted: false,
    lastMessage: "That coffee spot was perfect.",
    lastTime: "Yesterday",
    updatedAt: 1732720000000
  },
  {
    id: "c4",
    name: "Marcus Green",
    initials: "MG",
    color: "#2f855a",
    status: "online",
    lastSeen: "Online now",
    unread: 1,
    pinned: false,
    muted: false,
    lastMessage: "Let's keep it simple and warm.",
    lastTime: "Yesterday",
    updatedAt: 1732710000000
  },
  {
    id: "c5",
    name: "Lena Park",
    initials: "LP",
    color: "#805ad5",
    status: "offline",
    lastSeen: "Last seen Monday",
    unread: 0,
    pinned: false,
    muted: false,
    lastMessage: "Voice note · 0:34",
    lastTime: "Mon",
    updatedAt: 1732620000000
  },
  {
    id: "c6",
    name: "Ravi Shah",
    initials: "RS",
    color: "#c05621",
    status: "online",
    lastSeen: "Online now",
    unread: 0,
    pinned: false,
    muted: false,
    lastMessage: "The launch checklist is ready.",
    lastTime: "Sun",
    updatedAt: 1732530000000
  },
  {
    id: "c7",
    name: "Elena Rossi",
    initials: "ER",
    color: "#3182ce",
    status: "offline",
    lastSeen: "Last seen Friday",
    unread: 0,
    pinned: false,
    muted: false,
    lastMessage: "Thank you for the thoughtful note.",
    lastTime: "Fri",
    updatedAt: 1732440000000
  },
  {
    id: "c8",
    name: "Omar Haddad",
    initials: "OH",
    color: "#0f766e",
    status: "online",
    lastSeen: "Online now",
    unread: 3,
    pinned: false,
    muted: false,
    lastMessage: "Let's review the JS modules tonight!",
    lastTime: "Thu",
    updatedAt: 1732350000000
  }
];

// Extra contacts available when clicking "New Chat"
const EXTRA_DIRECTORY_CONTACTS = [
  {
    id: "c9",
    name: "Layla Mansour",
    initials: "LM",
    color: "#d97706",
    status: "online",
    lastSeen: "Online now",
    unread: 0,
    pinned: false,
    muted: false,
    lastMessage: "Say hello to start chatting",
    lastTime: "Now",
    updatedAt: Date.now()
  },
  {
    id: "c10",
    name: "Daniel Kim",
    initials: "DK",
    color: "#2563eb",
    status: "offline",
    lastSeen: "Last seen 2h ago",
    unread: 0,
    pinned: false,
    muted: false,
    lastMessage: "Say hello to start chatting",
    lastTime: "Now",
    updatedAt: Date.now()
  }
];