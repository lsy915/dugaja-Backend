import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { BookmarkService } from "./bookmark.service";
import { CreateBookmarkDto } from "./dto/bookmark.dto";
import { CreateBookmarkFail, CreateBookmarkSuccess } from "./docs/CreateBookmark.docs";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";

@Controller('bookmark')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  @ApiTags('Bookmark')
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
    type: CreateBookmarkFail,
  })
  @Post('create')
  async createBookmark(@Body() dto: CreateBookmarkDto, @User() user: JwtPayload) {
    const bookmark = await this.bookmarkService.createBookmark(dto, user.id);
    return { message: '찜 목록 추가 성공', bookmarkId: bookmark.id };
  }

  @ApiTags('Bookmark')
  @ApiOperation({
    summary: '모든 찜 목록 조회 API',
    description: '사용자가 찜 해놓은 모든 목록을 조회합니다.',
  })
  @Get()
  async getAllBookmark(@User() user: JwtPayload) {
    console.log(user);
    return this.bookmarkService.findAllBookmark(user.id);
  }

  @ApiTags('Bookmark')
  @ApiOperation({
    summary: '특정 찜 목록 조회 API',
    description: '사용자가 찜 해놓은 목록 중 하나를 조회합니다.',
  })
  @Get(':id')
  async getBookmarkById(@Param('id') id: number, @User() user: JwtPayload) {
    return this.bookmarkService.findByBookmarkId(id, user.id);
  }

  @ApiTags('Bookmark')
  @ApiOperation({
    summary: '찜 삭제 API',
    description: '찜 목록에서 해당 주소를 삭제합니다.',
  })
  @Delete(':id')
  async deleteBookmark(@Param('id') id: number, @User() user: JwtPayload) {
    await this.bookmarkService.deleteBookmark(id, user.id);
    return { message: '찜 목록 삭제 성공'};
  }
}