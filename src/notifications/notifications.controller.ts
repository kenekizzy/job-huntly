import {
  Controller,
  Get,
  Delete,
  Param,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async getNotifications(@CurrentUser() user: any) {
    const recipientType = user.type === 'user' ? 'user' : 'company';
    const recipientId = user.userId || user.companyId;
    return this.notificationService.findByRecipient(recipientId, recipientType);
  }

  @Get('unread')
  async getUnreadNotifications(@CurrentUser() user: any) {
    const recipientType = user.type === 'user' ? 'user' : 'company';
    const recipientId = user.userId || user.companyId;
    return this.notificationService.getUnreadCount(recipientId, recipientType);
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.notificationService.markAsRead(id);
  }

  @Patch('read-all')
  async markAllAsRead(@CurrentUser() user: any) {
    const recipientType = user.type === 'user' ? 'user' : 'company';
    const recipientId = user.userId || user.companyId;
    await this.notificationService.markAllAsRead(recipientId, recipientType);
    return { message: 'All notifications marked as read' };
  }

  @Delete(':id')
  async deleteNotification(@Param('id') id: string) {
    await this.notificationService.delete(id);
    return { message: 'Notification deleted successfully' };
  }
}
