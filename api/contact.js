const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method not allowed.' });
  }

  try {
    const { name, email, subject, company, type, message, submittedAt, userAgent } = req.body || {};

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please provide your name, email, subject, and message.' });
    }

    const toEmail = process.env.CONTACT_EMAIL || 'shibishetty2@gmail.com';
    const formattedMessage = [
      'New portfolio contact form submission',
      '',
      `Sender Name: ${name}`,
      `Sender Email: ${email}`,
      `Subject: ${subject}`,
      `Company / Organisation: ${company || 'Not provided'}`,
      `Type: ${type || 'Not provided'}`,
      `Submitted At: ${submittedAt || new Date().toISOString()}`,
      `User Agent: ${userAgent || 'Not provided'}`,
      '',
      'Message:',
      message
    ].join('\n');

    const response = await resend.emails.send({
      from: `Portfolio Contact <onboarding@resend.dev>`,
      to: [toEmail],
      subject: `[Portfolio] ${subject}`,
      text: formattedMessage
    });

    if (response.error) {
      throw new Error(response.error.message || 'Email delivery failed.');
    }

    return res.status(200).json({ success: true, message: 'Message sent successfully.' });
  } catch (error) {
    console.error('Contact handler error:', error);
    return res.status(500).json({ message: 'Unable to send message right now.' });
  }
}
