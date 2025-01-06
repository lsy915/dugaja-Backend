import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('CHAT(웹소켓용. 데이터 구조만 봐주세요!)')
@Controller('chat-mock')
export class ChatMockController {
  @Post('createOrJoinRoom')
  @ApiOperation({ summary: '채팅방 생성 또는 참여' })
  @ApiBody({
    description: '채팅방 생성 또는 참여 요청 데이터',
    schema: {
      type: 'object',
      properties: {
        userId: { type: 'string', example: '12345', description: '사용자 ID' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '채팅방 생성 또는 참여 성공 응답',
    schema: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1, description: '채팅방 ID' },
        messages: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              messageId: {
                type: 'number',
                example: 101,
                description: '메시지 ID',
              },
              content: {
                type: 'string',
                example: 'Welcome to the chat!',
                description: '메시지 내용',
              },
              senderName: {
                type: 'string',
                example: 'System',
                description: '메시지 송신자 이름',
              },
            },
          },
        },
        message: {
          type: 'string',
          example: 'Room joined successfully.',
          description: '시스템 메시지',
        },
      },
    },
  })
  async handleCreateOrJoinRoom(@Body() body: { userId: string }) {
    return {
      roomId: 1,
      messages: [
        {
          messageId: 101,
          content: 'Welcome to the chat!',
          senderName: 'System',
        },
      ],
      message: 'Room joined successfully.',
    };
  }

  @Post('sendMessage')
  @ApiOperation({ summary: '채팅 메시지 전송' })
  @ApiBody({
    description: '채팅 메시지 전송 요청 데이터',
    schema: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1, description: '채팅방 ID' },
        message: {
          type: 'string',
          example: 'Hello!',
          description: '보낼 메시지 내용',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '메시지 전송 성공 응답',
    schema: {
      type: 'object',
      properties: {
        senderName: {
          type: 'string',
          example: 'John Doe',
          description: '메시지 송신자 이름',
        },
        content: {
          type: 'string',
          example: 'Hello!',
          description: '전송된 메시지 내용',
        },
      },
    },
  })
  async handleSendMessage(@Body() body: { roomId: number; message: string }) {
    return {
      senderName: 'John Doe',
      content: body.message,
    };
  }

  @Post('leaveRoom')
  @ApiOperation({ summary: '채팅방 나가기' })
  @ApiBody({
    description: '채팅방 나가기 요청 데이터',
    schema: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1, description: '채팅방 ID' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '채팅방 나가기 성공 응답',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'User has left the room.',
          description: '시스템 메시지',
        },
      },
    },
  })
  async handleLeaveRoom(@Body() body: { roomId: number }) {
    return {
      message: 'User has left the room.',
    };
  }
}
