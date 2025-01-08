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

    const img = dto.content.includes('<img');
    const post = this.postRepositoy.create({ ...dto, user: { id: userId }, img });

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
    .select([
      'post.id AS id',
      'post.title AS title',
      'post.img as img',
      'post.type as type',
      'user.id as userId',
      'user.name AS name',
      'COUNT(comment.id) AS commentsCount'
    ])
    .groupBy('post.id')
    .orderBy('post.createdAt', 'DESC')
    .getRawMany();
    return post.map((post) => ({
      id: post.id,
      title: post.title,
      type: post.type,
      userId: post.userId,
      name: post.name,
      commentsCount: parseInt(post.commentsCount, 10),
      img: post.img
    }));
  }

  // 타입별 게시물 리스트
  async getPostByType(type: string) {
    const post = await this.postRepositoy
    .createQueryBuilder('post')
    .leftJoinAndSelect('post.comments', 'comment')
    .leftJoinAndSelect('post.user', 'user')
    .select([
      'post.id AS id',
      'post.title AS title',
      'post.img as img',
      'post.type as type',
      'user.id as userId',
      'user.name AS name',
      'COUNT(comment.id) AS commentsCount',
    ])
    .where('post.type = :type', { type })
    .groupBy('post.id')
    .orderBy('post.createdAt', 'DESC')
    .getRawMany();
    return post.map((post) => ({
      id: post.id,
      title: post.title,
      img: post.img,
      userId: post.userId,
      name: post.name,
      type: post.type,
      commentsCount: parseInt(post.commentsCount, 10),
    }));
  }

  async getAllPostFromMe(userId: string) {
    const posts = await this.postRepositoy
    .createQueryBuilder('post')
    .leftJoinAndSelect('post.comments', 'comment')
    .leftJoinAndSelect('post.user', 'user')
    .select([
      'post.id AS id',
      'post.title AS title',
      'post.img as img',
      'post.type as type',
      'user.id as userId',
      'user.name AS name',
      'COUNT(comment.id) AS commentsCount'
    ])
    .where('user.id = :userId', { userId })
    .groupBy('post.id')
    .orderBy('post.createdAt', 'DESC')
    .getRawMany();
    return posts.map((post) => ({
      id: post.id,
      title: post.title,
      type: post.type,
      userId: post.userId,
      name: post.name,
      commentsCount: parseInt(post.commentsCount, 10),
      img: post.img
    }));
  }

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
      'post.img as img',
      'post.type as type',
      'puser.id as pId',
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

    const { id: id, title: title, content: content, pId: pId, name: name, img: img, type: type } = post[0];
    const comment = post.map((row) => ({
      id: row.commentId,
      content: row.commentContent,
      createdAt: row.commentCreatedAt,
      user: {
        id: row.userId,
        name: row.userName,
      },
    }));
    return { id, title, content, pId, name, img, type, comment };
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

    const post = await this.postRepositoy.findOne({ where: { id: postId }, relations: ['user'] });
    if (!post) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }

    if (post.user.id !== user.id) {
      throw new UnauthorizedException('게시판을 수정할 권한이 없습니다.');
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

    const img = dto.content.includes('<img');
    const updatedPost = await this.postRepositoy.update(postId, {...dto, img: img});

    return updatedPost;
  }

  async deletePost(postId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }

    const post = await this.postRepositoy.findOne({ where: { id: postId }, relations: ['user'] });
    if (!post) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }

    if (user.admin === true || post.user.id === user.id) {
      await this.postRepositoy.softDelete(postId);
      return { postId };
    } else {
      throw new UnauthorizedException('게시판을 삭제할 권한이 없습니다.');
    }
  }
}