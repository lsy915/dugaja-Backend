import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Post } from "@root/post/entity/post.entity";
import { Repository } from "typeorm";
import { CreatePostDto, UpdatePostDto } from "./dto/post.dto";
import { PostIMG } from "./entity/postImg.entity";
import { User } from "@root/user/entities/user.entity";

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post) private readonly postRepositoy: Repository<Post>,
    @InjectRepository(PostIMG) private readonly postIMGRepository: Repository<PostIMG>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async createPost(dto: CreatePostDto, userId: string, file?: Express.Multer.File[]) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    } 
   const post = this.postRepositoy.create({ ...dto, user: { id: userId } });

   if(file) {
    const images = file.map((file) => {
      const image = new PostIMG();
      image.image = `/upload/post/${file.filename}`;
      image.posts = post;
      return image;
    });
    await this.postIMGRepository.save(images);
  }

   return this.postRepositoy.save(post);
  }

  async getAllPost() {
    const post = await this.postRepositoy
    .createQueryBuilder('post')
    .leftJoinAndSelect('post.comments', 'comment')
    .leftJoinAndSelect('post.user', 'user')
    .select(['post.id AS id, post.title AS title, user.name AS name, COUNT(comment.id) AS commentsCount'])
    .where('post.type != :type', { type: 'report' })
    .groupBy('post.id')
    .orderBy('post.createdAt', 'DESC')
    .getRawMany();
    return post.map((post) => ({
      id: post.id,
      title: post.title,
      name: post.name,
      commentsCount: parseInt(post.commentsCount, 10),
    }));
  }

  // 타입별 게시물 리스트
  async getPostByType(type: string) {
    const post = await this.postRepositoy
    .createQueryBuilder('post')
    .leftJoinAndSelect('post.comments', 'comment')
    .leftJoinAndSelect('post.user', 'user')
    .select(['post.id AS id, post.title AS title, user.name AS name, COUNT(comment.id) AS commentsCount'])
    .where('post.type = :type', { type })
    .groupBy('post.id')
    .orderBy('post.createdAt', 'DESC')
    .getRawMany();
    return post.map((post) => ({
      id: post.id,
      title: post.title,
      name: post.name,
      commentsCount: parseInt(post.commentsCount, 10),
    }));
  }

  // 댓글 불러오는 API 따로 뺄걸
  async getPostById(postId: number) {
    const post = await this.postRepositoy
    .createQueryBuilder('post')
    .leftJoinAndSelect('post.user', 'puser')
    .leftJoinAndSelect('post.comments', 'comment')
    .leftJoinAndSelect('comment.user', 'user')
    .select([
      'post.id AS id',
      'post.title AS title',
      'post.content AS content',
      'puser.name AS name',
      'comment.id AS commentId',
      'comment.content AS commentContent',
      'comment.createdAt AS commentCreatedAt',
      'user.id AS userId',
      'user.name AS userName',
    ])
    .where('post.id = :postId', { postId })
    .getRawMany();
    if(post.length === 0) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }

    const { id: id, title: title, content: content, name: name } = post[0];
    const comment = post.map((row) => ({
      id: row.commentId,
      content: row.commentContent,
      createdAt: row.commentCreatedAt,
      user: {
        id: row.userId,
        name: row.userName,
      },
    }));
    return { id, title, content, name, comment };
  }

  async updatePost(
    postId: number,
    dto: UpdatePostDto,
    userId: string,
    file?: Express.Multer.File[],
  ) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }

    const post = await this.postRepositoy.findOne({ where: { id: postId, user: { id: userId } }});
    if (!post) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }

    const deleteImage = await this.postIMGRepository.find({ where: { posts: { id: postId } } });
    if(deleteImage.length > 0) {
      await this.postIMGRepository.remove(deleteImage);
    }

    if(file && file.length > 0) {
      const newImages: PostIMG[] = file.map((file) => {
        const image = new PostIMG();
        image.image = `/upload/post/${file.filename}`;
        image.posts = post;
        return image;
      });
      await this.postIMGRepository.save(newImages);
    }

    const updatedPost = await this.postRepositoy.update(postId, dto);

    return updatedPost;
  }

  async deletePost(postId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }

    const post = await this.postRepositoy.findOne({ where: { id: postId, user: { id: userId } }});
    if (!post) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }

    return this.postRepositoy.softDelete(postId);
  }
}