import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Job, JobSchema } from '../schemas/job.schema';
import { JobRepository } from './job.repository';
import { JobService } from './job.service';
import { JobsController } from './jobs.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Job.name, schema: JobSchema }]),
    AuthModule,
  ],
  controllers: [JobsController],
  providers: [JobRepository, JobService],
  exports: [JobService, JobRepository],
})
export class JobsModule {}
