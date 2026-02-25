import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CompanyAuthService } from './company-auth.service';
import { RegisterCompanyDto, LoginCompanyDto } from './dto';
import { JwtCompanyAuthGuard } from './guards/jwt-company-auth.guard';
import { GoogleCompanyAuthGuard } from './guards/google-company-auth.guard';
import { MicrosoftCompanyAuthGuard } from './guards/microsoft-company-auth.guard';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger/dist/decorators';
import { CurrentUser, Public } from './decorators';

@ApiTags('Company Auth')
@Controller('auth/company')
export class CompanyAuthController {
  constructor(private readonly companyAuthService: CompanyAuthService) {}

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new company' })
  @ApiResponse({ status: 201, description: 'Company registered successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async register(@Body() registerDto: RegisterCompanyDto) {
    return this.companyAuthService.register(registerDto);
  }

  @Public()
  @Post('verify-email')
  @ApiOperation({ summary: 'Verify company email' })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  @ApiResponse({ status: 404, description: 'Company not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async verifyEmail(@Body('token') token: string) {
    return this.companyAuthService.verifyCompanyEmail(token);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login company' })
  @ApiResponse({ status: 200, description: 'Company logged in successfully' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({ status: 404, description: 'Company not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async login(@Body() loginDto: LoginCompanyDto) {
    return this.companyAuthService.login(loginDto);
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleCompanyAuthGuard)
  async googleAuth() {
    // Initiates Google OAuth flow
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleCompanyAuthGuard)
  async googleAuthCallback(@Req() req: any, @Res() res: Response) {
    const result = await this.companyAuthService.oauthLogin(req.user);
    const redirectUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/company/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
    return res.redirect(redirectUrl);
  }

  @Public()
  @Get('microsoft')
  @UseGuards(MicrosoftCompanyAuthGuard)
  async microsoftAuth() {
    // Initiates Microsoft OAuth flow
  }

  @Public()
  @Get('microsoft/callback')
  @UseGuards(MicrosoftCompanyAuthGuard)
  async microsoftAuthCallback(@Req() req: any, @Res() res: Response) {
    const result = await this.companyAuthService.oauthLogin(req.user);
    const redirectUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/company/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
    return res.redirect(redirectUrl);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Get('me')
  async getProfile(@CurrentUser() company: any) {
    // return this.companyAuthService.validateCompany(company.companyId);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async refreshToken(@CurrentUser() company: any) {
    return this.companyAuthService.refreshToken(company.companyId);
  }

  @UseGuards(JwtCompanyAuthGuard)
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout() {
    return { message: 'Logged out successfully' };
  }
}
