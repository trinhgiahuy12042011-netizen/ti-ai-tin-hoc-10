const chatMessagesEl = document.getElementById('chat-messages');
const chatFormEl = document.getElementById('chat-form');
const userInputEl = document.getElementById('user-input');
const sendBtnEl = document.getElementById('send-btn');
const suggestionsWrapEl = document.getElementById('suggestions-wrap');
const newChatBtnEl = document.getElementById('new-chat-btn');
const headerNewChatEl = document.getElementById('header-new-chat');

const sidebarEl = document.getElementById('sidebar');
const backdropEl = document.getElementById('sidebar-backdrop');
const openSidebarBtn = document.getElementById('open-sidebar-btn');
const closeSidebarBtn = document.getElementById('close-sidebar-btn');

const STORAGE_KEY = 'ti_ai_tin_hoc_10_history_v1';

const WELCOME_MESSAGE = `Chào cậu! 👋 Mình là **Tí AI – Trợ lý Tin học 10**, người bạn cùng lớp luôn sẵn sàng học chung với cậu đây!

Mình có thể giúp cậu:
- 💡 **Giải thích kiến thức** Tin học 10 thật dễ hiểu.
- 🧩 **Hướng dẫn giải bài tập từng bước** để cậu hiểu bản chất.
- 📝 **Tạo câu hỏi trắc nghiệm & chấm điểm** ngay tại đây.
- 📅 **Lập kế hoạch ôn tập** trước các bài kiểm tra.

Hôm nay cậu muốn bắt đầu với phần nào nè?`;

