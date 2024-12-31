import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  UseGuards,
  Delete,
  Query,
} from '@nestjs/common';
import { FriendService } from './friend.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateFriendRequestDto } from './dto/create-friend-request.dto';
import { RespondFriendRequestDto } from './dto/respond-friend-request.dto';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { User } from '@root/auth/decorator/auth.decorator';
import { ReceivedFriendRequestDto } from './dto/received-friend-request.dto';

@ApiTags('Friends')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('friends')
export class FriendController {
  constructor(private readonly friendService: FriendService) {}

  @ApiOperation({
    summary: '친구 요청 받은 목록 조회',
    description: '로그인한 사용자가 받은 친구 요청 목록을 조회합니다.',
  })
  @ApiResponse({ status: 200, description: '친구 요청 목록 조회 성공' })
  @ApiResponse({ status: 401, description: 'JWT 인증 실패' })
  @Get('requests/received')
  async getReceivedRequests(
    @User('id') userId: string,
  ): Promise<ReceivedFriendRequestDto[]> {
    return this.friendService.getReceivedFriendRequests(userId);
  }

  @ApiOperation({
    summary: '친구 요청 보내기',
    description: `
    친구의 이름을 입력하여 친구 요청을 보냅니다.
    친구 요청이 성공적으로 전송되면 해당 사용자에게 "친구 요청 알림"이 전송됩니다.
    알림 메시지는 "<요청자 이름>님으로부터 친구 요청이 도착했습니다." 형식으로 생성됩니다.
  `,
  })
  @ApiResponse({
    status: 201,
    description: '친구 요청 전송 성공 및 친구 요청 알림 전송 완료',
  })
  @ApiResponse({
    status: 404,
    description: '요청 대상 친구를 찾을 수 없음',
  })
  @ApiResponse({
    status: 400,
    description: '이미 존재하는 친구 요청',
  })
  @Post('request')
  async sendFriendRequest(
    @User('id') userId: string,
    @Body() createFriendRequestDto: CreateFriendRequestDto,
  ): Promise<string> {
    return this.friendService.sendFriendRequest(
      userId,
      createFriendRequestDto.friendName,
    );
  }

  @ApiOperation({
    summary: '친구 요청 수락/거절',
    description: '친구 요청을 수락하거나 거절합니다.',
  })
  @ApiResponse({ status: 200, description: '친구 요청 처리 성공' })
  @ApiResponse({ status: 404, description: '친구 요청을 찾을 수 없음' })
  @ApiResponse({ status: 403, description: '해당 요청에 대한 권한 없음' })
  @Patch('requests/:id/respond')
  async respondToFriendRequest(
    @User('id') userId: string,
    @Param('id') requestId: number,
    @Body() respondFriendRequestDto: RespondFriendRequestDto,
  ) {
    const { status } = respondFriendRequestDto;
    return this.friendService.respondToFriendRequest(requestId, userId, status);
  }

  @ApiOperation({
    summary: '친구 목록 조회',
    description: 'JWT 인증된 유저의 친구 목록을 조회합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '친구 목록 조회 성공',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            example: '1efc12d7-9ea1-6dd0-8933-65ec0641a08c',
          },
          name: { type: 'string', example: '친구 이름' },
        },
      },
    },
  })
  @Get('list')
  async getFriends(
    @User('id') userId: string,
  ): Promise<{ id: string; name: string }[]> {
    return this.friendService.getFriends(userId);
  }

  @ApiOperation({
    summary: '친구 삭제',
    description: '친구 목록에서 특정 친구를 삭제합니다.',
  })
  @ApiResponse({ status: 200, description: '친구 삭제 성공' })
  @ApiResponse({ status: 404, description: '친구를 찾을 수 없음' })
  @Delete(':friendId')
  async deleteFriend(
    @User('id') userId: string,
    @Param('friendId') friendId: string,
  ): Promise<string> {
    return this.friendService.deleteFriend(userId, friendId);
  }

  @ApiOperation({
    summary: '친구 검색 (자동완성)',
    description: '닉네임 일부를 입력하여 친구가 아닌 유저를 검색합니다.',
  })
  @ApiResponse({
    status: 200,
    description: '검색 성공',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            example: '123e4567-e89b-12d3-a456-426614174000',
          },
          name: { type: 'string', example: '이희재' },
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청 (검색 키워드 없음)',
  })
  @ApiResponse({
    status: 404,
    description: '조건에 맞는 사용자가 없음',
  })
  @Get('search')
  @ApiQuery({
    name: 'keyword',
    type: 'string',
    description: '검색할 사용자 이름의 일부 또는 전체',
    example: '이희',
  })
  async searchUsers(
    @User('id') userId: string,
    @Query('keyword') keyword: string,
  ): Promise<{ id: string; name: string }[]> {
    return this.friendService.searchUsers(userId, keyword);
  }
}
