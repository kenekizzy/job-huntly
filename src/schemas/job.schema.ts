import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type JobDocument = Job & Document;

@Schema({ timestamps: true })
export class Job {
  @Prop({ type: Types.ObjectId, ref: 'Company', required: true })
  companyId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  jobType: string; // Full-time, Part-time, Contract, Internship

  @Prop()
  workMode: string; // Remote, On-site, Hybrid

  @Prop({ required: true })
  category: string;

  @Prop({ type: [String], default: [] })
  requiredSkills: string[];

  @Prop()
  experienceLevel: string; // Entry, Mid, Senior

  @Prop()
  minExperience: number;

  @Prop()
  maxExperience: number;

  @Prop()
  salaryMin: number;

  @Prop()
  salaryMax: number;

  @Prop()
  salaryCurrency: string;

  @Prop()
  salaryPeriod: string; // Hourly, Monthly, Yearly

  @Prop()
  responsibilities: string;

  @Prop()
  qualifications: string;

  @Prop()
  benefits: string;

  @Prop({ default: 0 })
  applicationsCount: number;

  @Prop({ default: 0 })
  viewsCount: number;

  @Prop({ default: 'active' })
  status: string; // active, closed, draft

  @Prop()
  deadline: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const JobSchema = SchemaFactory.createForClass(Job);
