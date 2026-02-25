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
import { JobService } from './job.service';
import { JwtCompanyAuthGuard } from '../auth/guards/jwt-company-auth.guard';
import { CurrentUser, Public } from '../auth/decorators';
import { CreateJobDto, UpdateJobDto, JobFilterDto } from './dto';
import { FilterQuery } from 'mongoose';
import { Job } from '../schemas/job.schema';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobService: JobService) {}

  @Public()
  @Get()
  async getAllJobs(@Query() filterDto: JobFilterDto) {
    const {
      q,
      location,
      employmentType,
      category,
      jobLevel,
      workMode,
      salaryMin,
      salaryMax,
      skills,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      order = 'desc',
    } = filterDto;

    const filter: FilterQuery<Job> = { isActive: true, status: 'active' };

    if (location) filter.location = { $regex: location, $options: 'i' };
    if (employmentType) filter.jobType = employmentType;
    if (category) filter.category = category;
    if (jobLevel) filter.experienceLevel = jobLevel;
    if (workMode) filter.workMode = workMode;
    if (salaryMin) filter.salaryMin = { $gte: salaryMin };
    if (salaryMax) filter.salaryMax = { $lte: salaryMax };
    if (skills && skills.length > 0) {
      filter.requiredSkills = { $in: skills };
    }

    if (q) {
      return this.jobService.search(q, filter);
    }

    return this.jobService.findAll(filter, page, limit, sortBy, order);
  }

  @Public()
  @Get('search')
  async searchJobs(@Query() filterDto: JobFilterDto) {
    const { q = '', ...filters } = filterDto;
    
    const filter: FilterQuery<Job> = { isActive: true, status: 'active' };
    
    if (filters.location) filter.location = { $regex: filters.location, $options: 'i' };
    if (filters.employmentType) filter.jobType = filters.employmentType;
    if (filters.category) filter.category = filters.category;
    if (filters.jobLevel) filter.experienceLevel = filters.jobLevel;
    if (filters.workMode) filter.workMode = filters.workMode;

    return this.jobService.search(q, filter);
  }

  @Public()
  @Get(':id')
  async getJob(@Param('id') id: string) {
    await this.jobService.incrementViews(id);
    return this.jobService.findById(id);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Get('company/:companyId')
  async getJobsByCompany(@Param('companyId') companyId: string) {
    return this.jobService.findByCompany(companyId);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Post()
  async createJob(
    @CurrentUser() company: any,
    @Body() createJobDto: CreateJobDto,
  ) {
    return this.jobService.create({
      ...createJobDto,
      companyId: company.companyId,
    });
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Put(':id')
  async updateJob(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @Body() updateJobDto: UpdateJobDto,
  ) {
    return this.jobService.update(id, company.companyId, updateJobDto);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Delete(':id')
  async deleteJob(@Param('id') id: string, @CurrentUser() company: any) {
    await this.jobService.delete(id, company.companyId);
    return { message: 'Job deleted successfully' };
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Patch(':id/status')
  async updateJobStatus(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @Body('status') status: string,
  ) {
    return this.jobService.update(id, company.companyId, { status });
  }

  @Public()
  @Get(':id/stats')
  async getJobStats(@Param('id') id: string) {
    const job = await this.jobService.findById(id);
    return {
      views: job.viewsCount,
      applications: job.applicationsCount,
    };
  }
}
