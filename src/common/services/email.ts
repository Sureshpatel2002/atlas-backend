import nodemailer from 'nodemailer';
import { config } from '@/config';
import { logger } from '@/common/utils/logger';
import { emailSentTotal } from '@/common/utils/metrics';

export interface EmailOptions {
  to: string | string[];
  subject: string;
  template?: string;
  data?: Record<string, any>;
  html?: string;
  text?: string;
  attachments?: Array<{
    filename: string;
    content: string | Buffer;
    contentType?: string;
  }>;
}

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
      tls: {
        rejectUnauthorized: false, // For development with self-signed certificates
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      const mailOptions: nodemailer.SendMailOptions = {
        from: config.smtp.fromEmail,
        to: Array.isArray(options.to) ? options.to.join(',') : options.to,
        subject: options.subject,
        html: options.html || this.renderTemplate(options.template || 'default', options.data || {}),
        text: options.text || this.renderTextTemplate(options.template || 'default', options.data || {}),
        attachments: options.attachments,
      };

      const result = await this.transporter.sendMail(mailOptions);
      
      logger.info('Email sent successfully', {
        messageId: result.messageId,
        to: options.to,
        subject: options.subject,
      });

      // Record metrics
      try {
        emailSentTotal.inc({ 
          template: options.template || 'default', 
          status: 'success' 
        });
      } catch (metricsError) {
        logger.error('Failed to record email metrics:', metricsError);
      }

    } catch (error) {
      logger.error('Failed to send email:', error);
      
      // Record metrics
      try {
        emailSentTotal.inc({ 
          template: options.template || 'default', 
          status: 'failed' 
        });
      } catch (metricsError) {
        logger.error('Failed to record email metrics:', metricsError);
      }
      
      throw error;
    }
  }

  private renderTemplate(template: string, data: Record<string, any>): string {
    switch (template) {
      case 'email-verification':
        return this.renderEmailVerificationTemplate(data);
      case 'password-reset':
        return this.renderPasswordResetTemplate(data);
      case 'welcome':
        return this.renderWelcomeTemplate(data);
      case 'booking-confirmation':
        return this.renderBookingConfirmationTemplate(data);
      case 'new-message':
        return this.renderNewMessageTemplate(data);
      case 'listing-approved':
        return this.renderListingApprovedTemplate(data);
      case 'listing-rejected':
        return this.renderListingRejectedTemplate(data);
      default:
        return this.renderDefaultTemplate(data);
    }
  }

  private renderTextTemplate(template: string, data: Record<string, any>): string {
    switch (template) {
      case 'email-verification':
        return `Hi ${data.name},\n\nPlease verify your email by clicking this link: ${data.verificationUrl}\n\nBest regards,\nThe Atlas Team`;
      case 'password-reset':
        return `Hi ${data.name},\n\nReset your password by clicking this link: ${data.resetUrl}\n\nBest regards,\nThe Atlas Team`;
      case 'welcome':
        return `Welcome to Atlas, ${data.name}!\n\nWe're excited to have you on board.\n\nBest regards,\nThe Atlas Team`;
      default:
        return `Hi ${data.name || 'there'},\n\nThank you for using Atlas.\n\nBest regards,\nThe Atlas Team`;
    }
  }

  private renderEmailVerificationTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Verify Your Email</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 5px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Atlas Business Directory</h1>
            </div>
            <div class="content">
              <h2>Verify Your Email</h2>
              <p>Hi ${data.name},</p>
              <p>Welcome to Atlas! Please verify your email address by clicking the button below:</p>
              <p style="text-align: center;">
                <a href="${data.verificationUrl}" class="button">Verify Email</a>
              </p>
              <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
              <p>${data.verificationUrl}</p>
              <p>This link will expire in 7 days.</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderPasswordResetTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Reset Your Password</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #DC2626; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .button { display: inline-block; padding: 12px 24px; background: #DC2626; color: white; text-decoration: none; border-radius: 5px; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Atlas Business Directory</h1>
            </div>
            <div class="content">
              <h2>Reset Your Password</h2>
              <p>Hi ${data.name},</p>
              <p>You requested to reset your password. Click the button below to create a new password:</p>
              <p style="text-align: center;">
                <a href="${data.resetUrl}" class="button">Reset Password</a>
              </p>
              <p>If you didn't request this, you can safely ignore this email.</p>
              <p>This link will expire in 24 hours.</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderWelcomeTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Welcome to Atlas</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #059669; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Atlas!</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.name},</h2>
              <p>Welcome to Atlas Business Directory! We're excited to have you on board.</p>
              <p>Start exploring businesses in your area or list your own business to get started.</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderBookingConfirmationTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Booking Confirmation</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #059669; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Booking Confirmed</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.customerName},</h2>
              <p>Your booking with ${data.businessName} has been confirmed!</p>
              <p><strong>Date:</strong> ${data.bookingDate}</p>
              <p><strong>Time:</strong> ${data.bookingTime}</p>
              <p>We'll see you there!</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderNewMessageTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>New Message</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #3B82F6; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New Message</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.recipientName},</h2>
              <p>You have a new message from ${data.senderName} regarding ${data.listingTitle}.</p>
              <p><strong>Message:</strong></p>
              <p style="background: white; padding: 15px; border-left: 4px solid #3B82F6;">${data.message}</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderListingApprovedTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Listing Approved</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #059669; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Listing Approved!</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.businessName},</h2>
              <p>Great news! Your listing "${data.listingTitle}" has been approved and is now live on Atlas.</p>
              <p>Customers can now find and contact your business.</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderListingRejectedTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Listing Update</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #DC2626; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Listing Update</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.businessName},</h2>
              <p>Your listing "${data.listingTitle}" requires some updates before it can be published.</p>
              <p><strong>Reason:</strong> ${data.reason}</p>
              <p>Please review and update your listing accordingly.</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private renderDefaultTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Atlas Business Directory</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Atlas Business Directory</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.name || 'there'},</h2>
              <p>Thank you for using Atlas Business Directory.</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 Atlas Business Directory. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      return true;
    } catch (error) {
      logger.error('Email service connection failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();
