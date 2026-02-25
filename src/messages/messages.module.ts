import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Message, MessageSchema } from '../schemas/message.schema';
import {
  Conversation,
  ConversationSchema,
} from '../schemas/conversation.schema';
import { MessageRepository } from './message.repository';
import { ConversationRepository } from './conversation.repository';
import { MessageService } from './message.service';
import { ConversationService } from './conversation.service';
import { MessagesController } from './messages.controller';
import { ConversationsController } from './conversations.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Message.name, schema: MessageSchema },
      { name: Conversation.name, schema: ConversationSchema },
    ]),
  ],
  controllers: [MessagesController, ConversationsController],
  providers: [
    MessageRepository,
    ConversationRepository,
    MessageService,
    ConversationService,
  ],
  exports: [MessageService, ConversationService],
})
export class MessagesModule {}
