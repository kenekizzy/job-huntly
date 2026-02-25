import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { MessageService } from './message.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { CreateMessageDto, UpdateMessageDto } from './dto';
import { Type } from 'class-transformer';

@Controller('conversations/:conversationId/messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
  constructor(private readonly messageService: MessageService) {}

  @Get()
  async getMessages(
    @Param('conversationId') conversationId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    return this.messageService.findByConversation(
      conversationId,
      parseInt(page),
      parseInt(limit),
    );
  }

  @Post()
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @CurrentUser() user: any,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    const senderType = user.type === 'user' ? 'user' : 'company';
    const senderId = user.userId || user.companyId;

    return this.messageService.create({
      conversationId: conversationId as any,
      senderType,
      senderId,
      content: createMessageDto.content,
      attachments: createMessageDto.attachments,
    });
  }

  @Put(':id')
  async updateMessage(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateMessageDto: UpdateMessageDto,
  ) {
    const senderId = user.userId || user.companyId;
    return this.messageService.update(id, senderId, updateMessageDto.content);
  }

  @Delete(':id')
  async deleteMessage(@Param('id') id: string, @CurrentUser() user: any) {
    const senderId = user.userId || user.companyId;
    await this.messageService.delete(id, senderId);
    return { message: 'Message deleted successfully' };
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.messageService.markAsRead(id);
  }
}
