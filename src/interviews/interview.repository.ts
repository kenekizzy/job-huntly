import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, FilterQuery } from 'mongoose';
import { Interview, InterviewDocument } from '../schemas/interview.schema';

@Injectable()
export class InterviewRepository {
  constructor(
    @InjectModel(Interview.name)
    private interviewModel: Model<InterviewDocument>,
  ) {}

  async create(interviewData: Partial<Interview>): Promise<InterviewDocument> {
    const interview = new this.interviewModel(interviewData);
    return interview.save();
  }

  async findById(id: string): Promise<InterviewDocument | null> {
    return this.interviewModel
      .findById(id)
      .populate('applicationId')
      .populate('jobId')
      .populate('userId')
      .populate('companyId')
      .exec();
  }

  async findByUser(userId: string): Promise<InterviewDocument[]> {
    return this.interviewModel
      .find({ userId })
      .populate('jobId')
      .populate('companyId')
      .sort({ scheduledAt: 1 })
      .exec();
  }

  async findByCompany(companyId: string): Promise<InterviewDocument[]> {
    return this.interviewModel
      .find({ companyId })
      .populate('jobId')
      .populate('userId')
      .sort({ scheduledAt: 1 })
      .exec();
  }

  async findUpcoming(
    userId?: string,
    companyId?: string,
  ): Promise<InterviewDocument[]> {
    const filter: FilterQuery<Interview> = {
      scheduledAt: { $gte: new Date() },
      status: 'scheduled',
    };

    if (userId) filter.userId = userId;
    if (companyId) filter.companyId = companyId;

    return this.interviewModel
      .find(filter)
      .populate('jobId')
      .populate('userId')
      .populate('companyId')
      .sort({ scheduledAt: 1 })
      .exec();
  }

  async update(
    id: string,
    interviewData: Partial<Interview>,
  ): Promise<InterviewDocument | null> {
    return this.interviewModel
      .findByIdAndUpdate(id, interviewData, { new: true })
      .populate('jobId')
      .populate('userId')
      .populate('companyId')
      .exec();
  }

  async cancel(
    id: string,
    cancelledBy: string,
    reason?: string,
  ): Promise<InterviewDocument | null> {
    return this.interviewModel
      .findByIdAndUpdate(
        id,
        {
          status: 'cancelled',
          cancelledBy,
          cancellationReason: reason,
        },
        { new: true },
      )
      .exec();
  }

  async complete(
    id: string,
    feedback?: string,
    rating?: number,
  ): Promise<InterviewDocument | null> {
    return this.interviewModel
      .findByIdAndUpdate(
        id,
        {
          status: 'completed',
          completedAt: new Date(),
          feedback,
          rating,
        },
        { new: true },
      )
      .exec();
  }

  async getCalendar(
    userId?: string,
    companyId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<InterviewDocument[]> {
    const filter: FilterQuery<Interview> = {};

    if (userId) filter.userId = userId;
    if (companyId) filter.companyId = companyId;

    if (startDate || endDate) {
      filter.scheduledAt = {};
      if (startDate) filter.scheduledAt.$gte = startDate;
      if (endDate) filter.scheduledAt.$lte = endDate;
    }

    return this.interviewModel
      .find(filter)
      .populate('jobId')
      .populate('userId')
      .populate('companyId')
      .sort({ scheduledAt: 1 })
      .exec();
  }
}
