import { Module } from '@nestjs/common';
import { TerminalGateway } from './terminal.gateway.js';
import { TerminalService } from './terminal.service.js';
import { ShellsService } from './shells.service.js';

@Module({
  providers: [TerminalGateway, TerminalService, ShellsService],
})
export class TerminalModule {}
