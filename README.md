# AliDevCamp Website

AliDevCamp is a responsive, static marketing website for an AI and software development studio. It presents the studio's services, industries, demo systems, project example, pricing, contact options, and five standalone industry website demos.

> **Important:** The prices and service descriptions on the website are marketing content. Confirm current scope and pricing with AliDevCamp before relying on them as a quote.

## Contents

- [What the website does](#what-the-website-does)
- [Pages and sections](#pages-and-sections)
- [Technology stack](#technology-stack)
- [How the website works](#how-the-website-works)
- [Forms and submissions](#forms-and-submissions)
- [Local setup](#local-setup)
- [Deployment](#deployment)
- [Where to make changes](#where-to-make-changes)
- [Current limitations and production checklist](#current-limitations-and-production-checklist)

## What the website does

The homepage introduces AliDevCamp's web development, AI chatbot, RAG, automation, and custom software services. Visitors can browse service and pricing cards, open industry demos, use the AI assistant, and contact the studio using the inquiry form, email, phone, or WhatsApp.

The industry pages are **standalone, front-end demo templates**. They show how a website for a restaurant, dental clinic, law firm, real estate business, or salon might look. They are not connected to clinic scheduling, restaurant reservations, property listings, or a salon booking system.

## Pages and sections

### Main website — [`index.html`](./index.html)

The homepage is a single scrolling page with these main sections:

1. Home / hero
2. Services
3. Industry solutions and template links
4. Demo systems with videos
5. RAG explainer
6. Work process
7. Why AliDevCamp
8. Project showcase
9. Pricing
10. Contact form and contact information
11. Footer with contact, social, privacy, and terms links

The footer also links to the five demos in `templates/`.

### Industry demos — [`templates/`](./templates/)

| File | Demo business |
| --- | --- |
| [`restaurant.html`](./templates/restaurant.html) | Restaurant menu, food gallery, and reservation inquiry preview |
| [`dental-clinic.html`](./templates/dental-clinic.html) | Light-theme dental clinic, services, specialists, and appointment inquiry preview |
| [`law-firm.html`](./templates/law-firm.html) | Law firm practice areas, partner profiles, and inquiry preview |
| [`real-estate.html`](./templates/real-estate.html) | Property cards, search-form preview, and broker profiles |
| [`salon-beauty.html`](./templates/salon-beauty.html) | Salon services, lookbook, and appointment inquiry preview |

Each demo is a self-contained HTML file with its own inline CSS. Some demos have small inline JavaScript interactions, such as menu filtering or search-tab selection.

### Legal and search files

- [`privacy.html`](./privacy.html) — describes the site's inquiry and contact information practices.
- [`terms.html`](./terms.html) — general website terms.
- [`robots.txt`](./robots.txt) — crawler rules and sitemap location.
- [`sitemap.xml`](./sitemap.xml) — homepage and homepage-section URLs.

## Adding a demo video

1. Put the mp4 in [`demos/`](./demos/) (MP4, 720p, under 15 MB, 30-60 seconds, vertical or 16:9).
2. Copy one entry in [`data/demos.js`](./data/demos.js) and change its text and `videoUrl`. A YouTube or Vimeo link also works.
3. Publish. The card and its filter tab are created from that file.

Until a file exists, its card shows "Demo video coming soon". The AI assistant also reads the demo titles and features from this file.

## Technology stack

| Area | Technology |
| --- | --- |
| Page structure | HTML5 |
| Styling and responsive layouts | CSS3; the main site uses `style.css`, `animations.css`, `demos.css` and `chatbot.css` in `css/` |
| Browser interactions | Plain JavaScript (vanilla JS); no frontend framework |
| Main contact-form provider | Formspree, called from the browser |
| AI assistant backend | Netlify Function `netlify/functions/chat.mts`, calling the Groq API |
| Alternative backend examples | PHP (`api/contact.php`) and a Node-style handler (`api/contact.js`); neither is currently wired to the website form |
| Fonts and images | Google Fonts and remote Unsplash images |
| Package/build tooling | None currently: there is no `package.json`, bundler, framework, or build step |

This is primarily a static website. Hosting the pages does not require a database or application server; the AI assistant needs Netlify Functions. The main form does rely on the external Formspree service. Remote fonts and demo photography also require an internet connection.

## How the website works

### Main-site JavaScript

The homepage loads these scripts at the bottom of `index.html`:

- [`js/navbar.js`](./js/navbar.js) — sticky navigation state, active-section highlighting, mobile drawer, Escape/outside-click handling, and anchor scrolling.
- [`js/animations.js`](./js/animations.js) — scroll-triggered animations, the homepage headline typing effect, and RAG/process highlights.
- [`js/main.js`](./js/main.js) — contact form validation/submission, quote and industry CTA pre-filling, and other homepage interactions.
- [`js/demos.js`](./js/demos.js) — demo cards, category filters, and video player, built from `data/demos.js`.
- [`js/chatbot.js`](./js/chatbot.js) — inserts and runs the AI assistant chat panel.

The homepage is enhanced progressively by these scripts; the content itself is regular HTML. Pricing/industry calls to action scroll to the contact section, and some industry calls to action pre-fill the business type and project description.

### AI assistant

`js/chatbot.js` shows the chat panel and sends the conversation to `/.netlify/functions/chat`. The function (`netlify/functions/chat.mts`) validates the request, limits each IP to 20 requests a minute per running instance, and calls Groq.

| Environment variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | Required. Without it the chat still opens and shows WhatsApp and email options. |
| `GROQ_MODEL` | Optional. Defaults to `openai/gpt-oss-120b`. |

Set them in Netlify > Project configuration > Environment variables, then redeploy. Never put the key in browser code or commit it.

**Prices appear in two places:** `index.html` (service and pricing cards, plus `priceRange` in the JSON-LD block) and the system prompt in `netlify/functions/chat.mts`. Change both together.

### Demo-page interactions

- Restaurant menu categories can show/hide menu cards in the browser.
- Real-estate search tabs only change which tab appears active; they do not filter actual listings.
- Demo appointment, reservation, and legal inquiry forms display preview messaging. They do not submit to a scheduling or case-management system.
- WhatsApp links open WhatsApp with a prepared message; the visitor still needs to send it.

## Forms and submissions

### Main AliDevCamp contact form

The main form is in the contact section of `index.html` and is handled by `js/main.js`.

1. The browser intercepts the form's normal submit event.
2. JavaScript checks that the name, valid email, service, and a project description of at least 10 characters are provided. Other fields are optional.
3. It builds a JSON payload containing the name, business, email, phone, business type, service, budget, preferred contact method, and description.
4. The browser sends a `POST` request to the Formspree endpoint configured in `js/main.js` (`https://formspree.io/f/xoevgqlr`). The form's HTML `action` in `index.html` points to the same endpoint.
5. JavaScript prepares a WhatsApp message from the submitted details and displays a success panel with an optional WhatsApp link.

**Current delivery caveat:** `js/main.js` displays the success panel after any HTTP response, including an unsuccessful HTTP status, and also after a network error. Therefore, the panel is **not proof that Formspree received or delivered the inquiry**. Verify submissions in the Formspree dashboard and correct the response/error handling before depending on this form in production.

To use a different Formspree form, replace the endpoint in **both** `index.html` (`action`) and `js/main.js` (the `fetch` URL), then test a successful submission and a failed submission. Check the Formspree dashboard for delivery and configure its allowed domains/settings as needed.

### Backend examples in `api/`

These files are examples, not the active form route:

- [`api/contact.js`](./api/contact.js) — a Node-style request handler with basic required-field validation. Its Resend email example is commented out; as written, it returns a success response without sending an email. The browser form does not call this file.
- [`api/contact.php`](./api/contact.php) — a PHP handler that validates/sanitizes input and attempts to send an email using PHP's `mail()`. It is not called by the browser form. If `mail()` fails, it currently returns a success-shaped response with a warning; fix that behavior and configure a real mail transport before using it.

If you choose to use either backend instead of Formspree, update the browser form submission code to call that backend, configure its hosting/runtime and email provider, and verify errors are shown to visitors. Do not assume that placing a handler file in `api/` automatically connects it to the form.

### Industry demo forms

The appointment form in `templates/dental-clinic.html` and booking form in `templates/salon-beauty.html` are preview-only and display an on-page notice. The restaurant reservation and law-firm inquiry forms display a preview alert. None of these forms sends visitor information to the business.

Before adapting a demo for a real business, connect its form to that business's scheduling, reservation, or secure intake provider. In particular, a legal inquiry form should not claim confidentiality or collect sensitive case details unless an appropriate secure process is in place.

## Local setup

There is no dependency installation or build step.

1. Open a terminal in the project root (the directory containing `index.html`).
2. Start a local static web server. For example, if Python is installed:

   ```powershell
   py -m http.server 8000
   ```

   Alternatively, use the VS Code **Live Server** extension.

3. Open `http://localhost:8000/` in a browser.
4. Open a template directly, for example `http://localhost:8000/templates/dental-clinic.html`.

Using a local server is preferable to opening `index.html` as a `file://` URL, especially when checking network requests to Formspree.

## Deployment

### Static site

Deploy the project root to Netlify. Another static host can serve the pages, but not the AI assistant. Keep the existing relative paths (`css/`, `js/`, `templates/`) intact. There is no build command; the files are served as-is.

### PHP handler

Static hosting does not execute PHP. `api/contact.php` requires a PHP-capable server and a working mail transport. The current browser form would also need to be changed to post to the PHP endpoint.

### Node/serverless handler

`api/contact.js` requires a compatible serverless/runtime setup and a real email provider integration. The email-sending code is currently commented out. Configure secrets in the host's environment-variable settings rather than committing credentials to source control.

## Where to make changes

| Change | File(s) |
| --- | --- |
| Main homepage content and contact form markup | `index.html` |
| Main-site colors, layout, responsive styles | `css/style.css` |
| Main-site animation styles | `css/animations.css` |
| Main navigation and mobile drawer | `js/navbar.js` |
| Scroll animations and typing effect | `js/animations.js` |
| Main contact behavior and CTA pre-filling | `js/main.js` |
| Demo systems and videos | `data/demos.js`, `demos/` |
| Assistant knowledge, prices, and rules | `netlify/functions/chat.mts` |
| Assistant chat panel | `js/chatbot.js`, `css/chatbot.css` |
| Template preview pictures | `images/templates/` (retake them if a template changes) |
| Industry demo content and styles | Corresponding file in `templates/` |
| Privacy and general terms | `privacy.html`, `terms.html` |
| Crawler/sitemap configuration | `robots.txt`, `sitemap.xml` |

## Current limitations and production checklist

- The project has no automated test suite or build/type-check command configured.
- Main contact delivery depends on Formspree; its current UI can report success when delivery failed. Fix and test this before relying on submissions.
- The PHP and Node handler files are not connected to the form and are not ready to send mail as currently written.
- The AI assistant depends on Groq and on a valid `GROQ_API_KEY`. Check [Groq's deprecations page](https://console.groq.com/docs/deprecations) if it stops answering.
- Industry-demo forms are previews; real booking, reservation, listing search, and secure intake integrations must be supplied separately.
- Several template images and all Google Fonts are loaded from third-party services. Consider hosting approved assets locally if availability, privacy, or performance requirements call for it.
- The sitemap currently lists the homepage and its sections, not the separate template or legal pages. Update it if those pages should be discoverable through the sitemap.
- The privacy page says the main inquiry form is processed by Formspree. Keep it accurate if the submission provider changes.
