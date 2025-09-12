import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';
import { db } from './db';
import { 
  emailAccounts, emailMessages, emailTemplates, emailAuditLog,
  reportEmailTemplates, reportDistributionLists, reportEmailSchedules, 
  reportEmailDeliveries, emailDeliveryTracking, recipientPreferences,
  users, roles, organizations, franchises, districts, branches,
  reportInstances, reportTemplates
} from '@shared/schema';
import { eq, and, desc, or, inArray, gte, lte, sql } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// Initialize SendGrid
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

export interface EmailConfig {
  from: string;
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  text?: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType?: string;
  }>;
  templateId?: string;
  variables?: Record<string, any>;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  entityType?: string;
  entityId?: string;
}

export interface StaffEmailData {
  staffName: string;
  staffId: string;
  email: string;
  role: string;
  franchise: string;
  district: string;
  branch: string;
  temporaryPassword: string;
  loginUrl: string;
  supportContact: string;
  language?: 'english' | 'hindi' | 'malayalam' | 'tamil';
}

export interface ReportEmailData {
  reportInstanceId: string;
  reportType: string;
  reportTitle: string;
  recipientEmail: string;
  recipientName: string;
  recipientRole: string;
  organizationId?: string;
  franchiseId?: string;
  reportData: {
    executiveSummary?: string;
    keyMetrics: Array<{ name: string; value: number | string; trend?: 'up' | 'down' | 'stable' }>;
    insights: string[];
    recommendations: string[];
    charts?: Array<{ title: string; url: string; type: string }>;
    alerts?: Array<{ type: 'critical' | 'warning' | 'info'; message: string }>;
  };
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType: string;
  }>;
}

export interface EmailTemplateData {
  templateId: string;
  name: string;
  type: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
  variables: string[];
  targetAudience: string;
  reportCategory: string;
}

export interface DistributionListData {
  name: string;
  description?: string;
  reportType: string;
  targetRoles: string[];
  geographicScope: string;
  organizationId?: string;
  franchiseId?: string;
  districtId?: string;
  branchId?: string;
  emailAddresses?: string[];
}

export interface EmailScheduleData {
  name: string;
  reportType: string;
  reportTemplateId: string;
  emailTemplateId: string;
  distributionListId: string;
  frequency: string;
  cronExpression?: string;
  timezone: string;
  filterCriteria?: any;
  deliveryOptions?: {
    sendAtBusinessHours?: boolean;
    retryAttempts?: number;
    attachReport?: boolean;
    embedCharts?: boolean;
    includeExecutiveSummary?: boolean;
  };
}

export interface EmailTrackingData {
  deliveryId: string;
  trackingType: string;
  trackingData?: {
    url?: string;
    linkType?: string;
    userAgent?: string;
    ipAddress?: string;
    location?: string;
    deviceType?: string;
  };
}

