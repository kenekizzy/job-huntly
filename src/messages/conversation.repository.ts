import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
} from '../schemas/conversation.schema';

@Injectable()
export class ConversationRepository {
  constructor(
    @InjectModel(Conversation.name)
    private conversationModel: Model<ConversationDocument>,
  ) {}

  async create(
    conversationData: Partial<Conversation>,
  ): Promise<ConversationDocument> {
    const conversation = new this.conversationModel(conversationData);
    return conversation.save();
  }

  async findById(id: string): Promise<ConversationDocument | null> {
    return this.conversationModel
      .findById(id)
      .populate('userId')
      .populate('companyId')
      .populate('jobId')
      .populate('applicationId')
      .exec();
  }

  async findByUser(userId: string): Promise<ConversationDocument[]> {
    return this.conversationModel
      .find({ userId, isActive: true })
      .populate('companyId')
      .populate('jobId')
      .sort({ lastMessageAt: -1 })
      .exec();
  }

  async findByCompany(companyId: string): Promise<ConversationDocument[]> {
    return this.conversationModel
      .find({ companyId, isActive: true })
      .populate('userId')
      .populate('jobId')
      .sort({ lastMessageAt: -1 })
      .exec();
  }

  async findExisting(
    userId: string,
    companyId: string,
    jobId?: string,
  ): Promise<ConversationDocument | null> {
    const query: any = { userId, companyId, isActive: true };
    if (jobId) query.jobId = jobId;

    return this.conversationModel.findOne(query).exec();
  }

  async update(
    id: string,
    conversationData: Partial<Conversation>,
  ): Promise<ConversationDocument | null> {
    return this.conversationModel
      .findByIdAndUpdate(id, conversationData, { new: true })
      .exec();
  }

  async updateLastMessage(
    id: string,
    messageId: string,
  ): Promise<ConversationDocument | null> {
    return this.conversationModel
      .findByIdAndUpdate(
        id,
        {
          lastMessageId: messageId,
          lastMessageAt: new Date(),
        },
        { new: true },
      )
      .exec();
  }

  async incrementUnreadCount(
    id: string,
    recipientType: 'user' | 'company',
  ): Promise<void> {
    const field =
      recipientType === 'user' ? 'unreadCountUser' : 'unreadCountCompany';
    await this.conversationModel
      .findByIdAndUpdate(id, { $inc: { [field]: 1 } })
      .exec();
  }

  async resetUnreadCount(
    id: string,
    recipientType: 'user' | 'company',
  ): Promise<void> {
    const field =
      recipientType === 'user' ? 'unreadCountUser' : 'unreadCountCompany';
    await this.conversationModel
      .findByIdAndUpdate(id, { [field]: 0 })
      .exec();
  }

  async archive(id: string): Promise<ConversationDocument | null> {
    return this.conversationModel
      .findByIdAndUpdate(id, { isActive: false }, { new: true })
      .exec();
  }
}
