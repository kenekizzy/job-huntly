import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-microsoft';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MicrosoftCompanyStrategy extends PassportStrategy(
  Strategy,
  'microsoft-company',
) {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.get<string>('MICROSOFT_CLIENT_ID'),
      clientSecret: configService.get<string>('MICROSOFT_CLIENT_SECRET'),
      callbackURL:
        configService.get<string>('MICROSOFT_COMPANY_CALLBACK_URL') ||
        'http://localhost:3001/api/auth/company/microsoft/callback',
      scope: ['user.read'],
      tenant: 'common',
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: any,
  ): Promise<any> {
    const { name, emails } = profile;
    const company = {
      email: emails[0].value,
      name: name.givenName + ' ' + name.familyName,
      provider: 'microsoft',
      providerId: profile.id,
    };
    done(null, company);
  }
}
