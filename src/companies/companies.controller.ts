import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  UseGuards,
  Patch,
  Param,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CompanyService } from './company.service';
import { JwtCompanyAuthGuard } from '../auth/guards/jwt-company-auth.guard';
import { CurrentUser, Public } from '../auth/decorators';
import { UpdateCompanyDto, ChangePasswordDto, UpdateEmailDto } from './dto';
import * as bcrypt from 'bcrypt';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly companyService: CompanyService) {}

  @Public()
  @Get()
  async getAllCompanies() {
    return this.companyService.findAll();
  }

  @Public()
  @Get(':id')
  async getCompanyProfile(@Param('id') id: string) {
    const company = await this.companyService.findById(id);
    return company;
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Put(':id')
  async updateCompany(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @Body() updateCompanyDto: UpdateCompanyDto,
  ) {
    if (id !== company.companyId) {
      throw new ForbiddenException('You can only update your own company');
    }
    return this.companyService.update(id, updateCompanyDto);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Delete(':id')
  async deleteCompany(@Param('id') id: string, @CurrentUser() company: any) {
    if (id !== company.companyId) {
      throw new ForbiddenException('You can only delete your own company');
    }
    return this.companyService.delete(id);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Patch(':id/logo')
  @UseInterceptors(FileInterceptor('logo'))
  async updateLogo(
    @Param('id') id: string,
    @CurrentUser() company: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (id !== company.companyId) {
      throw new ForbiddenException('You can only update your own company');
    }

    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // TODO: Upload to cloud storage
    const logoUrl = `/uploads/logos/${file.filename}`;

    return this.companyService.update(id, { logo: logoUrl });
  }

  @Public()
  @Get(':id/jobs')
  async getCompanyJobs(@Param('id') id: string) {
    // TODO: Implement job listing for company
    return { message: 'Company jobs endpoint - to be implemented' };
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Put('settings/password')
  async changePassword(
    @CurrentUser() company: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const companyData = await this.companyService.findById(company.companyId);

    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      companyData.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(
      changePasswordDto.newPassword,
      10,
    );

    await this.companyService.update(company.companyId, {
      password: hashedPassword,
    });

    return { message: 'Password changed successfully' };
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Put('settings/email')
  async updateEmail(
    @CurrentUser() company: any,
    @Body() updateEmailDto: UpdateEmailDto,
  ) {
    const companyData = await this.companyService.findById(company.companyId);

    const isPasswordValid = await bcrypt.compare(
      updateEmailDto.password,
      companyData.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Password is incorrect');
    }

    const existingCompany = await this.companyService.findByEmail(
      updateEmailDto.newEmail,
    );
    if (existingCompany) {
      throw new BadRequestException('Email already in use');
    }

    await this.companyService.update(company.companyId, {
      email: updateEmailDto.newEmail,
      isVerified: false,
    });

    return { message: 'Email updated successfully' };
  }

  @Public()
  @Get()
  async searchCompanies() {
    // TODO: Implement company search with filters
    return { message: 'Company search endpoint - to be implemented' };
  }
}
