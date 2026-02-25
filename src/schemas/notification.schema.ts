import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type NotificationDocument = Notification & Document;

@Schema({ timestamps: true })
export class Notification {
  @Prop({ required: true })
  recipientType: string; // user, company

  @Prop({ type: Types.ObjectId, required: true, refPath: 'recipientType' })
  recipientId: Types.ObjectId;

  @Prop({ required: true })
  type: string; // application, message, interview, job_update

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: Types.ObjectId })
  relatedId: Types.ObjectId;

  @Prop()
  relatedModel: string; // Job, JobApplication, Interview, Message

  @Prop()
  actionUrl: string;

  @Prop({ default: false })
  isRead: boolean;

  @Prop()
  readAt: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
