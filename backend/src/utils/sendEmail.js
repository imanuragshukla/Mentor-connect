const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  try {
    // Determine transporter based on env vars, fallback to Ethereal or just logging
    let transporter;

    if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD) {
      transporter = nodemailer.createTransport({
        service: 'gmail', // or other service configured in env
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    } else {
      // Fallback: log to console if no SMTP configured
      console.log('----------------------------------------------------');
      console.log(`[EMAIL MOCK] To: ${options.email}`);
      console.log(`[EMAIL MOCK] Subject: ${options.subject}`);
      console.log(`[EMAIL MOCK] Body: ${options.message}`);
      console.log('----------------------------------------------------');
      return;
    }

    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@mentorconnect.com',
      to: options.email,
      subject: options.subject,
      text: options.message,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Message sent: %s', info.messageId);
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

module.exports = sendEmail;
