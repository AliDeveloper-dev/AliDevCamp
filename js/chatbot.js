/* =============================================
   ALIDEVCAMP — CHATBOT.JS
   Official AI Studio Assistant
   Strictly scoped to AliDevCamp services & info
============================================= */

(function () {
  'use strict';

  // Knowledge base strictly about AliDevCamp
  const ALIDEVCAMP_KB = {
    identity: {
      name: "AliDevCamp",
      role: "AI & Software Solutions Studio",
      tagline: "Build. Automate. Grow.",
      summary: "AliDevCamp is a professional technology and AI solutions studio providing modern web development, intelligent AI chatbots, RAG-based knowledge systems, business automation, custom software, APIs, and databases for local and international businesses."
    },
    contact: {
      whatsapp: "03014774748",
      whatsappLink: "https://wa.me/923014774748",
      email: "alihusnin498@gmail.com",
      emailLink: "mailto:alihusnin498@gmail.com",
      linkedin: "https://www.linkedin.com/in/ali-husnain-nazar/",
      github: "https://github.com/AliDeveloper-dev"
    },
    pricing: [
      { service: "Web Development", startingPrice: "$199", desc: "Business websites, landing pages, responsive design, SEO optimization, and database integration." },
      { service: "AI Chatbot Development", startingPrice: "$299", desc: "Business FAQ, customer support, lead capture, LLM integration, conversation memory, WhatsApp-ready architecture." },
      { service: "AI Automation", startingPrice: "$399", desc: "Workflow automation, data processing, API automation, lead handling, and business process automation." },
      { service: "Professional Web Application", startingPrice: "$399", desc: "Custom web apps, databases, user authentication, dashboard/admin panels, and APIs." },
      { service: "Custom Software", startingPrice: "$499+", desc: "Tailored business logic, role-based access, internal tools, database applications, and API integrations." },
      { service: "RAG-Based AI Systems", startingPrice: "$599", desc: "AI assistants with semantic search, document ingestion (PDFs/docs), vector databases, embeddings, and context-aware responses." },
      { service: "AI / ML Solutions", startingPrice: "$699+", desc: "Machine learning models for prediction, classification, NLP, computer vision, and intelligent decision support." },
      { service: "Complete AI Business System", startingPrice: "$999+", desc: "Full digital + AI ecosystem (Website + AI chatbot/RAG + automation workflows + custom software)." }
    ],
    pricingNote: "Final pricing depends on project scope, features, integrations, data requirements, and deployment. We also offer custom quotes!",
    workflow: [
      "1. Discover — Understand the business and requirements",
      "2. Plan — Define the solution, features, and technical approach",
      "3. Build — Develop the website, AI system, chatbot, automation, or software",
      "4. Test — Test functionality, usability, integrations, and reliability",
      "5. Launch — Deploy the solution and provide handover & ongoing support"
    ],
    industries: [
      { name: "Restaurants", template: "templates/restaurant.html", features: "Restaurant website, digital menu, reservation inquiry, WhatsApp ordering & menu chatbot." },
      { name: "Dental Clinics", template: "templates/dental-clinic.html", features: "Clinic website, doctor profiles, treatments pages, appointment booking, and WhatsApp consultation." },
      { name: "Law Firms", template: "templates/law-firm.html", features: "Law firm website, practice areas, partner profiles, confidential case evaluation, and legal RAG assistant." },
      { name: "Real Estate", template: "templates/real-estate.html", features: "Property listing website, search & filters, property details, lead capture, and WhatsApp agent connect." },
      { name: "Salon & Beauty", template: "templates/salon-beauty.html", features: "Portfolio website, service menu, bridal packages, lookbook gallery, and online booking." },
      { name: "Other Businesses", template: null, features: "Custom software and digital AI solutions tailored to any workflow." }
    ],
    projects: [
      {
        name: "PakLawGPT",
        category: "AI / RAG / Legal Technology",
        type: "Independent Demo Project",
        demoUrl: "https://paklawgpt.pythonanywhere.com/login",
        desc: "An AI-powered legal knowledge assistant using retrieval-based generation (RAG) to work with Pakistani legal information and provide context-aware responses."
      }
    ],
    ragExplanation: "RAG (Retrieval-Augmented Generation) allows an AI assistant to retrieve relevant information from your private documents, PDF files, knowledge base, or database *before* generating an answer. This keeps responses grounded in your real business content. Note: It significantly improves relevance with your data, though no AI guarantees 100% perfection."
  };

  // Chatbot UI injection
  function initChatbotUI() {
    const chatHTML = `
      <div id="aliAiWidget" class="ali-ai-widget">
        <!-- Floating Launcher Button -->
        <button id="aliAiLauncher" class="ali-ai-launcher" aria-label="Open AliDevCamp AI Assistant" title="Chat with AliDevCamp AI">
          <div class="launcher-glow"></div>
          <div class="launcher-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/>
              <rect x="3" y="8" width="18" height="12" rx="4"/>
              <circle cx="8" cy="13" r="1.5" fill="currentColor"/>
              <circle cx="16" cy="13" r="1.5" fill="currentColor"/>
              <path d="M9 17c1 1 5 1 6 0"/>
            </svg>
          </div>
          <span class="launcher-badge">AI Assistant</span>
          <span class="launcher-pulse"></span>
        </button>

        <!-- Floating Chat Window -->
        <div id="aliAiWindow" class="ali-ai-window" aria-hidden="true">
          <div class="ali-ai-header">
            <div class="ali-ai-header-info">
              <div class="ali-ai-avatar">
                🤖
                <span class="avatar-status"></span>
              </div>
              <div>
                <h4 class="ali-ai-title">AliDevCamp AI</h4>
                <p class="ali-ai-sub">Official Studio Assistant &bull; Online</p>
              </div>
            </div>
            <div class="ali-ai-header-actions">
              <button id="aliAiClearBtn" class="ali-ai-icon-btn" title="Clear Chat" aria-label="Clear chat">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
              </button>
              <button id="aliAiCloseBtn" class="ali-ai-icon-btn" title="Close Chat" aria-label="Close chat">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>
          </div>

          <div class="ali-ai-scope-banner">
            ⚡ Answers strictly based on AliDevCamp's services, pricing &amp; solutions
          </div>

          <!-- Messages Container -->
          <div id="aliAiMessages" class="ali-ai-messages">
            <div class="ai-msg ai-msg-bot">
              <div class="ai-bubble">
                <p>Hello! 👋 I am <strong>AliDevCamp's AI Assistant</strong>.</p>
                <p style="margin-top:6px;">We build professional websites, AI chatbots, RAG knowledge systems, and business automation around your real business needs.</p>
                <p style="margin-top:6px;">How can I help you today?</p>
              </div>
            </div>

            <!-- Suggestion Chips -->
            <div class="ai-chips-wrap" id="aiChipsWrap">
              <button class="ai-chip" data-query="What services do you offer?">🛠️ Our Services</button>
              <button class="ai-chip" data-query="What are your starting prices?">💰 Starting Prices</button>
              <button class="ai-chip" data-query="What is a RAG AI system?">🧠 What is RAG?</button>
              <button class="ai-chip" data-query="Show me industry website templates">🏢 Industry Templates</button>
              <button class="ai-chip" data-query="Tell me about PakLawGPT">⚖️ PakLawGPT Demo</button>
              <button class="ai-chip" data-query="How can I contact AliDevCamp?">📞 Contact &amp; WhatsApp</button>
            </div>
          </div>

          <!-- Typing Indicator -->
          <div id="aiTypingIndicator" class="ai-typing-indicator" style="display:none;">
            <span></span><span></span><span></span>
            <small style="color:var(--cyan); margin-left:6px; font-size:0.75rem;">AliDevCamp AI is thinking...</small>
          </div>

          <!-- Input Footer -->
          <form id="aliAiForm" class="ali-ai-footer">
            <input type="text" id="aliAiInput" class="ali-ai-input" placeholder="Ask about services, pricing, RAG..." autocomplete="off" maxlength="250" />
            <button type="submit" id="aliAiSendBtn" class="ali-ai-send" aria-label="Send Message">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', chatHTML);
  }

  // Answer matching engine (strictly AliDevCamp knowledge base)
  function generateAnswer(query) {
    const q = query.toLowerCase().trim();

    // 1. GREETINGS
    if (/^(hi|hello|hey|salam|assalam|aoa|hy|hola|good morning|good evening)/i.test(q)) {
      return `Hello! 👋 Welcome to <strong>AliDevCamp</strong> — AI &amp; Software Solutions Studio.<br><br>
      We specialize in:
      • Modern Business Websites (from $199)<br>
      • Intelligent AI Chatbots (from $299)<br>
      • RAG Document AI Systems (from $599)<br>
      • AI Workflow Automation (from $399)<br>
      • Custom Software ($499+)<br><br>
      Would you like to discuss a specific project or view our starting prices?`;
    }

    // 2. CONTACT / PHONE / WHATSAPP / EMAIL
    if (/contact|phone|whatsapp|email|reach|call|number|hire|touch/i.test(q)) {
      return `You can reach <strong>AliDevCamp</strong> directly:<br><br>
      📱 <strong>WhatsApp:</strong> <a href="${ALIDEVCAMP_KB.contact.whatsappLink}" target="_blank" class="ai-link">03014774748</a><br>
      ✉️ <strong>Email:</strong> <a href="${ALIDEVCAMP_KB.contact.emailLink}" class="ai-link">${ALIDEVCAMP_KB.contact.email}</a><br>
      💼 <strong>LinkedIn:</strong> <a href="${ALIDEVCAMP_KB.contact.linkedin}" target="_blank" class="ai-link">Ali Husnain Nazar</a><br>
      💻 <strong>GitHub:</strong> <a href="${ALIDEVCAMP_KB.contact.github}" target="_blank" class="ai-link">AliDeveloper-dev</a><br><br>
      <a href="#contact" class="ai-btn-cta" onclick="document.getElementById('aliAiWindow').classList.remove('open')">👉 Open Contact Form</a>`;
    }

    // 3. PRICING / COST / BUDGET / RATES / QUOTE
    if (/price|pricing|cost|rate|fee|budget|how much|dollar|\$|quote|expensive|cheap/i.test(q)) {
      let pricingList = ALIDEVCAMP_KB.pricing.map(p => `• <strong>${p.service}:</strong> Starting from <strong>${p.startingPrice}</strong>`).join('<br>');
      return `Here are the starting prices for <strong>AliDevCamp</strong> solutions:<br><br>
      ${pricingList}<br><br>
      ⚠️ <em>${ALIDEVCAMP_KB.pricingNote}</em><br><br>
      <a href="#pricing" class="ai-btn-cta" onclick="document.getElementById('aliAiWindow').classList.remove('open')">View Full Pricing Cards</a>`;
    }

    // 4. RAG / DOCUMENT SEARCH / EMBEDDINGS / KNOWLEDGE BASE
    if (/rag|retrieval|document|pdf|vector|embedding|knowledge base|semantic/i.test(q)) {
      return `<strong>RAG (Retrieval-Augmented Generation)</strong> at AliDevCamp:<br><br>
      ${ALIDEVCAMP_KB.ragExplanation}<br><br>
      <strong>Included Features:</strong><br>
      • PDF, text &amp; database knowledge ingestion<br>
      • Semantic search &amp; vector databases<br>
      • LLM integration &amp; context-aware generation<br>
      • Starting from <strong>$599</strong><br><br>
      <a href="#rag" class="ai-btn-cta" onclick="document.getElementById('aliAiWindow').classList.remove('open')">See Interactive RAG Pipeline</a>`;
    }

    // 5. WEB DEVELOPMENT / WEBSITE
    if (/web|website|frontend|backend|landing page|react|html|design/i.test(q)) {
      return `<strong>Web Development Solutions</strong> at AliDevCamp:<br><br>
      We craft high-performance business websites, web apps, and custom dashboards designed around your operations.<br><br>
      <strong>What's included:</strong><br>
      • Responsive mobile-first design<br>
      • Fast loading &amp; SEO optimization<br>
      • Database integration &amp; admin panels<br>
      • Starting from <strong>$199</strong> (Simple) to <strong>$399+</strong> (Web Apps)<br><br>
      <a href="#services" class="ai-btn-cta" onclick="document.getElementById('aliAiWindow').classList.remove('open')">Explore Web Services</a>`;
    }

    // 6. AI CHATBOT / AUTOMATION
    if (/chatbot|bot|whatsapp bot|automate|automation|workflow|api/i.test(q)) {
      return `<strong>AI Chatbots &amp; Workflow Automation</strong>:<br><br>
      • <strong>AI Chatbots ($299+):</strong> 24/7 intelligent customer support, lead qualification, LLM memory, website embed &amp; WhatsApp-ready architecture.<br>
      • <strong>AI Automation ($399+):</strong> Connecting your software, APIs, and workflows to eliminate repetitive manual tasks.<br><br>
      Would you like to build an AI chatbot for your website or WhatsApp?`;
    }

    // 7. INDUSTRIES / TEMPLATES (Dental, Restaurant, Law Firm, Real Estate, Salon)
    if (/industry|industries|restaurant|dental|clinic|doctor|law|lawyer|legal|real estate|property|salon|makeup|beauty|template|demo/i.test(q)) {
      return `AliDevCamp has built ready-to-preview <strong>Industry Website Templates</strong>:<br><br>
      🍽️ <strong>Restaurants:</strong> Digital menu, table reservations &amp; WhatsApp orders (<a href="templates/restaurant.html" target="_blank" class="ai-link">Preview Template</a>)<br>
      🦷 <strong>Dental / Clinics:</strong> Doctor profiles, treatments &amp; appointments (<a href="templates/dental-clinic.html" target="_blank" class="ai-link">Preview Template</a>)<br>
      ⚖️ <strong>Law Firms:</strong> Practice areas &amp; case evaluations (<a href="templates/law-firm.html" target="_blank" class="ai-link">Preview Template</a>)<br>
      🏠 <strong>Real Estate:</strong> Property listings, search &amp; filters (<a href="templates/real-estate.html" target="_blank" class="ai-link">Preview Template</a>)<br>
      💄 <strong>Salon &amp; Beauty:</strong> Service packages &amp; booking (<a href="templates/salon-beauty.html" target="_blank" class="ai-link">Preview Template</a>)<br><br>
      Click any link to see the live working template!`;
    }

    // 8. PROJECTS / PAKLAWGPT / PORTFOLIO
    if (/project|portfolio|paklaw|paklawgpt|work|sample|demo/i.test(q)) {
      const p = ALIDEVCAMP_KB.projects[0];
      return `<strong>Showcase Project: ${p.name}</strong> (${p.category})<br><br>
      ${p.desc}<br><br>
      🔗 <strong>Live Demo:</strong> <a href="${p.demoUrl}" target="_blank" class="ai-link">Open PakLawGPT Demo</a><br><br>
      <em>Note: We maintain documentation integrity and do not display fake client logos or invented stats.</em>`;
    }

    // 9. HOW WE WORK / PROCESS
    if (/how do you work|process|steps|method|timeline/i.test(q)) {
      let steps = ALIDEVCAMP_KB.workflow.join('<br>');
      return `Our structured <strong>5-Step Process</strong> at AliDevCamp:<br><br>
      ${steps}<br><br>
      We ensure transparent communication from discovery call to final deployment.`;
    }

    // 10. WHO ARE YOU / ALIDEVCAMP / ABOUT
    if (/who are you|about|alidevcamp|what is alidevcamp|studio/i.test(q)) {
      return `<strong>AliDevCamp</strong> is an AI &amp; Software Solutions Studio.<br><br>
      <strong>Tagline:</strong> "${ALIDEVCAMP_KB.identity.tagline}"<br>
      ${ALIDEVCAMP_KB.identity.summary}<br><br>
      We serve national and international clients ranging from clinics, law firms, and restaurants to startups and service businesses.`;
    }

    // 11. STRICT OUT-OF-SCOPE FILTER:
    // If the query is unrelated to AliDevCamp (e.g., general politics, recipes, weather, general math, movies)
    return `I am specifically designed to answer queries regarding <strong>AliDevCamp's services, pricing, AI chatbots, RAG systems, and website development</strong>.<br><br>
    I cannot answer questions unrelated to AliDevCamp. If you have a question about how we can build or automate software for your business, please feel free to ask!<br><br>
    Or reach us directly on <strong>WhatsApp:</strong> <a href="${ALIDEVCAMP_KB.contact.whatsappLink}" target="_blank" class="ai-link">03014774748</a>`;
  }

  // Bind chatbot interactions
  function setupChatbot() {
    const launcher   = document.getElementById('aliAiLauncher');
    const win        = document.getElementById('aliAiWindow');
    const closeBtn   = document.getElementById('aliAiCloseBtn');
    const clearBtn   = document.getElementById('aliAiClearBtn');
    const form       = document.getElementById('aliAiForm');
    const input      = document.getElementById('aliAiInput');
    const msgBox     = document.getElementById('aliAiMessages');
    const typingInd  = document.getElementById('aiTypingIndicator');

    if (!launcher || !win) return;

    // Toggle window
    launcher.addEventListener('click', function () {
      const isOpen = win.classList.contains('open');
      if (isOpen) {
        win.classList.remove('open');
        win.setAttribute('aria-hidden', 'true');
      } else {
        win.classList.add('open');
        win.setAttribute('aria-hidden', 'false');
        setTimeout(() => input.focus(), 300);
      }
    });

    closeBtn.addEventListener('click', function () {
      win.classList.remove('open');
      win.setAttribute('aria-hidden', 'true');
    });

    // Clear chat
    clearBtn.addEventListener('click', function () {
      msgBox.innerHTML = `
        <div class="ai-msg ai-msg-bot">
          <div class="ai-bubble">
            <p>Chat cleared! How can AliDevCamp assist your digital or AI requirements today?</p>
          </div>
        </div>
      `;
    });

    // Form submit
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      appendUserMsg(text);
      input.value = '';

      // Show typing indicator
      typingInd.style.display = 'flex';
      msgBox.scrollTop = msgBox.scrollHeight;

      // Realistic AI delay
      setTimeout(function () {
        typingInd.style.display = 'none';
        const answer = generateAnswer(text);
        appendBotMsg(answer);
      }, 600 + Math.random() * 400);
    });

    // Handle suggestion chips
    document.addEventListener('click', function (e) {
      if (e.target.classList.contains('ai-chip')) {
        const query = e.target.getAttribute('data-query');
        input.value = query;
        form.dispatchEvent(new Event('submit'));
      }
    });

    function appendUserMsg(text) {
      const msg = document.createElement('div');
      msg.className = 'ai-msg ai-msg-user';
      msg.innerHTML = `<div class="ai-bubble">${escapeHtml(text)}</div>`;
      msgBox.appendChild(msg);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function appendBotMsg(html) {
      const msg = document.createElement('div');
      msg.className = 'ai-msg ai-msg-bot';
      msg.innerHTML = `<div class="ai-bubble">${html}</div>`;
      msgBox.appendChild(msg);
      msgBox.scrollTop = msgBox.scrollHeight;
    }

    function escapeHtml(str) {
      return str.replace(/[&<>"']/g, function (m) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
      });
    }
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initChatbotUI();
      setupChatbot();
    });
  } else {
    initChatbotUI();
    setupChatbot();
  }

})();
