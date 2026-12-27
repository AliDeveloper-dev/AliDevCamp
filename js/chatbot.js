/* =============================================
   ALIDEVCAMP — CHATBOT.JS
   AI Assistant widget. Answers come from
   netlify/functions/chat.mts, which also holds
   the assistant's knowledge and prices.
============================================= */

(function () {
  'use strict';

  const ENDPOINT = '/.netlify/functions/chat';
  const WHATSAPP_URL = 'https://wa.me/923014774748?text=Hello%20AliDevCamp%2C%20I%20am%20interested%20in%20your%20services.';
  const EMAIL = 'hello@alidevcamp.tech';
  const MAX_CHARS = 1000;      // the function's limit per message
  const HISTORY_LIMIT = 19;    // odd, so the list sent starts and ends with the visitor
  const TIMEOUT_MS = 30000;
  const SUGGESTIONS = [
    'Website ki price?',
    'WhatsApp chatbot demo',
    'Restaurant QR system',
    'Book a free consultation'
  ];

  const icon = (paths, size) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const BOT = '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>';
  const TRASH = '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>';
  const CLOSE = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
  const SEND = '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>';

  const widget = document.createElement('div');
  widget.className = 'ali-ai-widget';
  widget.innerHTML = `
    <button type="button" class="ali-ai-launcher" id="aliAiLauncher" aria-haspopup="dialog" aria-expanded="false" aria-controls="aliAiWindow">
      <span class="launcher-icon">${icon(BOT, 20)}</span>
      <span class="launcher-badge">AI Assistant</span>
    </button>
    <div class="ali-ai-window" id="aliAiWindow" role="dialog" aria-labelledby="aliAiTitle" tabindex="-1">
      <div class="ali-ai-header">
        <span class="launcher-icon">${icon(BOT, 20)}</span>
        <div class="ali-ai-heading">
          <h2 class="ali-ai-title" id="aliAiTitle">AliDevCamp AI</h2>
          <p class="ali-ai-sub">Sales and support assistant</p>
        </div>
        <button type="button" class="ali-ai-icon-btn" id="aliAiClear" aria-label="Clear chat" title="Clear chat">${icon(TRASH, 17)}</button>
        <button type="button" class="ali-ai-icon-btn" id="aliAiClose" aria-label="Close chat" title="Close chat">${icon(CLOSE, 19)}</button>
      </div>
      <div class="ali-ai-messages" id="aliAiMessages" tabindex="0" role="group" aria-label="Conversation"></div>
      <form class="ali-ai-footer" id="aliAiForm">
        <label class="sr-only" for="aliAiInput">Your message</label>
        <input type="text" class="ali-ai-input" id="aliAiInput" placeholder="Ask in English, Roman Urdu or Urdu" autocomplete="off" maxlength="${MAX_CHARS}" dir="auto" />
        <button type="submit" class="ali-ai-send" id="aliAiSend" aria-label="Send message">${icon(SEND, 18)}</button>
      </form>
      <p class="ali-ai-note">AI can make mistakes. We confirm the final quote with you.</p>
      <div class="sr-only" id="aliAiLive" aria-live="polite"></div>
    </div>`;
  document.body.appendChild(widget);

  const $ = (id) => document.getElementById(id);
  const launcher = $('aliAiLauncher');
  const panel = $('aliAiWindow');
  const list = $('aliAiMessages');
  const input = $('aliAiInput');
  const sendButton = $('aliAiSend');
  const live = $('aliAiLive');

  let history = [];
  let request = null;     // AbortController of the message being answered
  let typingTimer = null;

  /* ---- Markdown-lite: bold, lists, links. Builds DOM nodes, never HTML
     strings, so nothing in a reply can inject markup. ---- */

  function safeHref(url) {
    return /^(https?:\/\/|mailto:|#|\/(?!\/))/i.test(url) ? url : null;
  }

  function makeLink(text, href) {
    const a = document.createElement('a');
    a.className = 'ai-link';
    a.textContent = text;
    a.href = href;
    if (!/^(#|mailto:)/i.test(href)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  function addInline(parent, text) {
    const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*|(https?:\/\/[^\s<>()]*[^\s<>().,!?;:])|([\w.+-]+@[\w-]+\.[\w.-]*\w)/g;
    let last = 0;
    let match;
    while ((match = pattern.exec(text))) {
      parent.append(text.slice(last, match.index));
      last = pattern.lastIndex;
      if (match[1]) {
        const href = safeHref(match[2]);
        parent.append(href ? makeLink(match[1], href) : match[1]);
      } else if (match[3]) {
        const strong = document.createElement('strong');
        addInline(strong, match[3]);
        parent.append(strong);
      } else if (match[4]) {
        parent.append(makeLink(match[4], match[4]));
      } else {
        parent.append(makeLink(match[5], 'mailto:' + match[5]));
      }
    }
    parent.append(text.slice(last));
  }

  function renderMarkdown(text) {
    const root = document.createDocumentFragment();
    let block = null; // the paragraph or list currently being filled
    text.split('\n').forEach(function (raw) {
      const line = raw.trim().replace(/^#{1,6}\s+/, '');
      if (!line) {
        // A blank line ends a paragraph; lists may have gaps between items.
        if (block && block.tagName === 'P') block = null;
        return;
      }
      const item = line.match(/^(?:([-*•])|\d+[.)])\s+(.*)$/);
      if (item) {
        const tag = item[1] ? 'UL' : 'OL';
        if (!block || block.tagName !== tag) {
          block = document.createElement(tag);
          root.append(block);
        }
        const li = document.createElement('li');
        addInline(li, item[2]);
        block.append(li);
        return;
      }
      if (!block || block.tagName !== 'P') {
        block = document.createElement('p');
        root.append(block);
      } else {
        block.append(document.createElement('br'));
      }
      addInline(block, line);
    });
    return root;
  }

  /* ---- Messages ---- */

  function scrollDown() {
    list.scrollTop = list.scrollHeight;
  }

  function addBubble(kind, content) {
    const row = document.createElement('div');
    row.className = 'ai-msg ai-msg-' + kind;
    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble';
    bubble.dir = 'auto';
    bubble.append(content);
    row.append(bubble);
    list.append(row);
    scrollDown();
    return bubble;
  }

  // Reveals the finished reply a few letters at a time, so half-written
  // Markdown is never visible.
  function typeOut(bubble) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const walker = document.createTreeWalker(bubble, NodeFilter.SHOW_TEXT);
    const pieces = [];
    const blocks = Array.from(bubble.querySelectorAll('p, li'));
    while (walker.nextNode()) pieces.push({ node: walker.currentNode, text: walker.currentNode.data });
    pieces.forEach(function (p) { p.node.data = ''; });
    blocks.forEach(function (el) { el.hidden = true; });

    let index = 0;
    let shown = 0;
    clearInterval(typingTimer);
    typingTimer = setInterval(function () {
      const piece = pieces[index];
      if (!piece) {
        clearInterval(typingTimer);
        return;
      }
      if (shown === 0) {
        const holder = piece.node.parentElement.closest('p, li');
        if (holder) holder.hidden = false;
      }
      shown += 4;
      piece.node.data = piece.text.slice(0, shown);
      if (shown >= piece.text.length) {
        index += 1;
        shown = 0;
      }
      if (list.scrollHeight - list.scrollTop - list.clientHeight < 80) scrollDown();
    }, 16);
  }

  function addFallback(message) {
    const box = document.createDocumentFragment();
    const p = document.createElement('p');
    p.textContent = message;
    const actions = document.createElement('div');
    actions.className = 'ai-actions';
    const whatsapp = makeLink('Chat on WhatsApp', WHATSAPP_URL);
    whatsapp.className = 'ai-action';
    const email = makeLink(EMAIL, 'mailto:' + EMAIL);
    email.className = 'ai-action';
    actions.append(whatsapp, email);
    box.append(p, actions);
    addBubble('bot', box);
    live.textContent = message + ' WhatsApp +92 301 4774748, or email ' + EMAIL + '.';
  }

  function resetChat() {
    if (request) request.abort();
    request = null;
    clearInterval(typingTimer);
    history = [];
    live.textContent = '';
    list.replaceChildren();
    setBusy(false);
    addBubble('bot', renderMarkdown('Assalam o Alaikum! I can help with **websites, AI chatbots, POS systems and prices**.\n\nWhat does your business need?'));

    const chips = document.createElement('div');
    chips.className = 'ai-chips';
    SUGGESTIONS.forEach(function (text) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'ai-chip';
      chip.textContent = text;
      chip.addEventListener('click', function () {
        ask(text);
        focusChat();
      });
      chips.append(chip);
    });
    list.append(chips);
  }

  function setBusy(busy) {
    sendButton.disabled = busy;
    const old = list.querySelector('.ai-typing');
    if (old) old.remove();
    if (!busy) return;
    const typing = document.createElement('div');
    typing.className = 'ai-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    list.append(typing);
    live.textContent = 'The assistant is typing.';
    scrollDown();
  }

  function recentHistory() {
    return history.slice(-HISTORY_LIMIT).map(function (m) {
      return { role: m.role, content: m.content.slice(0, MAX_CHARS) };
    });
  }

  async function ask(text) {
    if (request) return;
    const chips = list.querySelector('.ai-chips');
    if (chips) chips.remove();
    addBubble('user', text);
    history.push({ role: 'user', content: text });
    setBusy(true);

    const current = new AbortController();
    request = current;
    const timer = setTimeout(function () { current.abort(); }, TIMEOUT_MS);
    let reply = null;
    let limited = false;
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: recentHistory() }),
        signal: current.signal
      });
      limited = response.status === 429;
      if (response.ok) reply = (await response.json()).reply;
    } catch (error) {
      reply = null; // offline, timed out or not JSON: handled as a failure below
    }
    clearTimeout(timer);
    if (request !== current) return; // the chat was cleared while waiting
    request = null;
    setBusy(false);

    if (typeof reply === 'string' && reply) {
      history.push({ role: 'assistant', content: reply });
      const bubble = addBubble('bot', renderMarkdown(reply));
      live.textContent = bubble.textContent;
      typeOut(bubble);
      return;
    }
    history.pop();
    addFallback(limited
      ? 'You have sent a lot of messages. Please wait a minute, or contact us directly.'
      : 'The assistant is not available right now. You can reach us directly and we will help you.');
  }

  /* ---- Open and close ---- */

  // On touch screens, focusing the input would open the keyboard over the chat.
  function focusChat() {
    (window.matchMedia('(pointer: coarse)').matches ? panel : input).focus({ preventScroll: true });
  }

  function openChat() {
    panel.classList.add('open');
    launcher.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('ali-ai-open');
    focusChat();
  }

  function closeChat(returnFocus) {
    panel.classList.remove('open');
    launcher.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('ali-ai-open');
    if (returnFocus) launcher.focus();
  }

  launcher.addEventListener('click', function () {
    if (panel.classList.contains('open')) closeChat(true);
    else openChat();
  });
  $('aliAiClose').addEventListener('click', function () { closeChat(true); });
  $('aliAiClear').addEventListener('click', function () {
    resetChat();
    focusChat();
  });
  panel.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeChat(true);
    }
  });
  // Links to a section of this page close the chat so the section is visible.
  list.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (link) closeChat(false);
  });
  $('aliAiForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || request) return;
    input.value = '';
    ask(text);
  });

  resetChat();
})();
