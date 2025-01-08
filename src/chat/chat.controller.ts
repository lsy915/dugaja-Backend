import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminGuard } from '@root/auth/guards/admin.guard';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '@root/auth/guards/jwt-auth.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ChatRoomDto } from './dto/chat-room.dto';

@ApiTags('Chat')
@Controller('chat')
@UseGuards(JwtAuthGuard, AdminGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}
  @Get('rooms')
  @ApiOperation({ summary: '모든 채팅방 목록 조회' })
  @ApiResponse({
    status: 200,
    description: '성공적으로 채팅방 목록을 조회했습니다.',
    type: [ChatRoomDto],
  })
  @ApiResponse({
    status: 500,
    description: '서버 내부 오류로 채팅방 목록을 가져올 수 없습니다.',
  })
  @ApiBearerAuth()
  @Get('rooms')
  async getAllChatRooms() {
    return this.chatService.getAllChatRooms();
  }
}
