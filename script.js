const STORAGE_KEYS = {
  CONTACTS: "signalnest_contacts_v1",
  MESSAGES: "signalnest_messages_v1",
  ACTIVE_ID: "signalnest_active_id_v1",
  THEME: "signalnest_theme_v1"
};

let contacts = [];
let messagesMap = {};
let activeContactId = null;
let searchQuery = "";
let replyTimeout = null;

// DOM References
const appShell = document.getElementById("appShell");
const chatListEl = document.getElementById("chatList");
const activeCountLabel = document.getElementById("activeCountLabel");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearchBtn");

const headerAvatar = document.getElementById("headerAvatar");
const headerInitials = document.getElementById("headerInitials");
const headerStatusDot = document.getElementById("headerStatusDot");
const headerName = document.getElementById("headerName");
const headerMutedBadge = document.getElementById("headerMutedBadge");
const headerStatusText = document.getElementById("headerStatusText");

const messagesContainer = document.getElementById("messagesContainer");
const messagesFeed = document.getElementById("messagesFeed");
const typingIndicator = document.getElementById("typingIndicator");
const typingLabel = document.getElementById("typingLabel");

const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const emojiBtn = document.getElementById("emojiBtn");
const emojiPicker = document.getElementById("emojiPicker");
const emojiGrid = document.getElementById("emojiGrid");
const attachBtn = document.getElementById("attachBtn");
const mockFileInput = document.getElementById("mockFileInput");

const chatMenuBtn = document.getElementById("chatMenuBtn");
const chatDropdownMenu = document.getElementById("chatDropdownMenu");
const pinChatAction = document.getElementById("pinChatAction");
const pinChatLabel = document.getElementById("pinChatLabel");
const clearChatAction = document.getElementById("clearChatAction");
const muteChatAction = document.getElementById("muteChatAction");
const muteChatLabel = document.getElementById("muteChatLabel");
const deleteChatAction = document.getElementById("deleteChatAction");

const toastEl = document.getElementById("toast");

// Format current device time (e.g., 09:45 AM)
function getCurrentTimeString() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

// Show brief notification toast
function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastEl.classList.add("hidden"), 2500);
}

// Load state from LocalStorage
function loadState() {
  const savedContacts = localStorage.getItem(STORAGE_KEYS.CONTACTS);
  const savedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
  const savedActiveId = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);

  contacts = savedContacts ? JSON.parse(savedContacts) : structuredClone(DEFAULT_CONTACTS);
  messagesMap = savedMessages ? JSON.parse(savedMessages) : structuredClone(DEFAULT_MESSAGES);

  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
  }
  updateThemeLabels();

  if (savedActiveId && contacts.some((c) => c.id === savedActiveId)) {
    activeContactId = savedActiveId;
  } else if (contacts.length > 0) {
    activeContactId = contacts[0].id;
  }
}

// Persist state to LocalStorage
function saveState() {
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messagesMap));
  if (activeContactId) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, activeContactId);
  }
}

