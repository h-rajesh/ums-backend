const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

exports.sendResetEmail = (to, link) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to,
    subject: 'Password Reset - UMS',
    html: `<p>Click <a href="${link}">here</a> to reset your password. The link expires in 1 hour.</p>`
  };
  return transporter.sendMail(mailOptions);
};
