import { Injectable, NotFoundException } from '@nestjs/common';
import { CompanyRepository } from './company.repository';
import { Company, CompanyDocument } from '../schemas/company.schema';

@Injectable()
export class CompanyService {
  constructor(private readonly companyRepository: CompanyRepository) {}

  async create(companyData: Partial<Company>): Promise<CompanyDocument> {
    return this.companyRepository.create(companyData);
  }

  async findAll(): Promise<CompanyDocument[]> {
    return this.companyRepository.findAll();
  }

  async findById(id: string): Promise<CompanyDocument> {
    const company = await this.companyRepository.findById(id);
    if (!company) {
      throw new NotFoundException('Company not found');
    }
    return company;
  }

  async findByEmailOrCompanyName(
    email: string,
    name: string,
  ): Promise<CompanyDocument | null> {
    return this.companyRepository.findByEmailOrCompanyName(email, name);
  }

  async findByEmail(email: string): Promise<CompanyDocument | null> {
    return this.companyRepository.findByEmail(email);
  }

  async update(
    id: string,
    companyData: Partial<Company>,
  ): Promise<CompanyDocument> {
    const company = await this.companyRepository.update(id, companyData);
    if (!company) {
      throw new NotFoundException('Company not found');
    }
    
    return company;
  }

  async delete(id: string): Promise<void> {
    const company = await this.companyRepository.softDelete(id);
    if (!company) {
      throw new NotFoundException('Company not found');
    }
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.companyRepository.updateLastLogin(id);
  }
}
