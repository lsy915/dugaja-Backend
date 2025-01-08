import { Body, Controller, Delete, Param, Post, Put, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { CommentService } from "./comment.service";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { createCommentDto, updateCommentDto } from "./dto/comment.dto";
import { CommentFailResponse, CreateCommentSuccess, DeleteCommentSuccess, UpdateCommentSuccess } from "./docs/Comment.docs";

@ApiTags('Comment')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('comment')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @ApiOperation({
    summary: '댓글 작성 API',
    description: '해당 게시물에 댓글을 작성 합니다.',
  })
  @ApiCreatedResponse({
    description: '댓글 목록 추가 성공',
    type: CreateCommentSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: CommentFailResponse,
  })
  @Post(':postId')
  async createComment(
    @Param('postId') postId: number,
    @Body() dto: createCommentDto,
    @User() user: JwtPayload,
  ) {
    const comment = await this.commentService.createComment(postId, dto, user.id);
    return { message: '댓글 작성 성공', postId: comment.posts.id, commentId: comment.id };
  }

  @ApiOperation({
    summary: '댓글 수정 API',
    description: '해당 댓글을 수정 합니다.',
  })
  @ApiOkResponse({
    description: '글 수정 성공',
    type: UpdateCommentSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: CommentFailResponse,
  })
  @Put(':postId/:commentId')
  async updateComment(
    @Param('commentId') commentId: number,
    @Param('postId') postId: number,
    @Body() dto: updateCommentDto,
    @User() user: JwtPayload,
  ) {
    const comment = await this.commentService.updateComment(commentId, postId, dto, user.id);
    return { message: '댓글 수정 성공', comment };
  }

  @ApiOperation({
    summary: '댓글 삭제 API',
    description: '해당 댓글을 삭제 합니다.',
  })
  @ApiOkResponse({
    description: '글 수정 성공',
    type: DeleteCommentSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: CommentFailResponse,
  })
  @Delete(':postId/:commentId')
  async deleteComment(
    @Param('commentId') commentId: number,
    @Param('postId') postId: number,
    @User() user: JwtPayload,
  ) {
    await this.commentService.deleteComment(commentId, postId, user.id);
    return { message: '댓글 삭제 성공' };
  }
}