import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, HydratedDocument } from 'mongoose';

// export type CompanyDocument = Company & Document;
export type CompanyDocument = HydratedDocument<Company>;

@Schema({ timestamps: true })
export class Company {
  @Prop({ required: true })
  companyName: string;

  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop()
  logo: string;

  @Prop()
  website: string;

  @Prop()
  industry: string;

  @Prop()
  companySize: string;

  @Prop({ type: [String], default: [] })
  location: string[];

  @Prop({ type: [String], default: [] })
  techStack: string[];

  @Prop()
  description: string;

  @Prop()
  foundedYear: string;

  @Prop()
  phone: string;

  @Prop({ type: [String], default: [] })
  benefits: string[];

  @Prop({ type: [String], default: [] })
  socialLinks: string[];

  @Prop()
  provider: string; // google, microsoft, local

  @Prop()
  providerId: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop()
  lastLogin: Date;
}

export const CompanySchema = SchemaFactory.createForClass(Company);
