require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  requireTLS: true,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  connectionTimeout: 60000,
  greetingTimeout: 60000,
  socketTimeout: 60000,

  tls: {
    rejectUnauthorized: false,
  },
});

const verifyEmailConfig = async () => {
  try {
    console.log(
      "Testing email connection..."
    );

    console.log(
      "EMAIL_USER:",
      process.env.EMAIL_USER
    );

    const success =
      await transporter.verify();

    console.log(
      "✅ Email Service Ready",
      success
    );

    return true;
  } catch (error) {
    console.error(
      "❌ Email Configuration Error"
    );

    console.error(
      "Message:",
      error.message
    );

    console.error(
      "Code:",
      error.code
    );

    console.error(error);

    return false;
  }
};

const sendEmail =
  async ({
    to,
    subject,
    html,
  }) => {
    try {
      const mailOptions = {
        from: `"Brand Monitor AI" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
      };

      const info =
        await transporter.sendMail(
          mailOptions
        );

      console.log(
        "📧 Email Sent:",
        info.messageId
      );

      return {
        success: true,
        messageId:
          info.messageId,
      };
    } catch (error) {
      console.error(
        "Email Error:",
        error.message
      );

      return {
        success: false,
        error:
          error.message,
      };
    }
  };

const sendTestEmail =
  async (email) => {
    return await sendEmail({
      to: email,
      subject:
        "Brand Monitor AI Test Email",
      html: `
        <div style="font-family:Arial;padding:20px;">
          <h2>
            Email Service Working
          </h2>

          <p>
            Your Brand Monitor AI email alerts are configured successfully.
          </p>

          <p>
            This is a test email.
          </p>
        </div>
      `,
    });
  };

const sendRiskAlert =
  async ({
    email,
    keyword,
    riskLevel,
    title,
  }) => {
    const html = `
      <div style="font-family:Arial;padding:20px;">
        <h2 style="color:#dc2626;">
          🚨 High Risk Brand Alert
        </h2>

        <p>
          A potentially harmful mention has been detected.
        </p>

        <hr />

        <p>
          <strong>Brand:</strong>
          ${keyword}
        </p>

        <p>
          <strong>Risk Level:</strong>
          ${riskLevel}
        </p>

        <p>
          <strong>Article:</strong>
          ${title}
        </p>

        <hr />

        <p>
          Please review this mention immediately.
        </p>
      </div>
    `;

    return await sendEmail({
      to: email,
      subject:
        `🚨 ${keyword} Risk Alert`,
      html,
    });
  };

const sendWeeklyReport =
  async ({
    email,
    keyword,
    totalMentions,
    positiveMentions,
    negativeMentions,
    summary,
  }) => {
    const html = `
      <div style="font-family:Arial;padding:20px;">
        <h2>
          📊 Weekly Brand Report
        </h2>

        <hr />

        <p>
          <strong>Brand:</strong>
          ${keyword}
        </p>

        <p>
          <strong>Total Mentions:</strong>
          ${totalMentions}
        </p>

        <p>
          <strong>Positive:</strong>
          ${positiveMentions}
        </p>

        <p>
          <strong>Negative:</strong>
          ${negativeMentions}
        </p>

        <hr />

        <h3>
          Executive Summary
        </h3>

        <p>
          ${summary}
        </p>
      </div>
    `;

    return await sendEmail({
      to: email,
      subject:
        `📊 Weekly Report - ${keyword}`,
      html,
    });
  };

const sendAdminNotification =
  async ({
    email,
    subject,
    message,
  }) => {
    const html = `
      <div style="font-family:Arial;padding:20px;">
        <h2>
          Admin Notification
        </h2>

        <p>
          ${message}
        </p>
      </div>
    `;

    return await sendEmail({
      to: email,
      subject,
      html,
    });
  };

module.exports = {
  verifyEmailConfig,
  sendEmail,
  sendTestEmail,
  sendRiskAlert,
  sendWeeklyReport,
  sendAdminNotification,
};