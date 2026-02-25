import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class GoogleCompanyAuthGuard extends AuthGuard('google-company') {}
