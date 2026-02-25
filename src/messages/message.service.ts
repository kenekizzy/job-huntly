import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { MessageRepository } from './message.repository';
import { ConversationRepository } from './conversation.repository';
import { Message, MessageDocument } from '../schemas/message.schema';

@Injectable()
export class MessageService {
  constructor(
    private readonly messageRepository: MessageRepository,
    private readonly conversationRepository: ConversationRepository,
  ) {}

  async create(messageData: Partial<Message>): Promise<MessageDocument> {
    const message = await this.messageRepository.create(messageData);

    const conversationId = messageData.conversationId?.toString() || '';

    // Update conversation
    await this.conversationRepository.updateLastMessage(
      conversationId,
      message._id.toString(),
    );

    // Increment unread count for recipient
    const recipientType =
      messageData.senderType === 'user' ? 'company' : 'user';
    await this.conversationRepository.incrementUnreadCount(
      conversationId,
      recipientType as any,
    );

    return message;
  }

  async findByConversation(
    conversationId: string,
    page: number = 1,
    limit: number = 50,
  ): Promise<{ messages: MessageDocument[]; total: number }> {
    return this.messageRepository.findByConversation(
      conversationId,
      page,
      limit,
    );
  }

  async findById(id: string): Promise<MessageDocument> {
    const message = await this.messageRepository.findById(id);
    if (!message) {
      throw new NotFoundException('Message not found');
    }
    return message;
  }

  async update(
    id: string,
    senderId: string,
    content: string,
  ): Promise<MessageDocument> {
    const message = await this.findById(id);

    if (message.senderId.toString() !== senderId) {
      throw new ForbiddenException('You can only edit your own messages');
    }

    const updatedMessage = await this.messageRepository.update(id, { content });
    if (!updatedMessage) {
      throw new NotFoundException('Message not found');
    }
    return updatedMessage;
  }

  async markAsRead(id: string): Promise<MessageDocument> {
    const message = await this.messageRepository.markAsRead(id);
    if (!message) {
      throw new NotFoundException('Message not found');
    }
    return message;
  }

  async markConversationAsRead(
    conversationId: string,
    recipientType: string,
  ): Promise<void> {
    await this.messageRepository.markConversationAsRead(
      conversationId,
      recipientType,
    );
    await this.conversationRepository.resetUnreadCount(
      conversationId,
      recipientType as any,
    );
  }

  async delete(id: string, senderId: string): Promise<void> {
    const message = await this.findById(id);

    if (message.senderId.toString() !== senderId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    await this.messageRepository.softDelete(id);
  }
}
