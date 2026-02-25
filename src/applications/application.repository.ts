import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import {
  JobApplication,
  JobApplicationDocument,
} from '../schemas/job-application.schema';

@Injectable()
export class ApplicationRepository {
  constructor(
    @InjectModel(JobApplication.name)
    private applicationModel: Model<JobApplicationDocument>,
  ) {}

  async create(
    applicationData: Partial<JobApplication>,
  ): Promise<JobApplicationDocument> {
    const application = new this.applicationModel(applicationData);
    return application.save();
  }

  async findById(id: string): Promise<JobApplicationDocument | null> {
    return this.applicationModel
      .findById(id)
      .populate('jobId')
      .populate('userId')
      .populate('companyId')
      .exec();
  }

  async findByUser(userId: string): Promise<JobApplicationDocument[]> {
    return this.applicationModel
      .find({ userId, isWithdrawn: false })
      .populate('jobId')
      .populate('companyId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByCompany(companyId: string): Promise<JobApplicationDocument[]> {
    return this.applicationModel
      .find({ companyId, isWithdrawn: false })
      .populate('jobId')
      .populate('userId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByJob(jobId: string): Promise<JobApplicationDocument[]> {
    return this.applicationModel
      .find({ jobId, isWithdrawn: false })
      .populate('userId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(
    filter: FilterQuery<JobApplication>,
  ): Promise<JobApplicationDocument | null> {
    return this.applicationModel.findOne(filter).exec();
  }

  async update(
    id: string,
    applicationData: Partial<JobApplication>,
  ): Promise<JobApplicationDocument | null> {
    return this.applicationModel
      .findByIdAndUpdate(id, applicationData, { new: true })
      .populate('jobId')
      .populate('userId')
      .populate('companyId')
      .exec();
  }

  async delete(id: string): Promise<JobApplicationDocument | null> {
    return this.applicationModel.findByIdAndDelete(id).exec();
  }

  async withdraw(id: string): Promise<JobApplicationDocument | null> {
    return this.applicationModel
      .findByIdAndUpdate(
        id,
        { isWithdrawn: true, withdrawnAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async countByStatus(
    userId: string,
    status: string,
  ): Promise<number> {
    return this.applicationModel
      .countDocuments({ userId, status, isWithdrawn: false })
      .exec();
  }

  async findWithFilters(
    filter: FilterQuery<JobApplication>,
    page: number = 1,
    limit: number = 10,
  ): Promise<{ applications: JobApplicationDocument[]; total: number }> {
    const skip = (page - 1) * limit;

    const [applications, total] = await Promise.all([
      this.applicationModel
        .find(filter)
        .populate('jobId')
        .populate('userId')
        .populate('companyId')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.applicationModel.countDocuments(filter).exec(),
    ]);

    return { applications, total };
  }
}
