import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConversationRepository } from './conversation.repository';
import {
  Conversation,
  ConversationDocument,
} from '../schemas/conversation.schema';

@Injectable()
export class ConversationService {
  constructor(
    private readonly conversationRepository: ConversationRepository,
  ) {}

  async create(
    conversationData: Partial<Conversation>,
  ): Promise<ConversationDocument> {
    // Check if conversation already exists
    const userId = conversationData.userId?.toString() || '';
    const companyId = conversationData.companyId?.toString() || '';
    const jobId = conversationData.jobId?.toString();

    const existing = await this.conversationRepository.findExisting(
      userId,
      companyId,
      jobId,
    );

    if (existing) {
      return existing;
    }

    return this.conversationRepository.create(conversationData);
  }

  async findById(id: string): Promise<ConversationDocument> {
    const conversation = await this.conversationRepository.findById(id);
    if (!conversation) {
      throw new NotFoundException('Conversation not found');
    }
    return conversation;
  }

  async findByUser(userId: string): Promise<ConversationDocument[]> {
    return this.conversationRepository.findByUser(userId);
  }

  async findByCompany(companyId: string): Promise<ConversationDocument[]> {
    return this.conversationRepository.findByCompany(companyId);
  }

  async archive(
    id: string,
    userId?: string,
    companyId?: string,
  ): Promise<ConversationDocument> {
    const conversation = await this.findById(id);

    const isUser = userId && conversation.userId.toString() === userId;
    const isCompany =
      companyId && conversation.companyId.toString() === companyId;

    if (!isUser && !isCompany) {
      throw new ForbiddenException('You cannot archive this conversation');
    }

    const archived = await this.conversationRepository.archive(id);
    if (!archived) {
      throw new NotFoundException('Conversation not found');
    }
    return archived;
  }

  async markAsRead(
    id: string,
    recipientType: 'user' | 'company',
  ): Promise<void> {
    await this.conversationRepository.resetUnreadCount(id, recipientType);
  }
}