// Sort contacts: pinned first, then most recently updated
function getSortedFilteredContacts() {
  const filtered = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  return filtered.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

// Render left sidebar conversation list
function renderChatList() {
  const list = getSortedFilteredContacts();
  activeCountLabel.textContent = `${contacts.length} ACTIVE`;
  chatListEl.innerHTML = "";

  if (list.length === 0) {
    const emptyDiv = document.createElement("div");
    emptyDiv.className = "empty-list-state";
    emptyDiv.textContent = contacts.length === 0 ? "No conversations left." : "No Contacts Found";
    chatListEl.appendChild(emptyDiv);
    return;
  }

  list.forEach((contact) => {
    const item = document.createElement("div");
    item.className = `chat-item ${contact.id === activeContactId ? "active" : ""}`;
    item.setAttribute("role", "listitem");

    const unreadHTML =
      contact.unread > 0 ? `<span class="unread-badge">${contact.unread}</span>` : "";
    const pinIcon = contact.pinned ? "📌 " : "";
    const muteIcon = contact.muted ? "🔕 " : "";

    item.innerHTML = `
      <div class="avatar" style="background:${contact.color}">
        <span>${contact.initials}</span>
        <span class="status-dot ${contact.status === "online" ? "online" : ""}"></span>
      </div>
      <div class="chat-item-body">
        <div class="chat-item-top">
          <span class="chat-item-name">${pinIcon}${muteIcon}${contact.name}</span>
          <span class="chat-item-time">${contact.lastTime}</span>
        </div>
        <div class="chat-item-bottom">
          <span class="chat-item-preview">${contact.lastMessage}</span>
          ${unreadHTML}
        </div>
      </div>
    `;

    item.addEventListener("click", () => selectConversation(contact.id));
    chatListEl.appendChild(item);
  });
}

// Select and open a conversation
function selectConversation(contactId) {
  activeContactId = contactId;
  const contact = contacts.find((c) => c.id === contactId);
  if (contact) {
    contact.unread = 0;
  }
  typingIndicator.classList.add("hidden");
  appShell.classList.add("mobile-chat-open");
  saveState();
  renderChatList();
  renderActiveChat();
}

// Render active chat header and message bubbles
function renderActiveChat() {
  const contact = contacts.find((c) => c.id === activeContactId);

  if (!contact) {
    headerName.textContent = "No Conversation Selected";
    headerStatusText.textContent = "Start a new chat from the sidebar";
    headerInitials.textContent = "--";
    messagesFeed.innerHTML = `
      <div class="empty-chat-placeholder">
        <div class="empty-chat-icon">💬</div>
        <h3>No active conversation</h3>
        <p>Click the + button to start a new chat.</p>
      </div>
    `;
    return;
  }

  headerAvatar.style.background = contact.color;
  headerInitials.textContent = contact.initials;
  headerStatusDot.className = `status-dot ${contact.status === "online" ? "online" : ""}`;
  headerName.textContent = contact.name;
  headerStatusText.textContent = contact.status === "online" ? "Online now" : contact.lastSeen;
  headerMutedBadge.classList.toggle("hidden", !contact.muted);

  pinChatLabel.textContent = contact.pinned ? "Unpin conversation" : "Pin conversation";
  muteChatLabel.textContent = contact.muted ? "Unmute notifications" : "Mute notifications";

  const msgs = messagesMap[contact.id] || [];
  messagesFeed.innerHTML = "";

  if (msgs.length === 0) {
    messagesFeed.innerHTML = `
      <div class="empty-chat-placeholder">
        <div class="empty-chat-icon">💬</div>
        <h3>Say hello</h3>
        <p>This conversation is ready when you are.</p>
      </div>
    `;
    return;
  }

  msgs.forEach((msg) => {
    const row = document.createElement("div");
    row.className = `message-row ${msg.type}`;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.textContent = msg.text;

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const timeSpan = document.createElement("span");
    timeSpan.textContent = msg.timestamp;

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "msg-mini-btn";
    copyBtn.textContent = "Copy";
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(msg.text);
      showToast("Message copied");
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "msg-mini-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteSingleMessage(contact.id, msg.id));

    meta.append(timeSpan, copyBtn, delBtn);
    row.append(bubble, meta);
    messagesFeed.appendChild(row);
  });

  scrollToBottom();
}

function scrollToBottom() {
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Send a new message and schedule a mock reply
function handleSendMessage(customText = null) {
  if (!activeContactId) return;
  const rawText = customText !== null ? customText : messageInput.value;
  const text = rawText.trim();
  if (!text) return;

  const contact = contacts.find((c) => c.id === activeContactId);
  if (!contact) return;

  const timestamp = getCurrentTimeString();
  const newMsg = {
    id: `m_${Date.now()}`,
    senderId: "me",
    text,
    timestamp,
    type: "sent"
  };

  if (!messagesMap[contact.id]) messagesMap[contact.id] = [];
  messagesMap[contact.id].push(newMsg);

  contact.lastMessage = text;
  contact.lastTime = timestamp;
  contact.updatedAt = Date.now();

  if (customText === null) {
    messageInput.value = "";
  }
  emojiPicker.classList.add("hidden");

  saveState();
  renderChatList();
  renderActiveChat();

  // Simulated reply with typing indicator
  clearTimeout(replyTimeout);
  typingLabel.textContent = `${contact.name} is typing...`;
  typingIndicator.classList.remove("hidden");
  scrollToBottom();

  const targetId = contact.id;
  replyTimeout = setTimeout(() => {
    typingIndicator.classList.add("hidden");
    const targetContact = contacts.find((c) => c.id === targetId);
    if (!targetContact) return;

    const replyTime = getCurrentTimeString();
    const replyMsg = {
      id: `m_${Date.now() + 1}`,
      senderId: targetId,
      text: generateMockReply(text),
      timestamp: replyTime,
      type: "received"
    };

    messagesMap[targetId].push(replyMsg);
    targetContact.lastMessage = replyMsg.text;
    targetContact.lastTime = replyTime;
    targetContact.updatedAt = Date.now();

    if (activeContactId !== targetId) {
      targetContact.unread = (targetContact.unread || 0) + 1;
    }

    saveState();
    renderChatList();
    if (activeContactId === targetId) {
      renderActiveChat();
    }
  }, 1100);
}

// Delete a single message
function deleteSingleMessage(contactId, messageId) {
  const list = messagesMap[contactId] || [];
  messagesMap[contactId] = list.filter((m) => m.id !== messageId);
  const contact = contacts.find((c) => c.id === contactId);
  if (contact) {
    const last = messagesMap[contactId][messagesMap[contactId].length - 1];
    contact.lastMessage = last ? last.text : "No messages yet";
  }
  saveState();
  renderChatList();
  renderActiveChat();
}

// Build Emoji Picker grid
function initEmojiPicker() {
  emojiGrid.innerHTML = "";
  EMOJI_LIST.forEach((emoji) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "emoji-item";
    btn.textContent = emoji;
    btn.addEventListener("click", () => {
      messageInput.value += emoji;
      messageInput.focus();
      emojiPicker.classList.add("hidden");
    });
    emojiGrid.appendChild(btn);
  });
}

// Theme toggle helper
function updateThemeLabels() {
  const isDark = document.body.classList.contains("dark-mode");
  document.getElementById("themeModeLabel").textContent = isDark ? "Midnight mode" : "Daylight mode";
  document.getElementById("toggleThemeBtn").textContent = isDark
    ? "Switch to daylight mode"
    : "Switch to midnight mode";
}

// Open New Chat Modal
function openNewChatModal() {
  const newChatList = document.getElementById("newChatList");
  newChatList.innerHTML = "";
  const allPeople = [...contacts, ...EXTRA_DIRECTORY_CONTACTS];
  const uniqueMap = new Map();
  allPeople.forEach((p) => {
    if (!uniqueMap.has(p.id)) uniqueMap.set(p.id, p);
  });

  uniqueMap.forEach((person) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "new-chat-option";
    btn.innerHTML = `
      <div class="avatar" style="background:${person.color}">
        <span>${person.initials}</span>
        <span class="status-dot ${person.status === "online" ? "online" : ""}"></span>
      </div>
      <div>
        <div class="chat-item-name">${person.name}</div>
        <div class="chat-item-preview">${person.lastSeen}</div>
      </div>
    `;
    btn.addEventListener("click", () => {
      if (!contacts.some((c) => c.id === person.id)) {
        contacts.unshift({ ...person, updatedAt: Date.now() });
        messagesMap[person.id] = [];
      }
      document.getElementById("newChatModal").classList.add("hidden");
      selectConversation(person.id);
    });
    newChatList.appendChild(btn);
  });

  document.getElementById("newChatModal").classList.remove("hidden");
}

