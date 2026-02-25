import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { ApplicationRepository } from './application.repository';
import { JobService } from '../jobs/job.service';
import {
  JobApplication,
  JobApplicationDocument,
} from '../schemas/job-application.schema';
import { FilterQuery } from 'mongoose';

@Injectable()
export class ApplicationService {
  constructor(
    private readonly applicationRepository: ApplicationRepository,
    private readonly jobService: JobService,
  ) {}

  async create(
    applicationData: Partial<JobApplication>,
  ): Promise<JobApplicationDocument> {
    // Check if user already applied
    const existingApplication = await this.applicationRepository.findOne({
      userId: applicationData.userId,
      jobId: applicationData.jobId,
      isWithdrawn: false,
    });

    if (existingApplication) {
      throw new ConflictException('You have already applied to this job');
    }

    // Get job details to set companyId
    const jobId = applicationData.jobId?.toString() || '';
    const job = await this.jobService.findById(jobId);

    if(!job){
      throw new NotFoundException('Job not found');
    }

    const application = await this.applicationRepository.create({
      ...applicationData,
      companyId: job.companyId,
    });

    // Increment job applications count
    await this.jobService.incrementApplications(job._id.toString());

    return application;
  }

  async findById(id: string): Promise<JobApplicationDocument> {
    const application = await this.applicationRepository.findById(id);
    if (!application) {
      throw new NotFoundException('Application not found');
    }
    return application;
  }

  async findByUser(userId: string): Promise<JobApplicationDocument[]> {
    return this.applicationRepository.findByUser(userId);
  }

  async findByCompany(companyId: string): Promise<JobApplicationDocument[]> {
    return this.applicationRepository.findByCompany(companyId);
  }

  async findByJob(jobId: string): Promise<JobApplicationDocument[]> {
    return this.applicationRepository.findByJob(jobId);
  }

  async updateStatus(
    id: string,
    companyId: string,
    status: string,
    reviewedBy?: string,
  ): Promise<JobApplicationDocument> {
    const application = await this.findById(id);

    if (application.companyId.toString() !== companyId) {
      throw new ForbiddenException(
        'You can only update applications for your company',
      );
    }

    const updatedApplication = await this.applicationRepository.update(id, {
      status,
      reviewedAt: new Date(),
      reviewedBy: reviewedBy as any,
    });

    if (!updatedApplication) {
      throw new NotFoundException('Application not found');
    }

    return updatedApplication;
  }

  async withdraw(id: string, userId: string): Promise<void> {
    const application = await this.findById(id);

    if (application.userId.toString() !== userId) {
      throw new ForbiddenException('You can only withdraw your own applications');
    }

    await this.applicationRepository.withdraw(id);
  }

  async addNotes(
    id: string,
    companyId: string,
    notes: string,
  ): Promise<JobApplicationDocument> {
    const application = await this.findById(id);

    if (application.companyId.toString() !== companyId) {
      throw new ForbiddenException(
        'You can only add notes to applications for your company',
      );
    }

    const updatedApplication = await this.applicationRepository.update(id, {
      notes,
    });

    if (!updatedApplication) {
      throw new NotFoundException('Application not found');
    }

    return updatedApplication;
  }

  async filterApplications(
    filter: FilterQuery<JobApplication>,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    applications: JobApplicationDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const { applications, total } =
      await this.applicationRepository.findWithFilters(filter, page, limit);

    return {
      applications,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getApplicationStats(userId: string): Promise<any> {
    const [pending, reviewed, shortlisted, interview, rejected, accepted] =
      await Promise.all([
        this.applicationRepository.countByStatus(userId, 'pending'),
        this.applicationRepository.countByStatus(userId, 'reviewed'),
        this.applicationRepository.countByStatus(userId, 'shortlisted'),
        this.applicationRepository.countByStatus(userId, 'interview'),
        this.applicationRepository.countByStatus(userId, 'rejected'),
        this.applicationRepository.countByStatus(userId, 'accepted'),
      ]);

    return {
      total: pending + reviewed + shortlisted + interview + rejected + accepted,
      pending,
      reviewed,
      shortlisted,
      interview,
      rejected,
      accepted,
    };
  }
}
