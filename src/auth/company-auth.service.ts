/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CompanyService } from '../companies/company.service';
import { ConfigService } from '@nestjs/config';
import { EmailService } from 'src/mailer/mailer.service';
import { RegisterCompanyDto, LoginCompanyDto } from './dto';
import { Company } from 'src/schemas';

@Injectable()
export class CompanyAuthService {
  constructor(
    private readonly companyService: CompanyService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async register(registerDto: RegisterCompanyDto) {
    const clientUrl = this.configService.get<string>('CLIENT_URL');
    const existingCompany =
        await this.companyService.findByEmailOrCompanyName(
          registerDto.email,
          registerDto.companyName,
        );

      if (existingCompany) {
        throw new ConflictException('Company already exists');
      }

      const hashedPassword = await bcrypt.hash(registerDto.password, 10);

      const company = await this.companyService.create({
        ...registerDto,
        password: hashedPassword,
      });

      const token = await this.jwtService.signAsync({
        userId: company._id,
        email: company.email,
      });

      const verificationLink = `${clientUrl}/verify-me/token=${token}`;

      // Pause the email sending for now
      // await this.emailService.sendEmailVerification(
      //   company.email,
      //   company.firstName,
      //   verificationLink,
      // );

      return {
        company: this.sanitizeCompany(company.toObject()),
        message: 'Company Successfully created',
        verificationLink,
      };
  }

  async verifyCompanyEmail(token: string) {
    const decodedToken = await this.jwtService.verifyAsync(token);

    const company = await this.companyService.findByEmail(decodedToken.email);

    if (!company) {
      throw new UnauthorizedException('Invalid token');
    }

    await this.companyService.update(company._id.toString(), {
      isVerified: true,
    });

    // await this.emailService.sendWelcomeEmail({
    //   firstName: user.firstName,
    //   email: user.email,
    // });

    return {
      message: 'Email verification successful',
    };
  }

  async login(loginDto: LoginCompanyDto) {
    const company = await this.companyService.findByEmail(loginDto.email);
    if (!company) {
      throw new UnauthorizedException('Invalid credentials');
    }
    console.log("Company", company)

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      company.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!company.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    await this.companyService.updateLastLogin(company._id.toString());

    const tokens = await this.generateTokens(
      company._id.toString(),
      company.email,
    );

    return {
      company: this.sanitizeCompany(company.toObject()),
      ...tokens,
    };
  }

  async refreshToken(companyId: string) {
    const company = await this.companyService.findById(companyId);
    if (!company || !company.isActive) {
      throw new UnauthorizedException('Invalid token');
    }

    return this.generateTokens(company._id.toString(), company.email);
  }

  async oauthLogin(oauthCompany: any) {
    let company = await this.companyService.findByEmail(oauthCompany.email);

    if (!company) {
      // Create new company from OAuth data
      company = await this.companyService.create({
        email: oauthCompany.email,
        companyName: oauthCompany.name,
        logo: oauthCompany.logo,
        provider: oauthCompany.provider,
        providerId: oauthCompany.providerId,
        password: Math.random().toString(36), // Random password for OAuth companies
        isVerified: true, // OAuth emails are pre-verified
      });
    } else if (!company.provider) {
      // Link OAuth to existing account
      await this.companyService.update(company._id.toString(), {
        provider: oauthCompany.provider,
        providerId: oauthCompany.providerId,
        isVerified: true,
      });
    }

    await this.companyService.updateLastLogin(company._id.toString());

    const tokens = await this.generateTokens(
      company._id.toString(),
      company.email,
    );

    return {
      company: this.sanitizeCompany(company),
      ...tokens,
    };
  }

  private async generateTokens(companyId: string, email: string) {
    const payload = { sub: companyId, email, type: 'company' };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, { expiresIn: '15m' }),
      this.jwtService.signAsync(payload, { expiresIn: '7d' }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private sanitizeCompany(company: Partial<Company>) {
    const { password, ...sanitized } = company;
    return sanitized;
  }
}
