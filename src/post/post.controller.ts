import { Body, Controller, Delete, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { PostService } from "./post.service";
import { CreatePostDto } from "./dto/post.dto";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { CreatePostSuccess, DeletePostSuccess, PostFailResponse } from "./docs/post.docs";

@ApiTags('Post')
@Controller('post')
export class PostController {
  constructor(private readonly postService: PostService) {}

  @ApiOperation({
    summary: '글 작성 API',
    description: '글을 작성 합니다.',
  })
  @ApiCreatedResponse({
    description: '찜 목록 추가 성공',
    type: CreatePostSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: PostFailResponse,
  })
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors() // 인터셉터 추가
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
    summary: '특정 글 조회 API',
    description: '삭제 되지 않은 특정 글을 조회합니다.',
  })
  @Get(':id')
  async getPostById(@Param('id') id: number) {
    return this.postService.getPostById(id);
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
    await this.postService.deletePost(id, user.id);
    return { message: '게시물 삭제 성공' };
  }
}