import {
  Controller,
  Get,
  Put,
  Delete,
  Body,
  UseGuards,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserService } from './user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators';
import { UpdateUserDto, ChangePasswordDto, UpdateEmailDto } from './dto';
import * as bcrypt from 'bcrypt';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly userService: UserService) {}

  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    return this.userService.findById(user.userId);
  }

  @Put('profile')
  async updateProfile(
    @CurrentUser() user: any,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.userService.update(user.userId, updateUserDto);
  }


  @Post('resume')
  @UseInterceptors(FileInterceptor('resume'))
  async uploadResume(
    @CurrentUser() user: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // TODO: Upload to cloud storage
    const resumeUrl = `/uploads/resumes/${file.filename}`;

    return this.userService.update(user.userId, {
      resumeUrl,
    });
  }

  @Get('resume')
  async getResume(@CurrentUser() user: any) {
    const userData = await this.userService.findById(user.userId);
    return { resumeUrl: userData.resumeUrl };
  }

  @Delete('resume')
  async deleteResume(@CurrentUser() user: any) {
    // TODO: Delete from cloud storage
    await this.userService.update(user.userId, {
      resumeUrl: undefined,
    });
    return { message: 'Resume deleted successfully' };
  }

  @Delete('account')
  async deleteAccount(@CurrentUser() user: any) {
    await this.userService.delete(user.userId);
    return { message: 'Account deleted successfully' };
  }

  @Put('settings/password')
  async changePassword(
    @CurrentUser() user: any,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    const userData = await this.userService.findById(user.userId);

    const isPasswordValid = await bcrypt.compare(
      changePasswordDto.currentPassword,
      userData.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(
      changePasswordDto.newPassword,
      10,
    );

    await this.userService.update(user.userId, {
      password: hashedPassword,
    });

    return { message: 'Password changed successfully' };
  }

  // TODO: Implement email update, currently disabled
  // @Put('settings/email')
  // async updateEmail(
  //   @CurrentUser() user: any,
  //   @Body() updateEmailDto: UpdateEmailDto,
  // ) {
  //   const userData = await this.userService.findById(user.userId);

  //   const isPasswordValid = await bcrypt.compare(
  //     updateEmailDto.password,
  //     userData.password,
  //   );

  //   if (!isPasswordValid) {
  //     throw new BadRequestException('Password is incorrect');
  //   }

  //   const existingUser = await this.userService.findByEmail(
  //     updateEmailDto.newEmail,
  //   );
  //   if (existingUser) {
  //     throw new BadRequestException('Email already in use');
  //   }

  //   await this.userService.update(user.userId, {
  //     email: updateEmailDto.newEmail,
  //     emailVerified: false,
  //   });

  //   return { message: 'Email updated successfully' };
  // }
}
