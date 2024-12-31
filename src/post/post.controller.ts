import { Body, Controller, Delete, Get, Param, Post, Put, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { PostService } from "./post.service";
import { CreatePostDto, UpdatePostDto } from "./dto/post.dto";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { CreatePostSuccess, DeletePostSuccess, PostFailResponse, UpdatePostSuccess } from "./docs/Post.docs";
import { FilesInterceptor } from '@nestjs/platform-express';

@ApiTags('Post')
@Controller('post')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @ApiOperation({
    summary: '글 작성 API',
    description: '글을 작성 합니다. 타입(카테고리)은 [friend, ask, review, with] 가 있습니다.',
  })
  @ApiCreatedResponse({
    description: '글 목록 추가 성공',
    type: CreatePostSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: PostFailResponse,
  })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FilesInterceptor('image', 10))
  @Post('create')
  async createPost(@Body() dto: CreatePostDto, @User() user: JwtPayload,
    @UploadedFile() image?: Express.Multer.File[]) {
    const post = await this.postService.createPost(dto, user.id, image)
    return { message: '글 작성 성공', postId: post.id };
  }

  @ApiOperation({
    summary: '전체 글 조회 API',
    description: '삭제 되지 않은 모든 글을 조회합니다.',
  })
  @Get()
  async getAllPost() {
    return this.postService.getAllPost();
  }

  @ApiOperation({
    summary: '친구찾기 글 조회 API',
    description: '삭제 되지 않은 모든 친구찾기 글을 조회합니다.',
  })
  @Get('friend')
  async getFriendPost() {
    return this.postService.getPostByType('friend');
  }

  @ApiOperation({
    summary: '문의 글 조회 API',
    description: '삭제 되지 않은 모든 문의 글을 조회합니다.',
  })
  @Get('ask')
  async getAskPost() {
    return this.postService.getPostByType('ask');
  }

  @ApiOperation({
    summary: '후기 글 조회 API',
    description: '삭제 되지 않은 모든 후기 글을 조회합니다.',
  })
  @Get('review')
  async getReviewPost() {
    return this.postService.getPostByType('review');
  }

  @ApiOperation({
    summary: '동행 글 조회 API',
    description: '삭제 되지 않은 모든 동행 글을 조회합니다.',
  })
  @Get('with')
  async getWithPost() {
    return this.postService.getPostByType('with');
  }

  @ApiOperation({
    summary: '특정 글 조회 API',
    description: '삭제 되지 않은 특정 글을 조회합니다.',
  })
  @Get(':id')
  async getPostById(@Param('id') id: number) {
    return this.postService.getPostById(id);
  }

  @ApiOperation({
    summary: '글 수정 API',
    description: '기존에 작성된 글을 수정 합니다.',
  })
  @ApiOkResponse({
    description: '글 수정 성공',
    type: UpdatePostSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: PostFailResponse,
  })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(FilesInterceptor('image', 10))
  @Put(':id')
  async updatePost(@Param('id') id: number, @Body() dto: UpdatePostDto,
    @User() user: JwtPayload, @UploadedFile() image?: Express.Multer.File[]) {
      const post = await this.postService.updatePost(id, dto, user.id, image);
      return { message: '게시물 수정 성공', post }
    }

  @ApiOperation({
    summary: '글 삭제 API',
    description: '특정 글을 삭제 합니다.',
  })
  @ApiOkResponse({
    description: '글 삭제 성공',
    type: DeletePostSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: PostFailResponse,
  })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  async deletePost(@Param('id') id: number, @User() user: JwtPayload) {
    const post = await this.postService.deletePost(id, user.id);
    return { message: '게시물 삭제 성공', post };
  }
}