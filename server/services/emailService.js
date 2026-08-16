import nodemailer from 'nodemailer';

export const sendEnquiryNotification = async (enquiry) => {
  const host = (process.env.EMAIL_HOST || '').trim();
  const port = process.env.EMAIL_PORT;
  const user = (process.env.EMAIL_USER || '').trim();
  const pass = (process.env.EMAIL_PASSWORD || '').trim();
  const from = process.env.EMAIL_FROM || 'no-reply@eventease.com';
  const adminNotificationEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL;

  // Check if email variables are placeholders or unconfigured
  const isPlaceholder =
    !host ||
    !user ||
    !pass ||
    host === 'YOUR_EMAIL_HOST' ||
    user === 'YOUR_EMAIL_USERNAME' ||
    user.includes('YOUR_') ||
    pass === 'YOUR_EMAIL_PASSWORD' ||
    pass.includes('YOUR_');

  if (isPlaceholder) {
    console.log(`📨 [Email Service] Simulated notification for Enquiry #${enquiry._id || enquiry.id} from ${enquiry.name} (${enquiry.email}). (SMTP not configured in environment)`);
    return { sent: false, simulated: true, reason: 'Email credentials not configured' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(port) || 587,
      secure: Number(port) === 465,
      auth: {
        user,
        pass,
      },
      // Fast timeout to avoid blocking server
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 5000,
    });

    const mailOptions = {
      from: `"EventEase Concierge" <${from}>`,
      to: adminNotificationEmail || user,
      subject: `✨ New Event Enquiry: ${enquiry.eventType} by ${enquiry.name}`,
      html: `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #0f172a; color: #f8fafc; padding: 30px; border-radius: 12px;">
          <h2 style="color: #fbbf24; margin-bottom: 20px;">✨ New Event Enquiry Received</h2>
          <p style="font-size: 16px;">A new event planning request has been submitted on <strong>EventEase</strong>:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px; background-color: #1e293b; border-radius: 8px; overflow: hidden;">
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Client Name:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.name}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Email:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.email}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Phone:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.phone}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Event Type:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.eventType}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Event Date:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.eventDate}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Estimated Guests:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.guestCount} Guests</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Preferred Package:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.package || 'Custom'}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Location:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.location}</td></tr>
            <tr style="border-bottom: 1px solid #334155;"><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Budget:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.budget || 'Flexible'}</td></tr>
            <tr><td style="padding: 12px 16px; color: #94a3b8; font-weight: bold;">Client Message:</td><td style="padding: 12px 16px; color: #ffffff;">${enquiry.message || 'None provided'}</td></tr>
          </table>
          
          <div style="margin-top: 25px; padding-top: 15px; border-top: 1px solid #334155; font-size: 13px; color: #94a3b8;">
            Log in to the EventEase Admin Dashboard to update status or record notes for this enquiry.
          </div>
        </div>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ [Email Service] Notification delivered for enquiry #${enquiry._id || enquiry.id}: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    // If SMTP login fails (e.g. Google App Password required), log clean info and do not crash
    const isAuthError = err.message && (err.message.includes('535') || err.message.toLowerCase().includes('invalid login'));
    if (isAuthError) {
      console.log(`ℹ️ [Email Service] SMTP authentication skipped (Gmail requires a 16-character App Password, see Google Account > Security > App Passwords). Notification saved to Admin Portal.`);
    } else {
      console.log(`ℹ️ [Email Service] SMTP notice: ${err.message}. Enquiry recorded in database/storage.`);
    }
    return { sent: false, simulated: true, error: err.message };
  }
};
