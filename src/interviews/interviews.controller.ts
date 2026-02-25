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
} from '@nestjs/common';
import { InterviewService } from './interview.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtCompanyAuthGuard } from '../auth/guards/jwt-company-auth.guard';
import { CurrentUser } from '../auth/decorators';
import {
  CreateInterviewDto,
  UpdateInterviewDto,
  CancelInterviewDto,
  CompleteInterviewDto,
} from './dto';

@Controller('interviews')
export class InterviewsController {
  constructor(private readonly interviewService: InterviewService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getUserInterviews(@CurrentUser() user: any) {
    return this.interviewService.findByUser(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('upcoming')
  async getUpcomingInterviews(@CurrentUser() user: any) {
    return this.interviewService.findUpcoming(user.userId, undefined);
  }

  @UseGuards(JwtAuthGuard)
  @Get('calendar')
  async getCalendar(
    @CurrentUser() user: any,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.interviewService.getCalendar(
      user.userId,
      undefined,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getInterview(@Param('id') id: string) {
    return this.interviewService.findById(id);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Post()
  async createInterview(
    @CurrentUser() company: any,
    @Body() createInterviewDto: CreateInterviewDto,
  ) {
    return this.interviewService.create({
      ...createInterviewDto,
      companyId: company.companyId as any,
      applicationId: createInterviewDto.applicationId as any,
      jobId: createInterviewDto.jobId as any,
      userId: createInterviewDto.userId as any,
    });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async updateInterview(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() updateInterviewDto: UpdateInterviewDto,
  ) {
    return this.interviewService.update(
      id,
      user.userId,
      user.companyId,
      updateInterviewDto as any,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async cancelInterview(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() cancelDto: CancelInterviewDto,
  ) {
    const cancelledBy = user.type === 'user' ? 'user' : 'company';
    return this.interviewService.cancel(
      id,
      user.userId || user.companyId,
      user.companyId,
      cancelledBy,
      cancelDto.reason,
    );
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Post(':id/complete')
  async completeInterview(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @Body() completeDto: CompleteInterviewDto,
  ) {
    return this.interviewService.complete(
      id,
      company.companyId,
      completeDto.feedback,
      completeDto.rating,
    );
  }
}
