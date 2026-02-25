import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleCompanyStrategy extends PassportStrategy(
  Strategy,
  'google-company',
) {
  constructor(private configService: ConfigService) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID') || 'dummy',
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET') || 'dummy',
      callbackURL:
        configService.get<string>('GOOGLE_COMPANY_CALLBACK_URL') ||
        'http://localhost:3001/api/auth/company/google/callback',
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: VerifyCallback,
  ): Promise<any> {
    const { name, emails, photos } = profile;
    const company = {
      email: emails[0].value,
      name: name.givenName + ' ' + name.familyName,
      logo: photos[0]?.value,
      provider: 'google',
      providerId: profile.id,
    };
    done(null, company);
  }
}
