import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import { Job, JobDocument } from '../schemas/job.schema';

@Injectable()
export class JobRepository {
  constructor(@InjectModel(Job.name) private jobModel: Model<JobDocument>) {}

  async create(jobData: Partial<Job>): Promise<JobDocument> {
    const job = new this.jobModel(jobData);
    return job.save();
  }

  async findById(id: string): Promise<JobDocument | null> {
    return this.jobModel.findById(id).populate('companyId', '-password').exec();
  }

  async findAll(
    filter: FilterQuery<Job> = {},
    page: number = 1,
    limit: number = 10,
    sortBy: string = 'createdAt',
    order: 'asc' | 'desc' = 'desc',
  ): Promise<{ jobs: JobDocument[]; total: number }> {
    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [jobs, total] = await Promise.all([
      this.jobModel
        .find(filter)
        .populate('companyId', '-password')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.jobModel.countDocuments(filter).exec(),
    ]);

    return { jobs, total };
  }

  async findByCompany(companyId: string): Promise<JobDocument[]> {
    return this.jobModel.find({ companyId, isActive: true }).populate('companyId', '-password').exec();
  }

  async update(id: string, jobData: Partial<Job>): Promise<JobDocument | null> {
    return this.jobModel.findByIdAndUpdate(id, jobData, { new: true }).exec();
  }

  async delete(id: string): Promise<JobDocument | null> {
    return this.jobModel.findByIdAndDelete(id).exec();
  }

  async softDelete(id: string): Promise<JobDocument | null> {
    return this.jobModel
      .findByIdAndUpdate(id, { isActive: false, status: 'closed' }, { new: true })
      .exec();
  }

  async incrementViews(id: string): Promise<void> {
    await this.jobModel.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } }).exec();
  }

  async incrementApplications(id: string): Promise<void> {
    await this.jobModel
      .findByIdAndUpdate(id, { $inc: { applicationsCount: 1 } })
      .exec();
  }

  async search(
    searchQuery: string,
    filters: FilterQuery<Job> = {},
  ): Promise<JobDocument[]> {
    const query: FilterQuery<Job> = {
      ...filters,
      $or: [
        { title: { $regex: searchQuery, $options: 'i' } },
        { description: { $regex: searchQuery, $options: 'i' } },
        { category: { $regex: searchQuery, $options: 'i' } },
      ],
    };

    return this.jobModel.find(query).populate('companyId').exec();
  }
}
