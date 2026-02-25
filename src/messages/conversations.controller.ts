import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { CreateConversationDto } from './dto';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ConversationsController {
  constructor(private readonly conversationService: ConversationService) {}

  @Get()
  async getConversations(@CurrentUser() user: any) {
    if (user.type === 'user') {
      return this.conversationService.findByUser(user.userId);
    } else {
      return this.conversationService.findByCompany(user.companyId);
    }
  }

  @Get(':id')
  async getConversation(@Param('id') id: string) {
    return this.conversationService.findById(id);
  }

  @Post()
  async createConversation(
    @CurrentUser() user: any,
    @Body() createConversationDto: CreateConversationDto,
  ) {
    return this.conversationService.create({
      ...createConversationDto,
      userId: createConversationDto.userId as any,
      companyId: createConversationDto.companyId as any,
      jobId: createConversationDto.jobId as any,
      applicationId: createConversationDto.applicationId as any,
    });
  }

  @Delete(':id')
  async archiveConversation(@Param('id') id: string, @CurrentUser() user: any) {
    await this.conversationService.archive(
      id,
      user.userId,
      user.companyId,
    );
    return { message: 'Conversation archived successfully' };
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string, @CurrentUser() user: any) {
    const recipientType = user.type === 'user' ? 'user' : 'company';
    await this.conversationService.markAsRead(id, recipientType);
    return { message: 'Conversation marked as read' };
  }
}
