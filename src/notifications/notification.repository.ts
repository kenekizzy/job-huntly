import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import {
  Notification,
  NotificationDocument,
} from '../schemas/notification.schema';

@Injectable()
export class NotificationRepository {
  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<NotificationDocument>,
  ) {}

  async create(
    notificationData: Partial<Notification>,
  ): Promise<NotificationDocument> {
    const notification = new this.notificationModel(notificationData);
    return notification.save();
  }

  async findById(id: string): Promise<NotificationDocument | null> {
    return this.notificationModel.findById(id).exec();
  }

  async findByRecipient(
    recipientId: string,
    recipientType: string,
  ): Promise<NotificationDocument[]> {
    return this.notificationModel
      .find({ recipientId, recipientType })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findUnread(
    recipientId: string,
    recipientType: string,
  ): Promise<NotificationDocument[]> {
    return this.notificationModel
      .find({ recipientId, recipientType, isRead: false })
      .sort({ createdAt: -1 })
      .exec();
  }

  async countUnread(
    recipientId: string,
    recipientType: string,
  ): Promise<number> {
    return this.notificationModel
      .countDocuments({ recipientId, recipientType, isRead: false })
      .exec();
  }

  async markAsRead(id: string): Promise<NotificationDocument | null> {
    return this.notificationModel
      .findByIdAndUpdate(
        id,
        { isRead: true, readAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async markAllAsRead(
    recipientId: string,
    recipientType: string,
  ): Promise<void> {
    await this.notificationModel
      .updateMany(
        { recipientId, recipientType, isRead: false },
        { isRead: true, readAt: new Date() },
      )
      .exec();
  }

  async delete(id: string): Promise<NotificationDocument | null> {
    return this.notificationModel.findByIdAndDelete(id).exec();
  }
}
