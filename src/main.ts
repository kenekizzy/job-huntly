import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
// import { ResponseInterceptor } from './common/response/response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //Swagger documentation configuration for the API documentation
  const config = new DocumentBuilder()
    .setTitle('JobHuntly API')
    .setDescription('JobHuntly API documentation')
    .setVersion('1.0')
    .addTag('API Tag') 
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document); 

  app.enableCors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: false,
    }),
  );

  // app.useGlobalInterceptors(new ResponseInterceptor());

  app.setGlobalPrefix('api/v1/');

  await app.listen(process.env.PORT ?? 5000);
  console.log(
    `Application is running on: http://localhost:${process.env.PORT ?? 3001}`,
  );
}
bootstrap();
