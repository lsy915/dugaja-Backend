import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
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
    .select(['post.id AS id, post.title AS title, COUNT(comment.id) AS commentsCount'])
    .groupBy('post.id')
    .orderBy('post.createdAt', 'DESC')
    .getRawMany();
    return post.map((post) => ({
      id: post.id,
      title: post.title,
      commentsCount: parseInt(post.commentsCount, 10),
    }));
  }

  async getPostById(postId: number) {
    const post = await this.postRepositoy.findOne({ where: { id: postId }, relations: ['comments'] });
    if(!post) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }
    return post;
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