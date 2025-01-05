import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminGuard } from '@root/auth/guards/admin.guard';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '@root/auth/guards/jwt-auth.guard';

@Controller('chat')
@UseGuards(JwtAuthGuard, AdminGuard) // 관리자 전용 보호
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('rooms')
  async getAllChatRooms() {
    return this.chatService.getAllChatRooms();
  }
}
