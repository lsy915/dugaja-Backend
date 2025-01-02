import {
  Controller,
  Get,
  Param,
  Post,
  UsePipes,
  ValidationPipe,
  Body,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { User } from '@root/auth/decorator/auth.decorator';

@ApiTags('Chat')
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @ApiBearerAuth()
  @ApiOperation({ summary: '채팅방 목록 조회' })
  @ApiResponse({
    status: 200,
    description: '사용자가 생성한 채팅방 목록 또는 모든 채팅방 목록(관리자).',
  })
  @Get('rooms')
  async getAllRooms(@User() user) {
    return user.admin
      ? this.chatService.getAllRoomsForAdmin()
      : this.chatService.getAllRooms(user.id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '특정 채팅방의 메시지 조회' })
  @ApiResponse({
    status: 200,
    description: '특정 채팅방의 모든 메시지 목록.',
  })
  @Get('rooms/:roomId/messages')
  async getMessages(@Param('roomId') roomId: number, @User() user) {
    return user.admin
      ? this.chatService.getMessagesForAdmin(roomId)
      : this.chatService.getMessages(roomId, user.id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '채팅방 생성 또는 기존 채팅방 반환' })
  @ApiResponse({
    status: 201,
    description: '채팅방이 성공적으로 반환 또는 생성됨.',
  })
  @Post('rooms')
  async createOrGetRoom(@User('id') userId: string) {
    return this.chatService.createOrGetRoom(userId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: '특정 채팅방에 메시지 보내기' })
  @ApiResponse({
    status: 201,
    description: '성공적으로 전송된 메시지.',
  })
  @Post('rooms/:roomId/messages')
  @UsePipes(ValidationPipe)
  async sendMessage(
    @Param('roomId') roomId: number,
    @Body() sendMessageDto: SendMessageDto,
    @User('id') userId: string, // User ID만 추출
  ) {
    const { sender, message } = sendMessageDto;
    return this.chatService.saveMessage(roomId, userId, sender, message);
  }
}
