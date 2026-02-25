import { Controller, Get, Patch, Param, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// Note: In production, create a separate AdminGuard to check for admin role
@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users')
  async getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @Get('companies')
  async getAllCompanies() {
    return this.adminService.getAllCompanies();
  }

  @Get('jobs')
  async getAllJobs() {
    return this.adminService.getAllJobs();
  }

  @Get('stats')
  async getPlatformStats() {
    return this.adminService.getPlatformStats();
  }

  @Patch('users/:id/verify')
  async verifyUser(@Param('id') id: string) {
    return this.adminService.verifyUser(id);
  }

  @Patch('companies/:id/verify')
  async verifyCompany(@Param('id') id: string) {
    return this.adminService.verifyCompany(id);
  }

  @Patch('jobs/:id/feature')
  async featureJob(@Param('id') id: string) {
    return this.adminService.featureJob(id);
  }
}
