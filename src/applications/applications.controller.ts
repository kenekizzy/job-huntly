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
import { ApplicationService } from './application.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtCompanyAuthGuard } from '../auth/guards/jwt-company-auth.guard';
import { CurrentUser } from '../auth/decorators';
import {
  CreateApplicationDto,
  UpdateApplicationStatusDto,
  AddNotesDto,
  ApplicationFilterDto,
} from './dto';
import { FilterQuery } from 'mongoose';
import { JobApplication } from '../schemas/job-application.schema';

@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationService: ApplicationService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getUserApplications(@CurrentUser() user: any) {
    return this.applicationService.findByUser(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('stats')
  async getApplicationStats(@CurrentUser() user: any) {
    return this.applicationService.getApplicationStats(user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getApplication(@Param('id') id: string) {
    return this.applicationService.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createApplication(
    @CurrentUser() user: any,
    @Body() createApplicationDto: CreateApplicationDto,
  ) {
    return this.applicationService.create({
      ...createApplicationDto,
      userId: user.userId as any,
      jobId: createApplicationDto.jobId as any,
    });
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Put(':id/status')
  async updateApplicationStatus(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @Body() updateStatusDto: UpdateApplicationStatusDto,
  ) {
    return this.applicationService.updateStatus(
      id,
      company.companyId,
      updateStatusDto.status,
      company.companyId,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async withdrawApplication(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    await this.applicationService.withdraw(id, user.userId);
    return { message: 'Application withdrawn successfully' };
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Post(':id/notes')
  async addNotes(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @Body() addNotesDto: AddNotesDto,
  ) {
    return this.applicationService.addNotes(
      id,
      company.companyId,
      addNotesDto.notes,
    );
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Get('filter')
  async filterApplications(
    @CurrentUser() company: any,
    @Query() filterDto: ApplicationFilterDto,
  ) {
    const { status, jobId, dateFrom, dateTo, page = 1, limit = 10 } = filterDto;

    const filter: FilterQuery<JobApplication> = {
      companyId: company.companyId,
      isWithdrawn: false,
    };

    if (status) filter.status = status;
    if (jobId) filter.jobId = jobId;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo);
    }

    return this.applicationService.filterApplications(filter, page, limit);
  }
}
