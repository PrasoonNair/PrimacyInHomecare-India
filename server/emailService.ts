import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';
import { db } from './db';
import { emailAccounts, emailMessages, emailTemplates, emailAuditLog } from '@shared/schema';
import { eq, and, desc } from 'drizzle-orm';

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