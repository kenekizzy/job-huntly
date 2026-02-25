import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Company, CompanyDocument } from '../schemas/company.schema';

@Injectable()
export class CompanyRepository {
  constructor(
    @InjectModel(Company.name) private companyModel: Model<CompanyDocument>,
  ) {}

  async create(companyData: Partial<Company>): Promise<CompanyDocument> {
    const company = await this.companyModel.create(companyData);
    return company;
  }

  async findById(id: string): Promise<CompanyDocument | null> {
    return this.companyModel.findById(id).select('-password').exec();
  }

  async findByEmailOrCompanyName(
    email: string,
    name: string,
  ): Promise<CompanyDocument | null> {
    return this.companyModel
      .findOne({
        $or: [{ email: email }, { name: name }],
      })
      .select('-password')
      .exec();
  }

  async findByEmail(email: string): Promise<CompanyDocument | null> {
    return this.companyModel.findOne({ email: email }).exec();
  }

  async findAll(): Promise<CompanyDocument[]> {
    return this.companyModel.find({ isActive: true }).select('-password').exec();
  }

  async update(
    id: string,
    companyData: Partial<Company>,
  ): Promise<CompanyDocument | null> {
    return this.companyModel
      .findByIdAndUpdate(id, companyData, { new: true })
      .exec();
  }

  async delete(id: string): Promise<CompanyDocument | null> {
    return this.companyModel.findByIdAndDelete(id).exec();
  }

  async softDelete(id: string): Promise<CompanyDocument | null> {
    return this.companyModel
      .findByIdAndUpdate(id, { isActive: false }, { new: true })
      .exec();
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.companyModel
      .findByIdAndUpdate(id, { lastLogin: new Date() })
      .exec();
  }
}
