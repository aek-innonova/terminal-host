import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { TerminalModule } from './terminal/terminal.module.js';

@Module({
  imports: [TerminalModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
