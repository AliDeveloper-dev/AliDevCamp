/* =====================================================================
   DEMO SYSTEMS: the only file you edit to add, change or remove a demo
   =====================================================================

   ADD A NEW DEMO
     1. Put your video in the "demos" folder, e.g. demos/my-demo.mp4
     2. Copy one { ... } block below, paste it at the end of the list,
        give it a new id and change the text.
     3. Save and publish. The card and its filter tab appear by themselves.

   CHANGE A DEMO   Edit its text here, or replace the mp4 with a new file
                   that has the same name.
   REMOVE A DEMO   Delete its whole { ... } block.

   RECOMMENDED VIDEO FORMAT
     MP4 (H.264), 720p, under 15 MB, 30-60 seconds, vertical or 16:9.

   WHAT EACH FIELD MEANS
     id           Short unique name, no spaces.
     title        Name on the card.
     category     Makes the filter tab. Use the same spelling to share a tab.
     description  One or two short sentences.
     features     3-5 short bullets.
     videoUrl     Either a file:     "/demos/my-demo.mp4"
                  or a link:         "https://www.youtube.com/watch?v=..."
                                     "https://vimeo.com/123456789"
                  If the file is not uploaded yet, the card shows
                  "Demo video coming soon" until it is.
     posterUrl    Cover picture, e.g. "/demos/my-demo.jpg". Leave "" for the
                  designed cover (YouTube links use the YouTube thumbnail).
     liveUrl      Optional. Link to a live version, or leave it out.
     tags         Small labels at the bottom of the card.
     featured     true = shown first with a "Featured" label.
   ===================================================================== */

/**
 * @typedef {Object} Demo
 * @property {string} id
 * @property {string} title
 * @property {string} category
 * @property {string} description
 * @property {string[]} features
 * @property {string} videoUrl
 * @property {string} posterUrl
 * @property {string} [liveUrl]
 * @property {string[]} tags
 * @property {boolean} featured
 */

/** @type {Demo[]} */
export const demos = [
  {
    id: 'restaurant-qr',
    title: 'Restaurant QR Menu & Ordering',
    category: 'Restaurants',
    description: 'Guests scan a QR code at the table, order from their phone, and the kitchen sees it on screen.',
    features: ['QR scan menu', 'Table ordering', 'Kitchen order screen', 'Bill summary'],
    videoUrl: '/demos/restaurant-qr.mp4',
    posterUrl: '',
    tags: ['QR Menu', 'Ordering'],
    featured: true,
  },
  {
    id: 'salon-booking',
    title: 'Salon Booking System',
    category: 'Salon',
    description: 'Clients book online, staff see their day, and reminders go out on WhatsApp.',
    features: ['Online booking', 'Staff schedule', 'WhatsApp reminder', 'Customer history'],
    videoUrl: '/demos/salon-booking.mp4',
    posterUrl: '',
    tags: ['Booking', 'WhatsApp'],
    featured: false,
  },
  {
    id: 'clinic-booking',
    title: 'Clinic Appointment System',
    category: 'Clinics',
    description: 'Appointments, patient records and the daily schedule together in one place.',
    features: ['Appointment booking', 'Patient records', 'Reminder messages', 'Daily schedule'],
    videoUrl: '/demos/clinic-booking.mp4',
    posterUrl: '',
    tags: ['Appointments', 'Records'],
    featured: false,
  },
  {
    id: 'gym-system',
    title: 'Gym Membership System',
    category: 'Gyms',
    description: 'Track members, fees and attendance, and know whose plan is about to expire.',
    features: ['Member plans', 'Fee tracking', 'Attendance', 'Expiry alerts'],
    videoUrl: '/demos/gym-system.mp4',
    posterUrl: '',
    tags: ['Membership', 'Fees'],
    featured: false,
  },
  {
    id: 'whatsapp-chatbot',
    title: 'WhatsApp AI Chatbot',
    category: 'AI Automation',
    description: 'Answers customers on WhatsApp, takes orders, and passes the chat to you when needed.',
    features: ['Instant replies', 'Lead capture', 'Order taking', 'Human handover'],
    videoUrl: '/demos/whatsapp-chatbot.mp4',
    posterUrl: '',
    tags: ['AI', 'WhatsApp'],
    featured: false,
  },
  {
    id: 'pos-erp',
    title: 'POS & Inventory ERP',
    category: 'Retail',
    description: 'Billing, stock and customer accounts for shops that sell on cash and credit.',
    features: ['Billing', 'Stock', 'Customer ledger', 'Partial payments', 'Reports'],
    videoUrl: '/demos/pos-erp.mp4',
    posterUrl: '',
    tags: ['POS', 'Inventory'],
    featured: false,
  },
];