const BOT_AVATAR_SVG = `
<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="60" cy="60" r="58" fill="#4f46e5"/>
  <line x1="60" y1="16" x2="60" y2="28" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
  <circle cx="60" cy="14" r="6" fill="#fde047"/>
  <rect x="26" y="28" width="68" height="58" rx="22" fill="#f8fafc"/>
  <rect x="34" y="38" width="52" height="34" rx="13" fill="#0f172a"/>
  <circle cx="48" cy="53" r="5" fill="#38bdf8"/>
  <circle cx="72" cy="53" r="5" fill="#38bdf8"/>
  <path d="M52 62 Q60 68 68 62" fill="none" stroke="#38bdf8" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

let conversationHistory = [];
let isSending = false;

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderMarkdownSafe(text) {
  if (window.marked && window.DOMPurify) {
    window.marked.setOptions({ breaks: true, gfm: true });
    return window.DOMPurify.sanitize(window.marked.parse(text));
  }
  return escapeHtml(text).replace(/\n/g, '<br>');
}

function enhanceCodeBlocks(container) {
  container.querySelectorAll('pre').forEach(pre => {
    if (pre.parentElement?.classList.contains('code-block-wrap')) return;
    const codeEl = pre.querySelector('code');
    const match = (codeEl?.className || '').match(/language-([\w-]+)/);
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block-wrap';
    const header = document.createElement('div');
    header.className = 'code-block-header';
    const title = document.createElement('span');
    title.textContent = match ? match[1] : 'code';
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'copy-code-btn';
    copyBtn.textContent = 'Sao chép';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeEl?.textContent || '');
        copyBtn.textContent = 'Đã chép ✓';
        setTimeout(() => copyBtn.textContent = 'Sao chép', 1400);
      } catch {
        copyBtn.textContent = 'Không chép được';
      }
    });
    header.append(title, copyBtn);
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.append(header, pre);
  });
}

function appendMessage(role, text, isError = false) {
  const row = document.createElement('div');
  row.className = `message-row ${role}${isError ? ' error' : ''}`;
  if (role === 'model') {
    const avatar = document.createElement('div');
    avatar.className = 'msg-avatar';
    avatar.innerHTML = BOT_AVATAR_SVG;
    row.appendChild(avatar);
  }
  const contentWrap = document.createElement('div');
  contentWrap.className = 'msg-content-wrap';
  const sender = document.createElement('span');
  sender.className = 'msg-sender';
  sender.textContent = role === 'user' ? 'Bạn' : 'Tí AI';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = role === 'user'
    ? escapeHtml(text).replace(/\n/g, '<br>')
    : renderMarkdownSafe(text);
  if (role === 'model') enhanceCodeBlocks(bubble);
  contentWrap.append(sender, bubble);
  row.appendChild(contentWrap);
  chatMessagesEl.appendChild(row);
  scrollToBottom();
  return row;
}

function appendTypingIndicator() {
  const row = document.createElement('div');
  row.className = 'message-row model';
  row.id = 'typing-indicator';
  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';
  avatar.innerHTML = BOT_AVATAR_SVG;
  const wrap = document.createElement('div');
  wrap.className = 'msg-content-wrap';
  const sender = document.createElement('span');
  sender.className = 'msg-sender';
  sender.textContent = 'Tí AI đang suy nghĩ...';
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
  wrap.append(sender, bubble);
  row.append(avatar, wrap);
  chatMessagesEl.appendChild(row);
  scrollToBottom();
}

function removeTypingIndicator() {
  document.getElementById('typing-indicator')?.remove();
}
function scrollToBottom() {
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}
function saveHistory() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(conversationHistory)); } catch {}
}
function loadHistory() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
function updateSuggestionsVisibility() {
  suggestionsWrapEl.classList.toggle('hidden', conversationHistory.length > 0);
}
function renderInitialState() {
  chatMessagesEl.innerHTML = '';
  appendMessage('model', WELCOME_MESSAGE);
  conversationHistory = loadHistory();
  conversationHistory.forEach(turn => appendMessage(turn.role, turn.text));
  updateSuggestionsVisibility();
}
function resetConversation() {
  if (isSending) return;
  conversationHistory = [];
  saveHistory();
  renderInitialState();
  closeSidebar();
  userInputEl.focus();
}

async function sendMessage(rawText) {
  const text = rawText.trim();
  if (!text || isSending) return;
  isSending = true;
  sendBtnEl.disabled = true;
  userInputEl.value = '';
  autoResizeTextarea();
  const historyToSend = [...conversationHistory];
  appendMessage('user', text);
  suggestionsWrapEl.classList.add('hidden');
  appendTypingIndicator();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, history: historyToSend })
    });
    const data = await res.json().catch(() => ({}));
    removeTypingIndicator();
    if (!res.ok) {
      appendMessage('model', data.error || `Máy chủ báo lỗi (${res.status}). Cậu thử lại nhé!`, true);
      return;
    }
    appendMessage('model', data.reply);
    conversationHistory.push({ role: 'user', text });
    conversationHistory.push({ role: 'model', text: data.reply });
    saveHistory();
  } catch {
    removeTypingIndicator();
    appendMessage('model', 'Không thể kết nối máy chủ. Cậu kiểm tra server đã chạy chưa nhé!', true);
  } finally {
    isSending = false;
    sendBtnEl.disabled = false;
    userInputEl.focus();
  }
}

function autoResizeTextarea() {
  userInputEl.style.height = 'auto';
  userInputEl.style.height = `${Math.min(userInputEl.scrollHeight, 140)}px`;
}
function openSidebar() {
  sidebarEl.classList.add('open');
  backdropEl.classList.add('open');
}
function closeSidebar() {
  sidebarEl.classList.remove('open');
  backdropEl.classList.remove('open');
}

chatFormEl.addEventListener('submit', e => {
  e.preventDefault();
  sendMessage(userInputEl.value);
});
userInputEl.addEventListener('input', autoResizeTextarea);
userInputEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage(userInputEl.value);
  }
});
document.querySelectorAll('.suggestion-chip, .mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const prompt = btn.getAttribute('data-text') || btn.getAttribute('data-prompt');
    closeSidebar();
    if (prompt) sendMessage(prompt);
  });
});
newChatBtnEl.addEventListener('click', resetConversation);
headerNewChatEl.addEventListener('click', resetConversation);
openSidebarBtn.addEventListener('click', openSidebar);
closeSidebarBtn.addEventListener('click', closeSidebar);
backdropEl.addEventListener('click', closeSidebar);

window.addEventListener('DOMContentLoaded', renderInitialState);
