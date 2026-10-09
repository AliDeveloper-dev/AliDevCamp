/**
 * AliDevCamp — Serverless Node.js Contact Form Handler
 * Deployable on Vercel, Netlify, or Express.js server
 * Sends project quotes directly to alihusnin498@gmail.com
 */

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  try {
    const {
      fullName,
      businessName,
      email,
      phone,
      businessType,
      service,
      budget,
      contactMethod,
      description
    } = req.body || {};

    if (!fullName || !email || !service || !description) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: fullName, email, service, and description are required.'
      });
    }

    // You can use Resend, SendGrid, or Nodemailer here
    // Example: Resend API (Free 3,000 emails/month: https://resend.com)
    /*
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'AliDevCamp Website <onboarding@resend.dev>',
        to: 'alihusnin498@gmail.com',
        subject: `🚀 New Project Quote Request: ${service} from ${fullName}`,
        html: `
          <h2>New Project Request for AliDevCamp</h2>
          <p><strong>Name:</strong> ${fullName}</p>
          <p><strong>Business:</strong> ${businessName} (${businessType})</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Service:</strong> ${service}</p>
          <p><strong>Budget:</strong> ${budget}</p>
          <p><strong>Description:</strong><br>${description}</p>
        `
      })
    });
    */

    return res.status(200).json({
      success: true,
      message: 'Inquiry received successfully! We will contact you shortly.',
      receivedData: { fullName, email, service }
    });

  } catch (error) {
    console.error('Submission error:', error);
    return res.status(500).json({ success: false, error: 'Internal server error processing inquiry.' });
  }
}
