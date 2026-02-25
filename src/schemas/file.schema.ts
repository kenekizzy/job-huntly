import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type FileDocument = File & Document;

@Schema({ timestamps: true })
export class File {
  @Prop({ required: true })
  filename: string;

  @Prop({ required: true })
  originalName: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  size: number;

  @Prop({ required: true })
  path: string;

  @Prop()
  url: string;

  @Prop({ required: true })
  uploadedBy: string; // user, company

  @Prop({ type: Types.ObjectId, required: true, refPath: 'uploadedBy' })
  uploaderId: Types.ObjectId;

  @Prop({ required: true })
  fileType: string; // resume, profile_picture, company_logo, attachment

  @Prop({ type: Types.ObjectId })
  relatedId: Types.ObjectId;

  @Prop()
  relatedModel: string; // Job, JobApplication, Message

  @Prop({ default: true })
  isActive: boolean;
}

export const FileSchema = SchemaFactory.createForClass(File);
