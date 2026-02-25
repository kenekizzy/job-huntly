import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JobApplication } from '../schemas/job-application.schema';
import { Job } from '../schemas/job.schema';
import { Interview } from '../schemas/interview.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(JobApplication.name)
    private applicationModel: Model<JobApplication>,
    @InjectModel(Job.name) private jobModel: Model<Job>,
    @InjectModel(Interview.name) private interviewModel: Model<Interview>,
  ) {}

  async getUserDashboardStats(userId: string): Promise<any> {
    const [
      totalApplications,
      inReview,
      interviewed,
      offered,
      hired,
      declined,
      upcomingInterviews,
      recentApplications,
    ] = await Promise.all([
      this.applicationModel
        .countDocuments({ userId, isWithdrawn: false })
        .exec(),
      this.applicationModel
        .countDocuments({
          userId,
          status: { $in: ['pending', 'reviewed'] },
          isWithdrawn: false,
        })
        .exec(),
      this.applicationModel
        .countDocuments({
          userId,
          status: 'interview',
          isWithdrawn: false,
        })
        .exec(),
      this.applicationModel
        .countDocuments({
          userId,
          status: 'shortlisted',
          isWithdrawn: false,
        })
        .exec(),
      this.applicationModel
        .countDocuments({
          userId,
          status: 'accepted',
          isWithdrawn: false,
        })
        .exec(),
      this.applicationModel
        .countDocuments({
          userId,
          status: 'rejected',
          isWithdrawn: false,
        })
        .exec(),
      this.interviewModel
        .find({
          userId,
          scheduledAt: { $gte: new Date() },
          status: 'scheduled',
        })
        .populate('jobId')
        .populate('companyId')
        .sort({ scheduledAt: 1 })
        .limit(5)
        .exec(),
      this.applicationModel
        .find({ userId, isWithdrawn: false })
        .populate('jobId')
        .populate('companyId')
        .sort({ createdAt: -1 })
        .limit(5)
        .exec(),
    ]);

    return {
      totalApplications,
      inReview,
      interviewed,
      offered,
      hired,
      declined,
      upcomingInterviews,
      recentApplications,
    };
  }

  async getCompanyDashboardStats(companyId: string): Promise<any> {
    const [
      activeJobs,
      closedJobs,
      draftJobs,
      totalApplications,
      pendingApplications,
      shortlistedApplications,
      interviewApplications,
      upcomingInterviews,
      recentApplications,
      topPerformingJobs,
    ] = await Promise.all([
      this.jobModel
        .countDocuments({ companyId, status: 'active', isActive: true })
        .exec(),
      this.jobModel
        .countDocuments({ companyId, status: 'closed' })
        .exec(),
      this.jobModel
        .countDocuments({ companyId, status: 'draft', isActive: true })
        .exec(),
      this.applicationModel
        .countDocuments({ companyId, isWithdrawn: false })
        .exec(),
      this.applicationModel
        .countDocuments({
          companyId,
          status: 'pending',
          isWithdrawn: false,
        })
        .exec(),
      this.applicationModel
        .countDocuments({
          companyId,
          status: 'shortlisted',
          isWithdrawn: false,
        })
        .exec(),
      this.applicationModel
        .countDocuments({
          companyId,
          status: 'interview',
          isWithdrawn: false,
        })
        .exec(),
      this.interviewModel
        .find({
          companyId,
          scheduledAt: { $gte: new Date() },
          status: 'scheduled',
        })
        .populate('jobId')
        .populate('userId')
        .sort({ scheduledAt: 1 })
        .limit(5)
        .exec(),
      this.applicationModel
        .find({ companyId, isWithdrawn: false })
        .populate('jobId')
        .populate('userId')
        .sort({ createdAt: -1 })
        .limit(10)
        .exec(),
      this.jobModel
        .find({ companyId, isActive: true })
        .sort({ applicationsCount: -1, viewsCount: -1 })
        .limit(5)
        .exec(),
    ]);

    return {
      totalJobs: {
        active: activeJobs,
        closed: closedJobs,
        draft: draftJobs,
      },
      totalApplications,
      applicationsByStatus: {
        pending: pendingApplications,
        shortlisted: shortlistedApplications,
        interview: interviewApplications,
      },
      upcomingInterviews,
      recentApplications,
      topPerformingJobs,
    };
  }

  async getCompanyAnalytics(
    companyId: string,
    dateFrom?: Date,
    dateTo?: Date,
  ): Promise<any> {
    const dateFilter: any = { companyId };
    if (dateFrom || dateTo) {
      dateFilter.createdAt = {};
      if (dateFrom) dateFilter.createdAt.$gte = dateFrom;
      if (dateTo) dateFilter.createdAt.$lte = dateTo;
    }

    const [
      applicationsByStatus,
      applicationsByJob,
      interviewsByStatus,
      jobViews,
    ] = await Promise.all([
      this.applicationModel
        .aggregate([
          { $match: dateFilter },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .exec(),
      this.applicationModel
        .aggregate([
          { $match: dateFilter },
          {
            $group: {
              _id: '$jobId',
              count: { $sum: 1 },
            },
          },
          {
            $lookup: {
              from: 'jobs',
              localField: '_id',
              foreignField: '_id',
              as: 'job',
            },
          },
          { $unwind: '$job' },
          { $sort: { count: -1 } },
          { $limit: 10 },
        ])
        .exec(),
      this.interviewModel
        .aggregate([
          { $match: { companyId, ...dateFilter } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ])
        .exec(),
      this.jobModel
        .find({ companyId })
        .select('title viewsCount applicationsCount')
        .sort({ viewsCount: -1 })
        .limit(10)
        .exec(),
    ]);

    return {
      applicationsByStatus,
      applicationsByJob,
      interviewsByStatus,
      jobViews,
    };
  }
}
