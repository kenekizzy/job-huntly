import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { JwtCompanyAuthGuard } from '../auth/guards/jwt-company-auth.guard';
import { CurrentUser } from '../auth/decorators';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @UseGuards(JwtAuthGuard)
  @Get('stats')
  async getUserStats(@CurrentUser() user: any) {
    return this.dashboardService.getUserDashboardStats(user.userId);
  }
}

@Controller('company-dashboard')
export class CompanyDashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @UseGuards(JwtCompanyAuthGuard)
  @Get('stats')
  async getCompanyStats(@CurrentUser() company: any) {
    return this.dashboardService.getCompanyDashboardStats(company.companyId);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Get('analytics')
  async getCompanyAnalytics(
    @CurrentUser() company: any,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.dashboardService.getCompanyAnalytics(
      company.companyId,
      dateFrom ? new Date(dateFrom) : undefined,
      dateTo ? new Date(dateTo) : undefined,
    );
  }
}
