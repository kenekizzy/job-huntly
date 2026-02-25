import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JobApplication, JobApplicationSchema } from '../schemas/job-application.schema';
import { Job, JobSchema } from '../schemas/job.schema';
import { Interview, InterviewSchema } from '../schemas/interview.schema';
import { DashboardService } from './dashboard.service';
import { DashboardController, CompanyDashboardController } from './dashboard.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JobApplication.name, schema: JobApplicationSchema },
      { name: Job.name, schema: JobSchema },
      { name: Interview.name, schema: InterviewSchema },
    ]),
  ],
  controllers: [DashboardController, CompanyDashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
