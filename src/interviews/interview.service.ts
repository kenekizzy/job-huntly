import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InterviewRepository } from './interview.repository';
import { Interview, InterviewDocument } from '../schemas/interview.schema';
import { FilterQuery } from 'mongoose';

@Injectable()
export class InterviewService {
  constructor(private readonly interviewRepository: InterviewRepository) {}

  async create(interviewData: Partial<Interview>): Promise<InterviewDocument> {
    // Validate scheduled time is in the future
    if (
      interviewData.scheduledAt &&
      new Date(interviewData.scheduledAt) < new Date()
    ) {
      throw new BadRequestException('Interview must be scheduled in the future');
    }

    return this.interviewRepository.create(interviewData);
  }

  async findById(id: string): Promise<InterviewDocument> {
    const interview = await this.interviewRepository.findById(id);
    if (!interview) {
      throw new NotFoundException('Interview not found');
    }
    return interview;
  }

  async findByUser(userId: string): Promise<InterviewDocument[]> {
    return this.interviewRepository.findByUser(userId);
  }

  async findByCompany(companyId: string): Promise<InterviewDocument[]> {
    return this.interviewRepository.findByCompany(companyId);
  }

  async findUpcoming(
    userId?: string,
    companyId?: string,
  ): Promise<InterviewDocument[]> {
    return this.interviewRepository.findUpcoming(userId, companyId);
  }

  async update(
    id: string,
    userId: string,
    companyId: string,
    interviewData: Partial<Interview>,
  ): Promise<InterviewDocument> {
    const interview = await this.findById(id);

    // Check authorization
    const isUser = interview.userId.toString() === userId;
    const isCompany = interview.companyId.toString() === companyId;

    if (!isUser && !isCompany) {
      throw new ForbiddenException('You cannot update this interview');
    }

    const updatedInterview = await this.interviewRepository.update(
      id,
      interviewData,
    );
    if (!updatedInterview) {
      throw new NotFoundException('Interview not found');
    }
    return updatedInterview;
  }

  async cancel(
    id: string,
    userId: string,
    companyId: string,
    cancelledBy: string,
    reason?: string,
  ): Promise<InterviewDocument> {
    const interview = await this.findById(id);

    const isUser = interview.userId.toString() === userId;
    const isCompany = interview.companyId.toString() === companyId;

    if (!isUser && !isCompany) {
      throw new ForbiddenException('You cannot cancel this interview');
    }

    const cancelled = await this.interviewRepository.cancel(id, cancelledBy, reason);
    if (!cancelled) {
      throw new NotFoundException('Interview not found');
    }
    return cancelled;
  }

  async complete(
    id: string,
    companyId: string,
    feedback?: string,
    rating?: number,
  ): Promise<InterviewDocument> {
    const interview = await this.findById(id);

    if (interview.companyId.toString() !== companyId) {
      throw new ForbiddenException('You cannot complete this interview');
    }

    const completed = await this.interviewRepository.complete(id, feedback, rating);
    if (!completed) {
      throw new NotFoundException('Interview not found');
    }
    return completed;
  }

  async getCalendar(
    userId?: string,
    companyId?: string,
    startDate?: Date,
    endDate?: Date,
  ): Promise<InterviewDocument[]> {
    return this.interviewRepository.getCalendar(
      userId,
      companyId,
      startDate,
      endDate,
    );
  }
}
