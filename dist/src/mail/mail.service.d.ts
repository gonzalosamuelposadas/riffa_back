export declare class MailService {
    private resend;
    private fromEmail;
    private readonly logger;
    constructor();
    sendPasswordResetEmail(email: string, name: string, resetToken: string): Promise<{
        id: string;
    }>;
    sendWinnerNotificationEmail(email: string, name: string, raffleName: string, prize: string, winningNumber: number): Promise<import("resend").CreateEmailResponseSuccess | null>;
}
