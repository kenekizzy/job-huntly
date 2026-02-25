import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Interview, InterviewSchema } from '../schemas/interview.schema';
import { InterviewRepository } from './interview.repository';
import { InterviewService } from './interview.service';
import { InterviewsController } from './interviews.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Interview.name, schema: InterviewSchema },
    ]),
  ],
  controllers: [InterviewsController],
  providers: [InterviewRepository, InterviewService],
  exports: [InterviewService, InterviewRepository],
})
export class InterviewsModule {}
