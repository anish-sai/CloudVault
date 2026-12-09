import nodemailer from "nodemailer";
import { config } from "../config/config.js";

const transporter = nodemailer.createTransport({
    host: config.EMAIL.HOST,
    port: config.EMAIL.PORT,
    secure: config.EMAIL.PORT === 465,
    auth: {
        user: config.EMAIL.USER,
        pass: config.EMAIL.PASS,
    },
});

export const sendVerificationOtpEmail = async (toEmail, name, otp) => {
    await transporter.sendMail({
        from: config.EMAIL.FROM,
        to: toEmail,
        subject: "CloudVault — Verify your email address",
        text: `Hi ${name},\n\nYour CloudVault verification code is: ${otp}\n\nThis code expires in 10 minutes.\n`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0b0b0b; color: #ffffff; border-radius: 12px;">
            <h2 style="margin: 0 0 12px;">Verify your CloudVault account</h2>
            <p style="color: #a3a3a3; font-size: 14px;">Hi ${name}, use the 6-digit code below to verify your email. It expires in 10 minutes.</p>
            <div style="margin: 24px 0; padding: 16px; background: #171717; border-radius: 8px; text-align: center; font-size: 28px; font-weight: bold; letter-spacing: 8px;">
              ${otp}
            </div>
            <p style="color: #737373; font-size: 12px;">If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
    });
};