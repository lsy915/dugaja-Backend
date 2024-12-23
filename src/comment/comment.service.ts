import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Comment } from "./entity/comment.entity";
import { Repository } from "typeorm";
import { User } from "@root/user/entities/user.entity";
import { Post } from "@root/post/entity/post.entity";
import { createCommentDto, updateCommentDto } from "./dto/comment.dto";

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Post) private readonly postRepositoy: Repository<Post>,
    @InjectRepository(Comment) private readonly commentRepository: Repository<Comment>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async findPostAndUser(postId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const post = await this.postRepositoy.findOne({ where: { id: postId } });
    if (!post) {
      throw new BadRequestException('해당 게시물을 찾을 수 없습니다.');
    }
  }

  async createComment(postId: number, dto: createCommentDto, userId: string) {
    await this.findPostAndUser(postId, userId);
    const comment = this.commentRepository.create({ ...dto, posts: { id: postId }, user: { id: userId} });
    return this.commentRepository.save(comment);
  }

  async updateComment(commentId: number, postId: number, dto: updateCommentDto, userId: string) {
    await this.findPostAndUser(postId, userId);
    const comment = await this.commentRepository.findOne({ where: { id: commentId } });
    if(!comment) {
      throw new BadRequestException('해당 댓글을 찾을 수 없습니다.');
    }
    const updatedComment = await this.commentRepository.update(commentId, dto);
    return updatedComment;
  }

  async deleteComment(commentId: number, postId: number, userId: string) {
    await this.findPostAndUser(postId, userId);
    const comment = await this.commentRepository.findOne({ where: { id: commentId } });
    if(!comment) {
      throw new BadRequestException('해당 댓글을 찾을 수 없습니다.');
    }
    return this.commentRepository.softDelete(commentId);
  }
}