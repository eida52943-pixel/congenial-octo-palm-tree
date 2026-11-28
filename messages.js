// Initial conversations mapped strictly by contact ID
const DEFAULT_MESSAGES = {
  c1: [
    { id: "m101", senderId: "c1", text: "Hey Maya, I added a softer direction to the home page.", timestamp: "09:40 AM", type: "received" },
    { id: "m102", senderId: "me", text: "I saw it — the spacing feels much calmer now. ✅", timestamp: "09:41 AM", type: "sent" },
    { id: "m103", senderId: "c1", text: "The moodboard is looking great.", timestamp: "09:42 AM", type: "received" }
  ],
  c2: [
    { id: "m201", senderId: "me", text: "I cleaned up the narrative on slide three.", timestamp: "09:12 AM", type: "sent" },
    { id: "m202", senderId: "c2", text: "Can you send the final deck?", timestamp: "09:15 AM", type: "received" }
  ],
  c3: [
    { id: "m301", senderId: "c3", text: "Still thinking about that little cafe by the park.", timestamp: "04:10 PM", type: "received" },
    { id: "m302", senderId: "me", text: "That coffee spot was perfect. ☕", timestamp: "04:14 PM", type: "sent" }
  ],
  c4: [
    { id: "m401", senderId: "c4", text: "I pulled together three layout options for the campaign.", timestamp: "02:30 PM", type: "received" },
    { id: "m402", senderId: "c4", text: "Let's keep it simple and warm.", timestamp: "02:31 PM", type: "received" }
  ],
  c5: [
    { id: "m501", senderId: "me", text: "Your voice note made my morning.", timestamp: "11:02 AM", type: "sent" },
    { id: "m502", senderId: "c5", text: "Voice note · 0:34", timestamp: "11:05 AM", type: "received" }
  ],
  c6: [
    { id: "m601", senderId: "c6", text: "The launch checklist is ready.", timestamp: "06:20 PM", type: "received" }
  ],
  c7: [
    { id: "m701", senderId: "me", text: "I hope the move is settling in gently.", timestamp: "05:10 PM", type: "sent" },
    { id: "m702", senderId: "c7", text: "Thank you for the thoughtful note.", timestamp: "05:14 PM", type: "received" }
  ],
  c8: [
    { id: "m801", senderId: "c8", text: "Let's review the JS modules tonight!", timestamp: "08:00 PM", type: "received" }
  ]
};

// Built-in Emoji list (no external library needed)
const EMOJI_LIST = [
  "😀", "😂", "😊", "😍", "🥳", "😎", "🤔",
  "👍", "👏", "🙌", "🔥", "✨", "❤️", "💯",
  "🎉", "☕", "🚀", "💡", "📌", "✅", "👋",
  "😅", "🤝", "💬", "📎", "🌟", "🎯", "🙏"
];

// Contextual simulated replies
function generateMockReply(userMessage) {
  const lower = userMessage.toLowerCase();
  if (lower.includes("hi") || lower.includes("hello") || lower.includes("hey") || lower.includes("سلام")) {
    return "Hey! Great to hear from you 👋 How is your day going?";
  }
  if (lower.includes("?")) {
    return "Good question! Let me double-check the details and get right back to you.";
  }
  if (lower.includes("thanks") || lower.includes("thank you") || lower.includes("شكرا")) {
    return "You're very welcome! Anytime 😊";
  }
  const cannedReplies = [
    "Sounds great! I'll keep that in mind.",
    "Got it — thanks for the update ✨",
    "Love that idea, let's move forward with it!",
    "Makes total sense. Talk soon 👍"
  ];
  return cannedReplies[Math.floor(Math.random() * cannedReplies.length)];
}