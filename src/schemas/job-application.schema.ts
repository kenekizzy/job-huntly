import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type JobApplicationDocument = JobApplication & Document;

@Schema({ timestamps: true })
export class JobApplication {
  @Prop({ type: Types.ObjectId, ref: 'Job', required: true })
  jobId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  resumeUrl: string;

  @Prop()
  coverLetter: string;

  @Prop({ default: 'pending' })
  status: string; // pending, reviewed, shortlisted, interview, rejected, accepted

  @Prop({ type: [String], default: [] })
  attachments: string[];

  @Prop()
  notes: string;

  @Prop()
  reviewedAt: Date;

  @Prop({ type: Types.ObjectId, ref: 'Company' })
  reviewedBy: Types.ObjectId;

  @Prop()
  rejectionReason: string;

  @Prop({ default: false })
  isWithdrawn: boolean;

  @Prop()
  withdrawnAt: Date;
}

export const JobApplicationSchema = SchemaFactory.createForClass(JobApplication);
