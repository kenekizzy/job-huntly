import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JobApplication, JobApplicationSchema } from '../schemas/job-application.schema';
import { ApplicationRepository } from './application.repository';
import { ApplicationService } from './application.service';
import { ApplicationsController } from './applications.controller';
import { JobsModule } from '../jobs/jobs.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: JobApplication.name, schema: JobApplicationSchema },
    ]),
    JobsModule,
  ],
  controllers: [ApplicationsController],
  providers: [ApplicationRepository, ApplicationService],
  exports: [ApplicationService, ApplicationRepository],
})
export class ApplicationsModule {}
