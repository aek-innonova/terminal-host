import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { ShellsService } from './shells.service.js';
import { TerminalService } from './terminal.service.js';
import * as I from './interfaces/terminal.interfaces.js';

@WebSocketGateway({ cors: { origin: '*' } })
export class TerminalGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(TerminalGateway.name);

  constructor(
    private readonly terminalService: TerminalService,
    private readonly shellsService: ShellsService,
  ) {}

  handleConnection(client: Socket): void {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.terminalService.destroyAllSessions(client.id);
  }

  @SubscribeMessage('terminal:shells')
  handleListShells(): I.ShellConfig[] {
    return this.shellsService.getAvailableShells();
  }

  @SubscribeMessage('terminal:create')
  handleCreate(
    @MessageBody() data: I.CreateSessionDto,
    @ConnectedSocket() client: Socket,
  ): I.SessionInfo {
    let sessionId: string;

    const info = this.terminalService.createSession(
      client.id,
      data ?? {},
      (output) => {
        client.emit('terminal:output', { sessionId, data: output });
      },
      (exitCode) => {
        client.emit('terminal:exit', { sessionId, exitCode });
      },
    );

    sessionId = info.sessionId;
    return info;
  }

  @SubscribeMessage('terminal:data')
  handleData(
    @MessageBody() data: I.SessionDataDto,
    @ConnectedSocket() client: Socket,
  ): void {
    this.terminalService.writeToSession(client.id, data.sessionId, data.data);
  }

  @SubscribeMessage('terminal:resize')
  handleResize(
    @MessageBody() data: I.ResizeDto,
    @ConnectedSocket() client: Socket,
  ): void {
    this.terminalService.resizeSession(
      client.id,
      data.sessionId,
      data.cols,
      data.rows,
    );
  }

  @SubscribeMessage('terminal:close')
  handleClose(
    @MessageBody() data: I.CloseSessionDto,
    @ConnectedSocket() client: Socket,
  ): void {
    this.terminalService.destroySession(client.id, data.sessionId);
  }
}
