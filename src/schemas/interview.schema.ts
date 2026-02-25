import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type InterviewDocument = Interview & Document;

@Schema({ timestamps: true })
export class Interview {
  @Prop({ type: Types.ObjectId, ref: 'JobApplication', required: true })
  applicationId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  scheduledAt: Date;

  @Prop()
  duration: number; // in minutes

  @Prop({ required: true })
  type: string; // phone, video, in-person

  @Prop()
  location: string;

  @Prop()
  meetingLink: string;

  @Prop()
  interviewerName: string;

  @Prop()
  interviewerEmail: string;

  @Prop()
  notes: string;

  @Prop({ default: 'scheduled' })
  status: string; // scheduled, completed, cancelled, rescheduled

  @Prop()
  feedback: string;

  @Prop()
  rating: number;

  @Prop()
  cancelledBy: string;

  @Prop()
  cancellationReason: string;

  @Prop()
  completedAt: Date;
}

export const InterviewSchema = SchemaFactory.createForClass(Interview);