export class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  constructor() {
    this.initializeTransporter();
  }

  private async initializeTransporter() {
    // For development, use Ethereal Email for testing
    if (process.env.NODE_ENV === 'development' && !process.env.SENDGRID_API_KEY) {
      try {
        const testAccount = await nodemailer.createTestAccount();
        this.transporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
        console.log('Development email transporter initialized with Ethereal Email');
      } catch (error) {
        console.warn('Failed to create test email account:', error);
      }
    }
  }

  /**
   * Send email using SendGrid for production or Nodemailer for development
   */
  async sendEmail(config: EmailConfig): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      let messageId: string;

      if (process.env.SENDGRID_API_KEY) {
        // Use SendGrid for production
        const msg: any = {
          to: Array.isArray(config.to) ? config.to : [config.to],
          from: config.from,
          subject: config.subject,
          ...(config.text && { text: config.text }),
          ...(config.html && { html: config.html }),
          ...(config.cc && { cc: config.cc }),
          ...(config.bcc && { bcc: config.bcc }),
          ...(config.attachments && {
            attachments: config.attachments.map(att => ({
              filename: att.filename,
              content: att.content.toString(),
              type: att.contentType,
            }))
          }),
        };

        const response = await sgMail.send(msg);
        messageId = response[0].headers['x-message-id'] || `sg_${Date.now()}`;
      } else if (this.transporter) {
        // Use Nodemailer for development
        const info = await this.transporter.sendMail({
          from: config.from,
          to: config.to,
          cc: config.cc,
          bcc: config.bcc,
          subject: config.subject,
          text: config.text,
          html: config.html,
          attachments: config.attachments,
        });
        messageId = info.messageId;
        console.log('Development email sent:', nodemailer.getTestMessageUrl(info));
      } else {
        throw new Error('No email service configured');
      }

      // Log the email to database
      await this.logEmailMessage({
        messageId,
        subject: config.subject,
        fromAddress: config.from,
        toAddresses: Array.isArray(config.to) ? config.to : [config.to],
        ccAddresses: Array.isArray(config.cc) ? config.cc : config.cc ? [config.cc] : [],
        bccAddresses: Array.isArray(config.bcc) ? config.bcc : config.bcc ? [config.bcc] : [],
        body: config.text,
        htmlBody: config.html,
        direction: 'outbound',
        priority: config.priority || 'normal',
        entityType: config.entityType,
        entityId: config.entityId,
        sentAt: new Date(),
      });

      return { success: true, messageId };
    } catch (error) {
      console.error('Email sending failed:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Create automatic staff email account for new employees
   */
  async createStaffEmail(staffData: StaffEmailData): Promise<{ success: boolean; emailAddress?: string; error?: string }> {
    try {
      // Generate staff email address
      const emailAddress = this.generateStaffEmailAddress(staffData.staffName, staffData.franchise);
      
      // Create email account record
      await db.insert(emailAccounts).values({
        userId: staffData.staffId,
        emailAddress,
        displayName: staffData.staffName,
        accountType: 'system',
        isActive: true,
      });

      // Send welcome email with login credentials
      const welcomeEmailResult = await this.sendStaffWelcomeEmail({
        ...staffData,
        email: emailAddress,
      });

      if (!welcomeEmailResult.success) {
        throw new Error(`Failed to send welcome email: ${welcomeEmailResult.error}`);
      }

      return { success: true, emailAddress };
    } catch (error) {
      console.error('Staff email creation failed:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Send staff welcome email in appropriate language
   */
  async sendStaffWelcomeEmail(staffData: StaffEmailData): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const templates = this.getStaffWelcomeTemplates();
    const language = staffData.language || 'english';
    const template = templates[language];

    const emailConfig: EmailConfig = {
      from: 'noreply@primacycare.in',
      to: staffData.email,
      subject: template.subject.replace('{{staffName}}', staffData.staffName),
      html: this.replaceVariables(template.html, staffData),
      text: this.replaceVariables(template.text, staffData),
      priority: 'high',
      entityType: 'staff',
      entityId: staffData.staffId,
    };

    return this.sendEmail(emailConfig);
  }

  /**
   * Send family notification emails for care updates
   */
  async sendFamilyNotification(familyEmails: string[], clientName: string, updateType: string, details: string, language: string = 'english'): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const templates = this.getFamilyNotificationTemplates();
    const availableLanguages = ['english', 'hindi', 'malayalam', 'tamil'] as const;
    const availableTypes = ['care_update', 'emergency'] as const;
    
    const selectedLanguage = availableLanguages.includes(language as any) ? language : 'english';
    const selectedType = availableTypes.includes(updateType as any) ? updateType : 'care_update';
    
    const languageTemplates = templates[selectedLanguage as keyof typeof templates] || templates.english;
    const template = languageTemplates[selectedType as keyof typeof languageTemplates] || templates.english.care_update;

    if (!template) {
      return { success: false, error: 'Template not found for notification type' };
    }

    const emailConfig: EmailConfig = {
      from: 'care-updates@primacycare.in',
      to: familyEmails,
      subject: template.subject.replace('{{clientName}}', clientName),
      html: this.replaceVariables(template.html, { clientName, details, updateType }),
      text: this.replaceVariables(template.text, { clientName, details, updateType }),
      priority: updateType === 'emergency' ? 'urgent' : 'normal',
      entityType: 'client',
    };

    return this.sendEmail(emailConfig);
  }

  /**
   * Send admin portal access notifications
   */
  async sendAdminPortalAccess(adminEmail: string, accessLevel: string, features: string[]): Promise<{ success: boolean; messageId?: string; error?: string }> {
    const emailConfig: EmailConfig = {
      from: 'admin@primacycare.in',
      to: adminEmail,
      subject: 'Admin Portal Access Granted - Primacy Care CMS',
      html: `
        <h2>Admin Portal Access Granted</h2>
        <p>You have been granted <strong>${accessLevel}</strong> access to the Primacy Care Admin Portal.</p>
        <h3>Available Features:</h3>
        <ul>
          ${features.map(feature => `<li>${feature}</li>`).join('')}
        </ul>
        <p><a href="${process.env.APP_URL || 'http://localhost:5000'}/admin">Access Admin Portal</a></p>
        <p>For support, contact: support@primacycare.in</p>
      `,
      priority: 'high',
      entityType: 'admin',
    };

    return this.sendEmail(emailConfig);
  }

  // =================== AUTOMATED REPORT EMAIL DELIVERY SYSTEM ===================

  /**
   * Send automated survey report via email with professional formatting
   */
  async sendReportEmail(reportData: ReportEmailData): Promise<{ success: boolean; messageId?: string; deliveryId?: string; error?: string }> {
    try {
      // Get email template for report type
      const template = await this.getReportEmailTemplate(reportData.reportType, reportData.recipientRole);
      if (!template) {
        throw new Error(`No email template found for report type: ${reportData.reportType}`);
      }

      // Generate personalized email content
      const emailContent = await this.generateReportEmailContent(template, reportData);
      
      // Create tracking pixel URL
      const trackingId = nanoid();
      const trackingPixelUrl = `${process.env.APP_URL || 'http://localhost:5000'}/api/reports/email/track/open/${trackingId}`;
      
      // Enhance HTML content with tracking and professional formatting
      const enhancedHtml = this.enhanceEmailHtml(emailContent.html, trackingPixelUrl, reportData);

      // Setup email configuration
      const emailConfig: EmailConfig = {
        from: this.getReportSenderEmail(reportData.reportType),
        to: reportData.recipientEmail,
        subject: emailContent.subject,
        html: enhancedHtml,
        text: emailContent.text,
        attachments: reportData.attachments,
        priority: this.getEmailPriority(reportData.reportType),
        entityType: 'report',
        entityId: reportData.reportInstanceId,
      };

      // Send email via SendGrid
      const sendResult = await this.sendEmail(emailConfig);
      
      if (sendResult.success) {
        // Create delivery record
        const deliveryId = await this.createDeliveryRecord({
          reportInstanceId: reportData.reportInstanceId,
          emailTemplateId: template.id,
          recipientEmail: reportData.recipientEmail,
          recipientName: reportData.recipientName,
          recipientRole: reportData.recipientRole,
          subject: emailContent.subject,
          htmlContent: enhancedHtml,
          textContent: emailContent.text,
          sendGridMessageId: sendResult.messageId,
          organizationId: reportData.organizationId,
          franchiseId: reportData.franchiseId,
          metadata: {
            reportData: reportData.reportData,
            trackingId,
            attachments: reportData.attachments?.map(a => a.filename) || []
          }
        });

        return { 
          success: true, 
          messageId: sendResult.messageId, 
          deliveryId 
        };
      } else {
        throw new Error(sendResult.error);
      }
    } catch (error) {
      console.error('Report email delivery failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Send batch of report emails to distribution list
   */
  async sendBatchReportEmails(
    reportInstanceId: string, 
    distributionListId: string, 
    scheduleId?: string
  ): Promise<{ 
    success: boolean; 
    totalSent: number; 
    totalFailed: number; 
    deliveryIds: string[]; 
    errors: string[] 
  }> {
    try {
      // Get distribution list recipients
      const recipients = await this.getDistributionListRecipients(distributionListId);
      
      // Get report instance data
      const reportInstance = await this.getReportInstance(reportInstanceId);
      if (!reportInstance) {
        throw new Error(`Report instance not found: ${reportInstanceId}`);
      }

      const results = {
        totalSent: 0,
        totalFailed: 0,
        deliveryIds: [] as string[],
        errors: [] as string[]
      };

      // Send emails in batches to avoid overwhelming SendGrid
      const batchSize = 10;
      for (let i = 0; i < recipients.length; i += batchSize) {
        const batch = recipients.slice(i, i + batchSize);
        
        await Promise.all(batch.map(async (recipient) => {
          try {
            const reportData: ReportEmailData = {
              reportInstanceId: reportInstance.id,
              reportType: reportInstance.metadata?.reportType || 'executive_summary',
              reportTitle: reportInstance.name,
              recipientEmail: recipient.email,
              recipientName: recipient.name,
              recipientRole: recipient.role,
              organizationId: recipient.organizationId,
              franchiseId: recipient.franchiseId,
              reportData: this.extractReportData(reportInstance)
            };

            const result = await this.sendReportEmail(reportData);
            
            if (result.success && result.deliveryId) {
              results.totalSent++;
              results.deliveryIds.push(result.deliveryId);
            } else {
              results.totalFailed++;
              results.errors.push(`${recipient.email}: ${result.error}`);
            }
          } catch (error) {
            results.totalFailed++;
            results.errors.push(`${recipient.email}: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }));

        // Add delay between batches
        if (i + batchSize < recipients.length) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      return {
        success: true,
        ...results
      };
    } catch (error) {
      console.error('Batch report email delivery failed:', error);
      return {
        success: false,
        totalSent: 0,
        totalFailed: 0,
        deliveryIds: [],
        errors: [error instanceof Error ? error.message : 'Unknown error']
      };
    }
  }

  /**
   * Create or update report email template
   */
  async createReportEmailTemplate(templateData: EmailTemplateData): Promise<{ success: boolean; templateId?: string; error?: string }> {
    try {
      const [template] = await db.insert(reportEmailTemplates).values({
        name: templateData.name,
        type: templateData.type,
        subject: templateData.subject,
        htmlBody: templateData.htmlBody,
        textBody: templateData.textBody,
        variables: templateData.variables,
        targetAudience: templateData.targetAudience,
        reportCategory: templateData.reportCategory,
        isActive: true
      }).returning();

      return { success: true, templateId: template.id };
    } catch (error) {
      console.error('Failed to create report email template:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Create distribution list for automated report delivery
   */
  async createDistributionList(listData: DistributionListData, createdBy: string): Promise<{ success: boolean; listId?: string; error?: string }> {
    try {
      const [distributionList] = await db.insert(reportDistributionLists).values({
        name: listData.name,
        description: listData.description,
        reportType: listData.reportType,
        targetRoles: listData.targetRoles,
        geographicScope: listData.geographicScope,
        organizationId: listData.organizationId,
        franchiseId: listData.franchiseId,
        districtId: listData.districtId,
        branchId: listData.branchId,
        emailAddresses: listData.emailAddresses || [],
        isActive: true,
        createdBy,
        updatedBy: createdBy
      }).returning();

      return { success: true, listId: distributionList.id };
    } catch (error) {
      console.error('Failed to create distribution list:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Schedule automated report email delivery
   */
  async scheduleReportEmail(scheduleData: EmailScheduleData, createdBy: string): Promise<{ success: boolean; scheduleId?: string; error?: string }> {
    try {
      // Calculate next run time based on frequency
      const nextRunAt = this.calculateNextRunTime(scheduleData.frequency, scheduleData.timezone);

      const [schedule] = await db.insert(reportEmailSchedules).values({
        name: scheduleData.name,
        reportType: scheduleData.reportType,
        reportTemplateId: scheduleData.reportTemplateId,
        emailTemplateId: scheduleData.emailTemplateId,
        distributionListId: scheduleData.distributionListId,
        frequency: scheduleData.frequency,
        cronExpression: scheduleData.cronExpression,
        timezone: scheduleData.timezone,
        nextRunAt,
        filterCriteria: scheduleData.filterCriteria,
        deliveryOptions: scheduleData.deliveryOptions,
        isActive: true,
        createdBy,
        updatedBy: createdBy
      }).returning();

      return { success: true, scheduleId: schedule.id };
    } catch (error) {
      console.error('Failed to schedule report email:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  /**
   * Track email engagement (opens, clicks, etc.)
   */
  async trackEmailEngagement(trackingData: EmailTrackingData): Promise<{ success: boolean; error?: string }> {
    try {
      await db.insert(emailDeliveryTracking).values({
        deliveryId: trackingData.deliveryId,
        trackingType: trackingData.trackingType,
        trackingData: trackingData.trackingData,
        userAgent: trackingData.trackingData?.userAgent,
        ipAddress: trackingData.trackingData?.ipAddress
      });

      // Update delivery status based on tracking type
      if (trackingData.trackingType === 'open') {
        await db.update(reportEmailDeliveries)
          .set({ status: 'delivered' })
          .where(eq(reportEmailDeliveries.id, trackingData.deliveryId));
      }

      return { success: true };
    } catch (error) {
      console.error('Failed to track email engagement:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }

  // =================== HELPER METHODS FOR REPORT EMAIL SYSTEM ===================

  /**
   * Get appropriate email template for report type and recipient role
   */
  private async getReportEmailTemplate(reportType: string, recipientRole: string): Promise<any | null> {
    try {
      const [template] = await db.select()
        .from(reportEmailTemplates)
        .where(and(
          eq(reportEmailTemplates.type, reportType),
          eq(reportEmailTemplates.targetAudience, this.mapRoleToAudience(recipientRole)),
          eq(reportEmailTemplates.isActive, true)
        ))
        .limit(1);

      return template || await this.getDefaultReportTemplate(reportType);
    } catch (error) {
      console.error('Failed to get report email template:', error);
      return null;
    }
  }

  /**
   * Generate personalized email content from template and report data
   */
  private async generateReportEmailContent(template: any, reportData: ReportEmailData): Promise<{ subject: string; html: string; text: string }> {
    const variables = {
      recipientName: reportData.recipientName,
      reportTitle: reportData.reportTitle,
      reportType: reportData.reportType,
      executiveSummary: reportData.reportData.executiveSummary || 'Executive summary will be available in the full report.',
      keyMetrics: this.formatKeyMetrics(reportData.reportData.keyMetrics),
      insights: this.formatInsights(reportData.reportData.insights),
      recommendations: this.formatRecommendations(reportData.reportData.recommendations),
      criticalAlerts: this.formatAlerts(reportData.reportData.alerts),
      reportUrl: `${process.env.APP_URL || 'http://localhost:5000'}/reports/${reportData.reportInstanceId}`,
      currentDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      organizationName: 'Primacy Care'
    };

    return {
      subject: this.replaceVariables(template.subject, variables),
      html: this.replaceVariables(template.htmlBody, variables),
      text: this.replaceVariables(template.textBody || this.generateTextFromHtml(template.htmlBody), variables)
    };
  }

  /**
   * Enhance HTML email content with tracking, branding, and professional formatting
   */
  private enhanceEmailHtml(htmlContent: string, trackingPixelUrl: string, reportData: ReportEmailData): string {
    // Add professional CSS styling
    const professionalStyles = `
      <style>
        .report-email { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; }
        .logo { font-size: 24px; font-weight: bold; }
        .content { padding: 30px 20px; max-width: 600px; margin: 0 auto; }
        .metric-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 12px 0; }
        .metric-value { font-size: 24px; font-weight: bold; color: #2563eb; }
        .trend-up { color: #059669; }
        .trend-down { color: #dc2626; }
        .alert-critical { background: #fef2f2; border-left: 4px solid #dc2626; padding: 12px; margin: 8px 0; }
        .alert-warning { background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin: 8px 0; }
        .cta-button { background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 16px 0; }
        .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; }
      </style>
    `;

    // Add tracking pixel
    const trackingPixel = `<img src="${trackingPixelUrl}" width="1" height="1" style="display:none;" alt="" />`;

    // Wrap content with professional structure
    const enhancedHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${reportData.reportTitle}</title>
        ${professionalStyles}
      </head>
      <body class="report-email">
        <div class="header">
          <div class="logo">Primacy Care</div>
          <div style="font-size: 14px; margin-top: 8px;">Healthcare Analytics Report</div>
        </div>
        <div class="content">
          ${htmlContent}
          <div style="margin-top: 30px;">
            <a href="${process.env.APP_URL || 'http://localhost:5000'}/reports/${reportData.reportInstanceId}" class="cta-button">View Full Report</a>
          </div>
        </div>
        <div class="footer">
          <p>This report was automatically generated by Primacy Care Analytics</p>
          <p>If you no longer wish to receive these reports, <a href="${process.env.APP_URL || 'http://localhost:5000'}/reports/unsubscribe">unsubscribe here</a></p>
        </div>
        ${trackingPixel}
      </body>
      </html>
    `;

    return enhancedHtml;
  }

  /**
   * Get appropriate sender email based on report type
   */
  private getReportSenderEmail(reportType: string): string {
    const senderMap: Record<string, string> = {
      'executive_summary': 'executives@primacycare.in',
      'departmental': 'reports@primacycare.in',
      'quarterly': 'analytics@primacycare.in',
      'critical_alert': 'alerts@primacycare.in',
      'custom': 'reports@primacycare.in'
    };

    return senderMap[reportType] || 'noreply@primacycare.in';
  }

  /**
   * Determine email priority based on report type
   */
  private getEmailPriority(reportType: string): 'low' | 'normal' | 'high' | 'urgent' {
    const priorityMap: Record<string, 'low' | 'normal' | 'high' | 'urgent'> = {
      'critical_alert': 'urgent',
      'executive_summary': 'high',
      'quarterly': 'high',
      'departmental': 'normal',
      'custom': 'normal'
    };

    return priorityMap[reportType] || 'normal';
  }

  /**
   * Create delivery record in database
   */
  private async createDeliveryRecord(deliveryData: any): Promise<string> {
    const [delivery] = await db.insert(reportEmailDeliveries).values({
      reportInstanceId: deliveryData.reportInstanceId,
      emailTemplateId: deliveryData.emailTemplateId,
      recipientEmail: deliveryData.recipientEmail,
      recipientName: deliveryData.recipientName,
      recipientRole: deliveryData.recipientRole,
      subject: deliveryData.subject,
      htmlContent: deliveryData.htmlContent,
      textContent: deliveryData.textContent,
      status: 'sent',
      sendGridMessageId: deliveryData.sendGridMessageId,
      organizationId: deliveryData.organizationId,
      franchiseId: deliveryData.franchiseId,
      metadata: deliveryData.metadata,
      sentAt: new Date()
    }).returning();

    return delivery.id;
  }

  /**
   * Get recipients from distribution list
   */
  private async getDistributionListRecipients(distributionListId: string): Promise<Array<{
    email: string;
    name: string;
    role: string;
    organizationId?: string;
    franchiseId?: string;
  }>> {
    try {
      // Get distribution list configuration
      const [distributionList] = await db.select()
        .from(reportDistributionLists)
        .where(eq(reportDistributionLists.id, distributionListId));

      if (!distributionList) {
        throw new Error(`Distribution list not found: ${distributionListId}`);
      }

      // Get users based on target roles and geographic scope
      let query = db.select({
        email: users.email,
        name: users.name,
        role: roles.code,
        organizationId: users.franchiseId,
        franchiseId: users.franchiseId
      })
      .from(users)
      .innerJoin(roles, eq(users.roleId, roles.id))
      .where(and(
        inArray(roles.code, distributionList.targetRoles),
        eq(users.isActive, true)
      ));

      // Apply geographic filtering
      if (distributionList.geographicScope !== 'system_wide') {
        if (distributionList.organizationId) {
          query = query.where(eq(users.franchiseId, distributionList.organizationId));
        }
        if (distributionList.franchiseId) {
          query = query.where(eq(users.franchiseId, distributionList.franchiseId));
        }
        if (distributionList.districtId) {
          query = query.where(eq(users.districtId, distributionList.districtId));
        }
        if (distributionList.branchId) {
          query = query.where(eq(users.branchId, distributionList.branchId));
        }
      }

      const recipients = await query;

      // Add custom email addresses
      const customRecipients = (distributionList.emailAddresses || []).map(email => ({
        email,
        name: email.split('@')[0],
        role: 'external',
        organizationId: distributionList.organizationId,
        franchiseId: distributionList.franchiseId
      }));

      return [...recipients, ...customRecipients];
    } catch (error) {
      console.error('Failed to get distribution list recipients:', error);
      return [];
    }
  }

  /**
   * Get report instance data
   */
  private async getReportInstance(reportInstanceId: string): Promise<any | null> {
    try {
      const [reportInstance] = await db.select()
        .from(reportInstances)
        .where(eq(reportInstances.id, reportInstanceId));

      return reportInstance || null;
    } catch (error) {
      console.error('Failed to get report instance:', error);
      return null;
    }
  }

  /**
   * Extract and format report data for email
   */
  private extractReportData(reportInstance: any): ReportEmailData['reportData'] {
    const content = reportInstance.content || {};
    
    return {
      executiveSummary: content.executiveSummary || 'Executive summary not available',
      keyMetrics: content.satisfactionMetrics ? [
        { name: 'Overall Satisfaction', value: content.satisfactionMetrics.overallScore, trend: this.calculateTrend(content.satisfactionMetrics.trends, 'overall') },
        { name: 'NPS Score', value: content.satisfactionMetrics.npsScore, trend: this.calculateTrend(content.satisfactionMetrics.trends, 'nps') },
        { name: 'Response Rate', value: `${content.satisfactionMetrics.responseRate}%`, trend: this.calculateTrend(content.satisfactionMetrics.trends, 'response') }
      ] : [],
      insights: content.keyFindings || [],
      recommendations: content.recommendations?.map((r: any) => r.title || r.description || r) || [],
      alerts: content.alerts || []
    };
  }

  /**
   * Calculate next run time for scheduled emails
   */
  private calculateNextRunTime(frequency: string, timezone: string): Date {
    const now = new Date();
    const nextRun = new Date(now);

    switch (frequency) {
      case 'daily':
        nextRun.setDate(nextRun.getDate() + 1);
        nextRun.setHours(9, 0, 0, 0); // 9 AM next day
        break;
      case 'weekly':
        nextRun.setDate(nextRun.getDate() + (7 - nextRun.getDay() + 1)); // Next Monday
        nextRun.setHours(9, 0, 0, 0);
        break;
      case 'monthly':
        nextRun.setMonth(nextRun.getMonth() + 1, 1); // First day of next month
        nextRun.setHours(9, 0, 0, 0);
        break;
      case 'quarterly':
        const currentQuarter = Math.floor(nextRun.getMonth() / 3);
        nextRun.setMonth((currentQuarter + 1) * 3, 1); // First day of next quarter
        nextRun.setHours(9, 0, 0, 0);
        break;
      default:
        nextRun.setDate(nextRun.getDate() + 1); // Default to daily
        break;
    }

    return nextRun;
  }

  // =================== FORMATTING AND UTILITY METHODS ===================

  private mapRoleToAudience(role: string): string {
    const audienceMap: Record<string, string> = {
      'super-admin': 'executives',
      'org-admin': 'executives',
      'franchise-owner': 'executives',
      'district-manager': 'managers',
      'branch-manager': 'managers',
      'department-head': 'department_heads'
    };

    return audienceMap[role] || 'managers';
  }

  private async getDefaultReportTemplate(reportType: string): Promise<any> {
    // Return a default template if none found in database
    return {
      id: 'default',
      subject: '{{reportTitle}} - {{currentDate}}',
      htmlBody: this.getDefaultEmailTemplate(reportType),
      textBody: 'Please view the HTML version of this email for the full report.',
      variables: ['recipientName', 'reportTitle', 'executiveSummary', 'keyMetrics']
    };
  }

  private getDefaultEmailTemplate(reportType: string): string {
    return `
      <h2>Hello {{recipientName}},</h2>
      <p>Your {{reportType}} report is ready for review.</p>
      
      <div class="metric-card">
        <h3>Executive Summary</h3>
        <p>{{executiveSummary}}</p>
      </div>

      <div class="metric-card">
        <h3>Key Metrics</h3>
        {{keyMetrics}}
      </div>

      {{criticalAlerts}}

      <div class="metric-card">
        <h3>Key Insights</h3>
        {{insights}}
      </div>

      <div class="metric-card">
        <h3>Recommendations</h3>
        {{recommendations}}
      </div>

      <p>For detailed analysis and additional insights, please access the full report using the link below.</p>
    `;
  }

  private formatKeyMetrics(metrics: Array<{ name: string; value: number | string; trend?: string }>): string {
    return metrics.map(metric => `
      <div style="display: inline-block; margin: 8px; padding: 12px; background: #f8fafc; border-radius: 6px; min-width: 120px;">
        <div style="font-size: 12px; color: #64748b; text-transform: uppercase;">${metric.name}</div>
        <div class="metric-value ${metric.trend ? `trend-${metric.trend}` : ''}">${metric.value}</div>
        ${metric.trend ? `<div style="font-size: 12px; color: #64748b;">${metric.trend === 'up' ? '↗' : metric.trend === 'down' ? '↘' : '→'}</div>` : ''}
      </div>
    `).join('');
  }

  private formatInsights(insights: string[]): string {
    return insights.length > 0 ? `
      <ul>
        ${insights.map(insight => `<li>${insight}</li>`).join('')}
      </ul>
    ` : '<p>No significant insights to report at this time.</p>';
  }

  private formatRecommendations(recommendations: string[]): string {
    return recommendations.length > 0 ? `
      <ol>
        ${recommendations.map(rec => `<li>${rec}</li>`).join('')}
      </ol>
    ` : '<p>No specific recommendations at this time.</p>';
  }

  private formatAlerts(alerts?: Array<{ type: string; message: string }>): string {
    if (!alerts || alerts.length === 0) return '';

    return alerts.map(alert => `
      <div class="alert-${alert.type}">
        <strong>${alert.type.toUpperCase()}:</strong> ${alert.message}
      </div>
    `).join('');
  }

  private calculateTrend(trends: any, metric: string): 'up' | 'down' | 'stable' {
    if (!trends || !Array.isArray(trends)) return 'stable';
    
    const trendData = trends.find(t => t.metric.toLowerCase().includes(metric.toLowerCase()));
    if (!trendData) return 'stable';
    
    return trendData.direction || 'stable';
  }

  private generateTextFromHtml(html: string): string {
    // Simple HTML to text conversion
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private generateStaffEmailAddress(staffName: string, franchise: string): string {
    const cleanName = staffName.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 15);
    const cleanFranchise = franchise.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 10);
    
    return `${cleanName}.${cleanFranchise}@primacycare.in`;
  }

  private replaceVariables(template: string, variables: Record<string, any>): string {
    let result = template;
    Object.entries(variables).forEach(([key, value]) => {
      result = result.replace(new RegExp(`{{${key}}}`, 'g'), String(value));
    });
    return result;
  }

  private getStaffWelcomeTemplates() {
    return {
      english: {
        subject: 'Welcome to Primacy Care - {{staffName}}',
        html: `
          <h2>Welcome to Primacy Care, {{staffName}}!</h2>
          <p>We're excited to have you join our healthcare team.</p>
          <h3>Your Account Details:</h3>
          <ul>
            <li><strong>Staff ID:</strong> {{staffId}}</li>
            <li><strong>Email:</strong> {{email}}</li>
            <li><strong>Role:</strong> {{role}}</li>
            <li><strong>Franchise:</strong> {{franchise}}</li>
            <li><strong>District:</strong> {{district}}</li>
            <li><strong>Branch:</strong> {{branch}}</li>
          </ul>
          <h3>Login Information:</h3>
          <p><strong>Login URL:</strong> <a href="{{loginUrl}}">{{loginUrl}}</a></p>
          <p><strong>Temporary Password:</strong> {{temporaryPassword}}</p>
          <p><em>Please change your password after first login.</em></p>
          <h3>Support:</h3>
          <p>For any assistance, contact: {{supportContact}}</p>
          <p>Welcome to the team!</p>
        `,
        text: `Welcome to Primacy Care, {{staffName}}!\n\nStaff ID: {{staffId}}\nEmail: {{email}}\nRole: {{role}}\nLogin: {{loginUrl}}\nPassword: {{temporaryPassword}}\n\nSupport: {{supportContact}}`
      },
      hindi: {
        subject: 'प्राइमसी केयर में आपका स्वागत है - {{staffName}}',
        html: `
          <h2>प्राइमसी केयर में आपका स्वागत है, {{staffName}}!</h2>
          <p>हमारी स्वास्थ्य सेवा टीम में आपका स्वागत है।</p>
          <h3>आपकी खाता जानकारी:</h3>
          <ul>
            <li><strong>स्टाफ आईडी:</strong> {{staffId}}</li>
            <li><strong>ईमेल:</strong> {{email}}</li>
            <li><strong>भूमिका:</strong> {{role}}</li>
            <li><strong>फ्रेंचाइजी:</strong> {{franchise}}</li>
          </ul>
          <p><strong>लॉगिन URL:</strong> <a href="{{loginUrl}}">{{loginUrl}}</a></p>
          <p><strong>अस्थायी पासवर्ड:</strong> {{temporaryPassword}}</p>
          <p>सहायता के लिए संपर्क करें: {{supportContact}}</p>
        `,
        text: `प्राइमसी केयर में आपका स्वागत है, {{staffName}}!\n\nस्टाफ आईडी: {{staffId}}\nईमेल: {{email}}\nभूमिका: {{role}}\nलॉगिन: {{loginUrl}}\nपासवर्ड: {{temporaryPassword}}\n\nसहायता: {{supportContact}}`
      },
      malayalam: {
        subject: 'പ്രൈമസി കെയറിലേക്ക് സ്വാഗതം - {{staffName}}',
        html: `
          <h2>പ്രൈമസി കെയറിലേക്ക് സ്വാഗതം, {{staffName}}!</h2>
          <p>ഞങ്ങളുടെ ആരോഗ്യ സേവന ടീമിൽ നിങ്ങളെ സ്വാഗതം ചെയ്യുന്നു।</p>
          <h3>നിങ്ങളുടെ അക്കൗണ്ട് വിവരങ്ങൾ:</h3>
          <ul>
            <li><strong>സ്റ്റാഫ് ഐഡി:</strong> {{staffId}}</li>
            <li><strong>ഇമെയിൽ:</strong> {{email}}</li>
            <li><strong>റോൾ:</strong> {{role}}</li>
            <li><strong>ഫ്രാഞ്ചൈസി:</strong> {{franchise}}</li>
          </ul>
          <p><strong>ലോഗിൻ URL:</strong> <a href="{{loginUrl}}">{{loginUrl}}</a></p>
          <p><strong>താൽക്കാലിക പാസ്‌വേഡ്:</strong> {{temporaryPassword}}</p>
          <p>സഹായത്തിനായി ബന്ധപ്പെടുക: {{supportContact}}</p>
        `,
        text: `പ്രൈമസി കെയറിലേക്ക് സ്വാഗതം, {{staffName}}!\n\nസ്റ്റാഫ് ഐഡി: {{staffId}}\nഇമെയിൽ: {{email}}\nറോൾ: {{role}}\nലോഗിൻ: {{loginUrl}}\nപാസ്‌വേഡ്: {{temporaryPassword}}\n\nസഹായം: {{supportContact}}`
      },
      tamil: {
        subject: 'பிரைமசி கேருக்கு வரவேற்கிறோம் - {{staffName}}',
        html: `
          <h2>பிரைமசி கேருக்கு வரவேற்கிறோம், {{staffName}}!</h2>
          <p>எங்கள் சுகாதார சேவை குழுவில் உங்களை வரவேற்கிறோம்.</p>
          <h3>உங்கள் கணக்கு விவரங்கள்:</h3>
          <ul>
            <li><strong>ஊழியர் ஐடி:</strong> {{staffId}}</li>
            <li><strong>மின்னஞ்சல்:</strong> {{email}}</li>
            <li><strong>பதவி:</strong> {{role}}</li>
            <li><strong>உரிமையாளர்:</strong> {{franchise}}</li>
          </ul>
          <p><strong>உள்நுழைவு URL:</strong> <a href="{{loginUrl}}">{{loginUrl}}</a></p>
          <p><strong>தற்காலிக கடவுச்சொல்:</strong> {{temporaryPassword}}</p>
          <p>உதவிக்கு தொடர்பு கொள்ளவும்: {{supportContact}}</p>
        `,
        text: `பிரைமசி கேருக்கு வரவேற்கிறோம், {{staffName}}!\n\nஊழியர் ஐடி: {{staffId}}\nமின்னஞ்சல்: {{email}}\nபதவி: {{role}}\nஉள்நுழைவு: {{loginUrl}}\nகடவுச்சொல்: {{temporaryPassword}}\n\nஉதவி: {{supportContact}}`
      }
    };
  }

  private getFamilyNotificationTemplates() {
    return {
      english: {
        care_update: {
          subject: 'Care Update for {{clientName}} - Primacy Care',
          html: `<h2>Care Update</h2><p>{{details}}</p>`,
          text: `Care Update for {{clientName}}: {{details}}`
        },
        emergency: {
          subject: 'URGENT: Emergency Update for {{clientName}}',
          html: `<h2 style="color: red;">EMERGENCY UPDATE</h2><p>{{details}}</p>`,
          text: `EMERGENCY: {{details}}`
        }
      },
      hindi: {
        care_update: {
          subject: '{{clientName}} के लिए देखभाल अपडेट - प्राइमसी केयर',
          html: `<h2>देखभाल अपडेट</h2><p>{{details}}</p>`,
          text: `{{clientName}} के लिए देखभाल अपडेट: {{details}}`
        }
      },
      malayalam: {
        care_update: {
          subject: '{{clientName}} നുള്ള പരിചരണ അപ്‌ഡേറ്റ് - പ്രൈമസി കെയർ',
          html: `<h2>പരിചരണ അപ്‌ഡേറ്റ്</h2><p>{{details}}</p>`,
          text: `{{clientName}} നുള്ള പരിചരണ അപ്‌ഡേറ്റ്: {{details}}`
        }
      },
      tamil: {
        care_update: {
          subject: '{{clientName}} க்கான பராமரிப்பு புதுப்பித்தல் - பிரைமசி கேர்',
          html: `<h2>பராமரிப்பு புதுப்பித்தல்</h2><p>{{details}}</p>`,
          text: `{{clientName}} க்கான பராமரிப்பு புதுப்பித்தல்: {{details}}`
        }
      }
    };
  }

  private async logEmailMessage(messageData: any) {
    try {
      await db.insert(emailMessages).values(messageData);
    } catch (error) {
      console.error('Failed to log email message:', error);
    }
  }
}

export const emailService = new EmailService();