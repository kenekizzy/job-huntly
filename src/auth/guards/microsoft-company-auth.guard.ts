import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class MicrosoftCompanyAuthGuard extends AuthGuard('microsoft-company') {}
