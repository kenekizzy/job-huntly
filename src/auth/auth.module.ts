import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { CompanyAuthService } from './company-auth.service';
import { CompanyAuthController } from './company-auth.controller';
import { UsersModule } from '../users/users.module';
import { CompaniesModule } from '../companies/companies.module';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtCompanyStrategy } from './strategies/jwt-company.strategy';
import { GoogleStrategy } from './strategies/google.strategy';
import { GoogleCompanyStrategy } from './strategies/google-company.strategy';
import { MicrosoftStrategy } from './strategies/microsoft.strategy';
import { MicrosoftCompanyStrategy } from './strategies/microsoft-company.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { JwtCompanyAuthGuard } from './guards/jwt-company-auth.guard';
import { MailerModule } from 'src/mailer/mailer.module';

@Module({
  imports: [
    UsersModule,
    CompaniesModule,
    MailerModule,
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key',
        signOptions: { expiresIn: '15m' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController, CompanyAuthController],
  providers: [
    AuthService,
    CompanyAuthService,
    JwtStrategy,
    JwtCompanyStrategy,
    GoogleStrategy,
    GoogleCompanyStrategy,
    MicrosoftStrategy,
    MicrosoftCompanyStrategy,
    JwtAuthGuard,
    JwtCompanyAuthGuard,
  ],
  exports: [AuthService, CompanyAuthService, JwtAuthGuard, JwtCompanyAuthGuard],
})
export class AuthModule {}
