"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const resend_1 = require("resend");
let MailService = MailService_1 = class MailService {
    resend = null;
    fromEmail = 'RifaApp <noreply@rifaapp.com>';
    logger = new common_1.Logger(MailService_1.name);
    constructor() {
        const apiKey = process.env.RESEND_API_KEY;
        if (apiKey) {
            this.resend = new resend_1.Resend(apiKey);
            this.logger.log('Resend configured successfully');
        }
        else {
            this.logger.warn('RESEND_API_KEY not configured - emails will be logged only');
        }
    }
    async sendPasswordResetEmail(email, name, resetToken) {
        const appUrl = process.env.APP_URL || 'http://localhost:3000';
        const resetUrl = `${appUrl}/recuperar/${resetToken}`;
        if (!this.resend) {
            this.logger.log('=== PASSWORD RESET EMAIL (not sent - no API key) ===');
            this.logger.log(`To: ${email}`);
            this.logger.log(`Name: ${name}`);
            this.logger.log(`Reset URL: ${resetUrl}`);
            this.logger.log('================================================');
            return { id: 'dev-mode' };
        }
        try {
            const { data, error } = await this.resend.emails.send({
                from: this.fromEmail,
                to: email,
                subject: 'Recupera tu contrasena - RifaApp',
                html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 40px 20px;">
            <div style="max-width: 480px; margin: 0 auto; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
              <div style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 32px; text-align: center;">
                <h1 style="color: #f59e0b; margin: 0; font-size: 28px;">RifaApp</h1>
              </div>
              <div style="padding: 32px;">
                <h2 style="color: #1e293b; margin: 0 0 16px;">Hola ${name},</h2>
                <p style="color: #64748b; line-height: 1.6; margin: 0 0 24px;">
                  Recibimos una solicitud para restablecer la contrasena de tu cuenta.
                  Haz clic en el boton de abajo para crear una nueva contrasena.
                </p>
                <div style="text-align: center; margin: 32px 0;">
                  <a href="${resetUrl}" style="display: inline-block; background: #f59e0b; color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
                    Restablecer Contrasena
                  </a>
                </div>
                <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 16px;">
                  Este enlace expirara en 1 hora por seguridad.
                </p>
                <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0;">
                  Si no solicitaste este cambio, puedes ignorar este correo. Tu contrasena permanecera igual.
                </p>
              </div>
              <div style="background: #f1f5f9; padding: 20px; text-align: center;">
                <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} RifaApp. Todos los derechos reservados.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
            });
            if (error) {
                console.error('Error sending email:', error);
                throw new Error('Error al enviar el correo');
            }
            return data;
        }
        catch (error) {
            console.error('Error sending password reset email:', error);
            throw new Error('Error al enviar el correo de recuperacion');
        }
    }
    async sendWinnerNotificationEmail(email, name, raffleName, prize, winningNumber) {
        if (!this.resend) {
            this.logger.log('=== WINNER NOTIFICATION EMAIL (not sent - no API key) ===');
            this.logger.log(`To: ${email}`);
            this.logger.log(`Winner: ${name}`);
            this.logger.log(`Raffle: ${raffleName}`);
            this.logger.log(`Prize: ${prize}`);
            this.logger.log(`Winning Number: #${winningNumber}`);
            this.logger.log('========================================================');
            return { id: 'dev-mode' };
        }
        try {
            const { data, error } = await this.resend.emails.send({
                from: this.fromEmail,
                to: email,
                subject: `Felicidades! Ganaste en ${raffleName} - RifaApp`,
                html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 40px 20px;">
            <div style="max-width: 480px; margin: 0 auto; background: white; border-radius: 16px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); overflow: hidden;">
              <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 32px; text-align: center;">
                <h1 style="color: white; margin: 0; font-size: 32px;">FELICIDADES!</h1>
              </div>
              <div style="padding: 32px; text-align: center;">
                <h2 style="color: #1e293b; margin: 0 0 8px;">${name},</h2>
                <p style="color: #64748b; font-size: 18px; margin: 0 0 24px;">
                  Eres el ganador de la rifa
                </p>
                <div style="background: #fef3c7; border-radius: 12px; padding: 24px; margin: 0 0 24px;">
                  <h3 style="color: #92400e; margin: 0 0 8px; font-size: 20px;">${raffleName}</h3>
                  <p style="color: #f59e0b; font-size: 24px; font-weight: bold; margin: 0;">${prize}</p>
                </div>
                <div style="background: #1e293b; border-radius: 12px; padding: 20px; margin: 0 0 24px;">
                  <p style="color: #94a3b8; margin: 0 0 8px; font-size: 14px;">Numero Ganador</p>
                  <p style="color: #f59e0b; font-size: 48px; font-weight: bold; margin: 0;">#${winningNumber}</p>
                </div>
                <p style="color: #64748b; line-height: 1.6; margin: 0;">
                  Nos pondremos en contacto contigo pronto para coordinar la entrega de tu premio.
                </p>
              </div>
              <div style="background: #f1f5f9; padding: 20px; text-align: center;">
                <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                  © ${new Date().getFullYear()} RifaApp. Todos los derechos reservados.
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
            });
            if (error) {
                console.error('Error sending winner email:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Error sending winner notification email:', error);
            return null;
        }
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], MailService);
//# sourceMappingURL=mail.service.js.map