// Event Listeners Setup
function bindEvents() {
  // Send message
  sendBtn.addEventListener("click", () => handleSendMessage());
  messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  });

  // Live search
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle("hidden", searchQuery.length === 0);
    renderChatList();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    clearSearchBtn.classList.add("hidden");
    renderChatList();
  });

  // Emoji picker toggle & outside click close
  emojiBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    emojiPicker.classList.toggle("hidden");
  });

  // Mock attachment
  attachBtn.addEventListener("click", () => mockFileInput.click());
  mockFileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      handleSendMessage(`📎 Shared file: ${file.name}`);
      mockFileInput.value = "";
    }
  });

  // Chat settings dropdown
  chatMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    chatDropdownMenu.classList.toggle("hidden");
  });

  pinChatAction.addEventListener("click", () => {
    const contact = contacts.find((c) => c.id === activeContactId);
    if (!contact) return;
    contact.pinned = !contact.pinned;
    chatDropdownMenu.classList.add("hidden");
    saveState();
    renderChatList();
    renderActiveChat();
    showToast(contact.pinned ? "Conversation pinned" : "Conversation unpinned");
  });

  clearChatAction.addEventListener("click", () => {
    if (!activeContactId) return;
    if (confirm("Clear every message in this conversation?")) {
      messagesMap[activeContactId] = [];
      const contact = contacts.find((c) => c.id === activeContactId);
      if (contact) contact.lastMessage = "Cleared conversation";
      chatDropdownMenu.classList.add("hidden");
      saveState();
      renderChatList();
      renderActiveChat();
      showToast("Conversation cleared");
    }
  });

  muteChatAction.addEventListener("click", () => {
    const contact = contacts.find((c) => c.id === activeContactId);
    if (!contact) return;
    contact.muted = !contact.muted;
    chatDropdownMenu.classList.add("hidden");
    saveState();
    renderChatList();
    renderActiveChat();
    showToast(contact.muted ? "Notifications muted" : "Notifications unmuted");
  });

  deleteChatAction.addEventListener("click", () => {
    if (!activeContactId) return;
    if (confirm("Delete this conversation permanently?")) {
      contacts = contacts.filter((c) => c.id !== activeContactId);
      delete messagesMap[activeContactId];
      activeContactId = contacts.length > 0 ? contacts[0].id : null;
      chatDropdownMenu.classList.add("hidden");
      saveState();
      renderChatList();
      renderActiveChat();
      showToast("Conversation deleted");
    }
  });

  // View contact modal
  document.getElementById("viewContactBtn").addEventListener("click", () => {
    const contact = contacts.find((c) => c.id === activeContactId);
    if (!contact) return;
    document.getElementById("modalContactAvatar").style.background = contact.color;
    document.getElementById("modalContactInitials").textContent = contact.initials;
    document.getElementById("modalContactDot").className = `status-dot ${contact.status === "online" ? "online" : ""}`;
    document.getElementById("modalContactName").textContent = contact.name;
    document.getElementById("modalContactSub").textContent = contact.lastSeen;
    document.getElementById("modalContactStatus").textContent = contact.lastSeen;
    document.getElementById("contactModal").classList.remove("hidden");
  });

  // Settings & New Chat modals
  document.getElementById("settingsBtn").addEventListener("click", () => {
    document.getElementById("settingsModal").classList.remove("hidden");
  });

  document.getElementById("newChatBtn").addEventListener("click", openNewChatModal);

  document.getElementById("toggleThemeBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem(STORAGE_KEYS.THEME, isDark ? "dark" : "light");
    updateThemeLabels();
  });

  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    if (confirm("Reset all demo conversations and messages?")) {
      localStorage.removeItem(STORAGE_KEYS.CONTACTS);
      localStorage.removeItem(STORAGE_KEYS.MESSAGES);
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
      loadState();
      renderChatList();
      renderActiveChat();
      document.getElementById("settingsModal").classList.add("hidden");
      showToast("Demo data restored");
    }
  });

  // Mobile back button
  document.getElementById("mobileBackBtn").addEventListener("click", () => {
    appShell.classList.remove("mobile-chat-open");
  });

  // Close buttons & outside clicks
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.closeModal).classList.add("hidden");
    });
  });

  document.addEventListener("click", (e) => {
    if (!emojiPicker.contains(e.target) && e.target !== emojiBtn) {
      emojiPicker.classList.add("hidden");
    }
    if (!chatDropdownMenu.contains(e.target) && e.target !== chatMenuBtn) {
      chatDropdownMenu.classList.add("hidden");
    }
  });
}

// Initialize Application
loadState();
initEmojiPicker();
bindEvents();
renderChatList();
renderActiveChat();