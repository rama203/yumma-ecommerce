import formData from "form-data";
import Mailgun from "mailgun.js";


const mailgun = new Mailgun(formData);
const mg = mailgun.client({
  username: "api",
  key: '5bb33252-101f1663',      // ta clé API Mailgun dans .env
  url: "https://api.eu.mailgun.net",
});

export async function sendMail(req, res) {
  const { to, subject, text } = req.body;

  if (!to || !subject || !text) {
    return res.status(400).json({ message: "Champs manquants : to, subject, text requis" });
  }

  try {
    const response = await mg.messages.create(process.env.MAILGUN_DOMAIN, {
      from: 'yummastore <contact@yummastore.com>',
      to:'rahmatoulayedia99@gmail.com',
      subject: 'Test Mailgun EU',
      text: 'bonjour depuis mailgun'
    });
    res.status(200).json({ message: "Email envoyé", id: response.id });
  } catch (error) {
    res.status(500).json({ message: "Erreur envoi mail", error: error.message });
  }
}