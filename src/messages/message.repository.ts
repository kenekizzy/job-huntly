import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from '../schemas/message.schema';

@Injectable()
export class MessageRepository {
  constructor(
    @InjectModel(Message.name) private messageModel: Model<MessageDocument>,
  ) {}

  async create(messageData: Partial<Message>): Promise<MessageDocument> {
    const message = new this.messageModel(messageData);
    return message.save();
  }

  async findById(id: string): Promise<MessageDocument | null> {
    return this.messageModel.findById(id).exec();
  }

  async findByConversation(
    conversationId: string,
    page: number = 1,
    limit: number = 50,
  ): Promise<{ messages: MessageDocument[]; total: number }> {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.messageModel
        .find({ conversationId, isDeleted: false })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.messageModel
        .countDocuments({ conversationId, isDeleted: false })
        .exec(),
    ]);

    return { messages: messages.reverse(), total };
  }

  async update(
    id: string,
    messageData: Partial<Message>,
  ): Promise<MessageDocument | null> {
    return this.messageModel
      .findByIdAndUpdate(id, messageData, { new: true })
      .exec();
  }

  async markAsRead(id: string): Promise<MessageDocument | null> {
    return this.messageModel
      .findByIdAndUpdate(
        id,
        { isRead: true, readAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async markConversationAsRead(
    conversationId: string,
    recipientType: string,
  ): Promise<void> {
    await this.messageModel
      .updateMany(
        {
          conversationId,
          senderType: { $ne: recipientType },
          isRead: false,
        },
        { isRead: true, readAt: new Date() },
      )
      .exec();
  }

  async softDelete(id: string): Promise<MessageDocument | null> {
    return this.messageModel
      .findByIdAndUpdate(id, { isDeleted: true }, { new: true })
      .exec();
  }

  async getUnreadCount(
    conversationId: string,
    recipientType: string,
  ): Promise<number> {
    return this.messageModel
      .countDocuments({
        conversationId,
        senderType: { $ne: recipientType },
        isRead: false,
        isDeleted: false,
      })
      .exec();
  }
}
