const sgMail = require('@sendgrid/mail');
require('dotenv').config();

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

module.exports = (to, subject, text) => {
  if (!process.env.SENDGRID_API_KEY) return;
  const msg = { to, from: 'your@email.com', subject, text };
  sgMail.send(msg).catch(console.error);
};