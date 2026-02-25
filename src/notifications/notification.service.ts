import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationRepository } from './notification.repository';
import {
  Notification,
  NotificationDocument,
} from '../schemas/notification.schema';

@Injectable()
export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
  ) {}

  async create(
    notificationData: Partial<Notification>,
  ): Promise<NotificationDocument> {
    return this.notificationRepository.create(notificationData);
  }

  async findByRecipient(
    recipientId: string,
    recipientType: string,
  ): Promise<NotificationDocument[]> {
    return this.notificationRepository.findByRecipient(
      recipientId,
      recipientType,
    );
  }

  async findUnread(
    recipientId: string,
    recipientType: string,
  ): Promise<NotificationDocument[]> {
    return this.notificationRepository.findUnread(recipientId, recipientType);
  }

  async getUnreadCount(
    recipientId: string,
    recipientType: string,
  ): Promise<number> {
    return this.notificationRepository.countUnread(recipientId, recipientType);
  }

  async markAsRead(id: string): Promise<NotificationDocument> {
    const notification = await this.notificationRepository.markAsRead(id);
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
    return notification;
  }

  async markAllAsRead(
    recipientId: string,
    recipientType: string,
  ): Promise<void> {
    await this.notificationRepository.markAllAsRead(recipientId, recipientType);
  }

  async delete(id: string): Promise<void> {
    const notification = await this.notificationRepository.delete(id);
    if (!notification) {
      throw new NotFoundException('Notification not found');
    }
  }

  // Helper methods to create specific notification types
  async notifyApplicationStatusChange(
    userId: string,
    jobTitle: string,
    status: string,
    applicationId: string,
  ): Promise<void> {
    await this.create({
      recipientType: 'user',
      recipientId: userId as any,
      type: 'application',
      title: 'Application Status Updated',
      message: `Your application for ${jobTitle} has been ${status}`,
      relatedId: applicationId as any,
      relatedModel: 'JobApplication',
      actionUrl: `/dashboard/applications/${applicationId}`,
    });
  }

  async notifyNewMessage(
    recipientId: string,
    recipientType: string,
    senderName: string,
    conversationId: string,
  ): Promise<void> {
    await this.create({
      recipientType,
      recipientId: recipientId as any,
      type: 'message',
      title: 'New Message',
      message: `You have a new message from ${senderName}`,
      relatedId: conversationId as any,
      relatedModel: 'Conversation',
      actionUrl: `/messages/${conversationId}`,
    });
  }

  async notifyInterviewScheduled(
    userId: string,
    jobTitle: string,
    interviewDate: Date,
    interviewId: string,
  ): Promise<void> {
    await this.create({
      recipientType: 'user',
      recipientId: userId as any,
      type: 'interview',
      title: 'Interview Scheduled',
      message: `Interview scheduled for ${jobTitle} on ${interviewDate.toLocaleDateString()}`,
      relatedId: interviewId as any,
      relatedModel: 'Interview',
      actionUrl: `/dashboard/interviews/${interviewId}`,
    });
  }
}
