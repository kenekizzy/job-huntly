import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';
import { Company } from '../schemas/company.schema';
import { Job } from '../schemas/job.schema';
import { JobApplication } from '../schemas/job-application.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Company.name) private companyModel: Model<Company>,
    @InjectModel(Job.name) private jobModel: Model<Job>,
    @InjectModel(JobApplication.name)
    private applicationModel: Model<JobApplication>,
  ) {}

  async getAllUsers() {
    return this.userModel.find().select('-password').exec();
  }

  async getAllCompanies() {
    return this.companyModel.find().select('-password').exec();
  }

  async getAllJobs() {
    return this.jobModel.find().populate('companyId').exec();
  }

  async getPlatformStats() {
    const [
      totalUsers,
      totalCompanies,
      totalJobs,
      totalApplications,
      activeJobs,
    ] = await Promise.all([
      this.userModel.countDocuments({ isActive: true }).exec(),
      this.companyModel.countDocuments({ isActive: true }).exec(),
      this.jobModel.countDocuments().exec(),
      this.applicationModel.countDocuments().exec(),
      this.jobModel.countDocuments({ status: 'active', isActive: true }).exec(),
    ]);

    return {
      totalUsers,
      totalCompanies,
      totalJobs,
      totalApplications,
      activeJobs,
    };
  }

  async verifyUser(id: string) {
    return this.userModel
      .findByIdAndUpdate(id, { emailVerified: true }, { new: true })
      .select('-password')
      .exec();
  }

  async verifyCompany(id: string) {
    return this.companyModel
      .findByIdAndUpdate(id, { isVerified: true }, { new: true })
      .select('-password')
      .exec();
  }

  async featureJob(id: string) {
    // Add featured field to job schema if needed
    return this.jobModel.findByIdAndUpdate(id, {}, { new: true }).exec();
  }
}
