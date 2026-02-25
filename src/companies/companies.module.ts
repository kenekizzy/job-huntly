import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Company, CompanySchema } from '../schemas/company.schema';
import { CompanyRepository } from './company.repository';
import { CompanyService } from './company.service';
import { CompaniesController } from './companies.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Company.name, schema: CompanySchema }]),
  ],
  controllers: [CompaniesController],
  providers: [CompanyRepository, CompanyService],
  exports: [CompanyService, CompanyRepository],
})
export class CompaniesModule {}
