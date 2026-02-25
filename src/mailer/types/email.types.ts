export enum EmailType {
  WELCOME = 'welcome',
  EMAIL_VERIFICATION = 'email_verification',
  PASSWORD_RESET = 'password_reset',
  GROUP_INVITATION = 'group_invitation',
  PAYMENT_REMINDER = 'payment_reminder',
  PAYOUT_NOTIFICATION = 'payout_notification',
  GROUP_STATUS_UPDATE = 'group_status_update',
}

export interface BaseEmailData {
  recipientEmail: string;
  recipientName: string;
}

export interface WelcomeEmailData extends BaseEmailData {
  verificationLink?: string;
}

export interface EmailVerificationData extends BaseEmailData {
  verificationLink: string;
}

export interface PasswordResetData extends BaseEmailData {
  resetLink: string;
}

export interface GroupInvitationData extends BaseEmailData {
  inviterName: string;
  groupName: string;
  contributionAmount: number;
  frequency: string;
  joinLink: string;
}

export interface PaymentReminderData extends BaseEmailData {
  groupName: string;
  amount: number;
  dueDate: string;
  paymentLink: string;
}

export interface PayoutNotificationData extends BaseEmailData {
  groupName: string;
  amount: number;
  expectedDate: string;
}

export interface GroupStatusUpdateData extends BaseEmailData {
  groupName: string;
  status: string;
  message: string;
}
