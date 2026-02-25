/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserService } from '../users/user.service';
import { User } from 'src/schemas';
import { RegisterUserDto, LoginUserDto } from './dto';
import { EmailService } from 'src/mailer/mailer.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {}

  async register(registerDto: RegisterUserDto) {
    const clientUrl = this.configService.get<string>('CLIENT_URL');
    const existingUser = await this.userService.findByEmail(
        registerDto.email,
      );
      if (existingUser) {
        throw new ConflictException('Email already exists');
      }

      const hashedPassword = await bcrypt.hash(registerDto.password, 10);

      const user = await this.userService.create({
        ...registerDto,
        password: hashedPassword,
      });

      const token = await this.jwtService.signAsync({
        userId: user._id,
        email: user.email,
      });

      const verificationLink = `${clientUrl}/verify-me/token=${token}`;

      // Pause the email sending for now
      // await this.emailService.sendEmailVerification(
      //   user.email,
      //   user.firstName,
      //   verificationLink,
      // );

      return {
        user: this.sanitizeUser(user.toObject()),
        message: 'User Successfully created',
        verificationLink,
      };
  }

  async verifyEmail(token: string) {
    const decodedToken = await this.jwtService.verifyAsync(token);

    const user = await this.userService.findByEmail(decodedToken.email);

    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }

    await this.userService.update(user._id.toString(), {
      emailVerified: true,
    });

    await this.emailService.sendWelcomeEmail({
      firstName: user.firstName,
      email: user.email,
    });

    return {
      message: 'Email verification successful',
    };
  }

  async login(loginDto: LoginUserDto) {
    const user = await this.userService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    if (!user.emailVerified) {
      throw new UnauthorizedException('Email not verified');
    }

    await this.userService.updateLastLogin(user._id.toString());

    const tokens = await this.generateTokens(user._id.toString(), user.email);

    return {
      user: this.sanitizeUser(user.toObject()),
      ...tokens,
    };
  }

  async validateUser(userId: string) {
    const user = await this.userService.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }
    return this.sanitizeUser(user);
  }

  async refreshToken(userId: string) {
    const user = await this.userService.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid token');
    }

    return this.generateTokens(user._id.toString(), user.email);
  }

  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email, type: 'user' };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, { expiresIn: '15m' }),
      this.jwtService.signAsync(payload, { expiresIn: '7d' }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async oauthLogin(oauthUser: any) {
    let user = await this.userService.findByEmail(oauthUser.email);

    if (!user) {
      // Create new user from OAuth data
      user = await this.userService.create({
        email: oauthUser.email,
        firstName: oauthUser.firstName,
        lastName: oauthUser.lastName,
        profilePicture: oauthUser.profilePicture,
        provider: oauthUser.provider,
        providerId: oauthUser.providerId,
        password: Math.random().toString(36), // Random password for OAuth users
        emailVerified: true, // OAuth emails are pre-verified
      });
    } else if (!user.provider) {
      // Link OAuth to existing account
      await this.userService.update(user._id.toString(), {
        provider: oauthUser.provider,
        providerId: oauthUser.providerId,
        emailVerified: true,
      });
    }

    await this.userService.updateLastLogin(user._id.toString());

    const tokens = await this.generateTokens(user._id.toString(), user.email);

    return {
      user: this.sanitizeUser(user),
      ...tokens,
    };
  }

  private sanitizeUser(user: Partial<User>) {
    const { password, ...sanitized } = user;
    return sanitized;
  }
}
