import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { CompanyService } from '../../companies/company.service';

@Injectable()
export class JwtCompanyStrategy extends PassportStrategy(
  Strategy,
  'jwt-company',
) {
  constructor(
    private readonly companyService: CompanyService,
    private readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') || 'your-secret-key',
    });
  }

  async validate(payload: any) {
    if (payload.type !== 'company') {
      throw new UnauthorizedException('Invalid token type');
    }

    const company = await this.companyService.findById(payload.sub);
    if (!company || !company.isActive) {
      throw new UnauthorizedException('Company not found or inactive');
    }

    return {
      companyId: payload.sub,
      email: payload.email,
      type: payload.type,
    };
  }
}
