// src/shared/utils/emailService.js
const nodemailer = require('nodemailer');
const config = require('../../config');
const logger = require('../../config/logger');

const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: config.smtp.port,
  secure: config.smtp.port === 465,
  auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
});

const SUBJECTS = {
  EMAIL_VERIFY: 'Kode verifikasi email',
  PASSWORD_RESET: 'Kode reset password',
  TWO_FACTOR: 'Kode verifikasi login',
  PIN_SETUP: 'Kode pembuatan PIN',
  PIN_RESET: 'Kode reset PIN',
};

const emailService = {
  async sendOtp({ to, username, otp, purpose }) {
    // Dev tanpa SMTP: tampilkan OTP di log saja
    if (!config.smtp.host) {
      logger.warn({ to, purpose, otp }, '[DEV] SMTP belum diset, OTP tidak dikirim');
      return;
    }
    await transporter.sendMail({
      from: config.smtp.from,
      to,
      subject: SUBJECTS[purpose] || 'Kode OTP',
      text:
        `Halo ${username},\n\nKode OTP kamu: ${otp}\n` +
        `Berlaku ${config.otp.expiresMinutes} menit. Jangan bagikan kode ini ke siapa pun.`,
    });
  },
};

module.exports = emailService;
