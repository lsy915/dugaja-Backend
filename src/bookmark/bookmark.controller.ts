import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { BookmarkService } from "./bookmark.service";
import { CreateBookmarkDto } from "./dto/bookmark.dto";
import { UnauthorizedBookmarkFail, CreateBookmarkSuccess, BadRequestBookmarkFail, DeleteBookmarkSuccess } from "./docs/CreateBookmark.docs";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { GetBookmarkDto } from "./docs/BookmarkGet.docs";

@Controller('bookmark')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiTags('Bookmark')
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  @ApiOperation({
    summary: '찜 추가 API',
    description: '찜 목록에서 해당 주소를 추가합니다.',
  })
  @ApiCreatedResponse({
    description: '찜 목록 추가 성공',
    type: CreateBookmarkSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: UnauthorizedBookmarkFail,
  })
  @ApiBadRequestResponse({
    description: '잘못된 데이터 전달 입니다.',
    type: BadRequestBookmarkFail,
  })
  @Post('create')
  async createBookmark(@Body() dto: CreateBookmarkDto, @User() user: JwtPayload) {
    const bookmark = await this.bookmarkService.createBookmark(dto, user.id);
    return { message: '찜 목록 추가 성공', bookmarkId: bookmark.id };
  }

  @ApiOperation({
    summary: '모든 찜 목록 조회 API',
    description: '사용자가 찜 해놓은 모든 목록을 조회합니다.',
  })
  @ApiOkResponse({
    description: '전체 찜 목록 조회 성공',
    type: [GetBookmarkDto],
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: UnauthorizedBookmarkFail,
  })
  @Get()
  async getAllBookmark(@User() user: JwtPayload) {
    return this.bookmarkService.findAllBookmark(user.id);
  }

  @ApiOperation({
    summary: '특정 찜 목록 조회 API',
    description: '사용자가 찜 해놓은 목록 중 하나를 조회합니다.',
  })
  @ApiOkResponse({
    description: '특정 찜 목록 조회 성공',
    type: GetBookmarkDto,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: UnauthorizedBookmarkFail,
  })
  @Get(':id')
  async getBookmarkById(@Param('id') id: number, @User() user: JwtPayload) {
    return this.bookmarkService.findByBookmarkId(id, user.id);
  }

  @ApiOperation({
    summary: '찜 삭제 API',
    description: '찜 목록에서 해당 주소를 삭제합니다.',
  })
  @ApiOkResponse({
    description: '찜 삭제 성공',
    type: DeleteBookmarkSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: UnauthorizedBookmarkFail,
  })
  @Delete(':id')
  async deleteBookmark(@Param('id') id: number, @User() user: JwtPayload) {
    await this.bookmarkService.deleteBookmark(id, user.id);
    return { message: '찜 목록 삭제 성공'};
  }
}