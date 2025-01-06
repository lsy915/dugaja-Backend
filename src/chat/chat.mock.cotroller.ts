import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

@ApiTags('CHAT (데이터 구조만 확인 하세용!)')
@Controller('chat-mock')
export class ChatMockController {
  @Post('createOrJoinRoom')
  @ApiOperation({ summary: '채팅방 생성 또는 참여' })
  @ApiBody({
    description:
      '채팅방 생성 또는 참여 요청 데이터(일반유저가 채팅방에 입장하거나 없으면 생성)',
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
                example: 'Welcome to the chat room!',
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
          content: 'Welcome to the chat room!',
          senderName: 'System',
        },
      ],
      message: 'Room joined successfully.',
    };
  }

  @Post('joinRoom')
  @ApiOperation({ summary: '채팅방 참여(생성된 채팅방에 관리자가 참여)' })
  @ApiBody({
    description: '채팅방 참여 요청 데이터',
    schema: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1, description: '채팅방 ID' },
        isAdmin: {
          type: 'boolean',
          example: true,
          description: '관리자 여부',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '채팅방 참여 성공 응답',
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
                example: 202,
                description: '메시지 ID',
              },
              content: {
                type: 'string',
                example: 'Hello from the chat room!',
                description: '메시지 내용',
              },
              senderName: {
                type: 'string',
                example: 'User123',
                description: '메시지 송신자 이름',
              },
            },
          },
        },
      },
    },
  })
  async handleJoinRoom(@Body() body: { roomId: number; isAdmin: boolean }) {
    return {
      roomId: body.roomId,
      messages: [
        {
          messageId: 202,
          content: 'Hello from the chat room!',
          senderName: body.isAdmin ? 'AdminUser' : 'User123',
        },
      ],
    };
  }

  @Post('getRoomByIdAndAdmin')
  @ApiOperation({ summary: '채팅방 조회 (관리자 기준)' })
  @ApiBody({
    description: '채팅방 및 메시지 조회 요청 데이터',
    schema: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1, description: '채팅방 ID' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '채팅방 및 메시지 조회 성공 응답',
    schema: {
      type: 'object',
      properties: {
        room: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1, description: '채팅방 ID' },
            user: {
              type: 'string',
              example: 'User123',
              description: '사용자 이름',
            },
            admin: {
              type: 'string',
              example: 'AdminUser',
              description: '관리자 이름',
            },
          },
        },
        messages: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              messageId: {
                type: 'number',
                example: 202,
                description: '메시지 ID',
              },
              content: {
                type: 'string',
                example: 'Hello from the chat room!',
                description: '메시지 내용',
              },
              senderName: {
                type: 'string',
                example: 'User123',
                description: '메시지 송신자 이름',
              },
            },
          },
        },
      },
    },
  })
  async handleGetRoomByIdAndAdmin(
    @Body() body: { roomId: number; adminId: string },
  ) {
    return {
      room: {
        id: body.roomId,
        user: 'User123',
        admin: 'AdminUser',
      },
      messages: [
        {
          messageId: 202,
          content: 'Hello from the chat room!',
          senderName: 'User123',
        },
      ],
    };
  }

  @Post('getMessagesByChatRoom')
  @ApiOperation({ summary: '채팅방 메시지 조회 (유저 기준)' })
  @ApiBody({
    description: '유저 기준으로 채팅방 메시지 조회 요청 데이터',
    schema: {
      type: 'object',
      properties: {
        roomId: { type: 'number', example: 1, description: '채팅방 ID' },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '채팅방 메시지 조회 성공 응답',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          messageId: { type: 'number', example: 101, description: '메시지 ID' },
          content: {
            type: 'string',
            example: 'Hello there!',
            description: '메시지 내용',
          },
          senderName: {
            type: 'string',
            example: 'User123',
            description: '메시지 송신자 이름',
          },
        },
      },
    },
  })
  async handleGetMessagesByChatRoom(@Body() body: { roomId: number }) {
    return [
      {
        messageId: 101,
        content: 'Hello there!',
        senderName: 'User123',
      },
      {
        messageId: 102,
        content: 'How can I help you?',
        senderName: 'AdminUser',
      },
    ];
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
          example: '안녕하세요!',
          description: '보낼 메시지 내용',
        },
        senderName: {
          type: 'string',
          example: '홍길동',
          description: '메시지 송신자 이름',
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
          example: '홍길동',
          description: '메시지 송신자 이름',
        },
        content: {
          type: 'string',
          example: '안녕하세요!',
          description: '전송된 메시지 내용',
        },
      },
    },
  })
  async handleSendMessage(
    @Body() body: { roomId: number; message: string; senderName: string },
  ) {
    return {
      senderName: body.senderName,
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
          example: '홍길동님이 채팅방을 나갔습니다.',
          description: '시스템 메시지',
        },
      },
    },
  })
  async handleLeaveRoom(@Body() body: { roomId: number }) {
    return {
      message: '홍길동님이 채팅방을 나갔습니다.',
    };
  }
}
