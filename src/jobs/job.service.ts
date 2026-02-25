import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { JobRepository } from './job.repository';
import { Job, JobDocument } from '../schemas/job.schema';
import { FilterQuery } from 'mongoose';

@Injectable()
export class JobService {
  constructor(private readonly jobRepository: JobRepository) {}

  async create(jobData: Partial<Job>): Promise<JobDocument> {
    return this.jobRepository.create(jobData);
  }

  async findById(id: string): Promise<JobDocument> {
    const job = await this.jobRepository.findById(id);
    if (!job) {
      throw new NotFoundException('Job not found');
    }
    return job;
  }

  async findAll(
    filter: FilterQuery<Job> = {},
    page: number = 1,
    limit: number = 10,
    sortBy: string = 'createdAt',
    order: 'asc' | 'desc' = 'desc',
  ): Promise<{ jobs: JobDocument[]; total: number; page: number; totalPages: number }> {
    const { jobs, total } = await this.jobRepository.findAll(
      filter,
      page,
      limit,
      sortBy,
      order,
    );

    return {
      jobs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByCompany(companyId: string): Promise<JobDocument[]> {
    return this.jobRepository.findByCompany(companyId);
  }

  async update(
    id: string,
    companyId: string,
    jobData: Partial<Job>,
  ): Promise<JobDocument> {
    const job = await this.findById(id);
    
    if (job.companyId.toString() !== companyId) {
      throw new ForbiddenException('You can only update your own jobs');
    }

    const updatedJob = await this.jobRepository.update(id, jobData);
    if (!updatedJob) {
      throw new NotFoundException('Job not found');
    }
    return updatedJob;
  }

  async delete(id: string, companyId: string): Promise<void> {
    const job = await this.findById(id);
    
    if (job.companyId.toString() !== companyId) {
      throw new ForbiddenException('You can only delete your own jobs');
    }

    await this.jobRepository.softDelete(id);
  }

  async incrementViews(id: string): Promise<void> {
    await this.jobRepository.incrementViews(id);
  }

  async incrementApplications(id: string): Promise<void> {
    await this.jobRepository.incrementApplications(id);
  }

  async search(
    searchQuery: string,
    filters: FilterQuery<Job> = {},
  ): Promise<JobDocument[]> {
    return this.jobRepository.search(searchQuery, filters);
  }
}
