import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

// export type UserDocument = User & Document;
export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  firstName: string;

  @Prop({ required: true })
  lastName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  phone: string;

  @Prop()
  gender: string;

  @Prop()
  location: string;

  @Prop()
  bio: string;

  @Prop()
  profilePicture: string;

  @Prop()
  resumeUrl: string;

  @Prop({ type: [String], default: [] })
  skills: string[];

  @Prop()
  experience: string;

  @Prop()
  education: string;

  @Prop({ type: [String], default: [] })
  preferredJobTypes: string[];

  @Prop({ type: [String], default: [] })
  preferredLocations: string[];

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  emailVerified: boolean;

  @Prop()
  provider: string; // google, microsoft, local

  @Prop()
  providerId: string;

  @Prop()
  lastLogin: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
