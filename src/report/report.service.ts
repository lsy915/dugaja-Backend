import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Report } from "./entity/report.entity";
import { Repository } from "typeorm";
import { Post } from "@root/post/entity/post.entity";
import { User } from "@root/user/entities/user.entity";

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Report) private readonly reportRepository: Repository<Report>,
    @InjectRepository(Post) private readonly postRepository: Repository<Post>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async createReport(postId: number, userId: string, reason: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const post = await this.postRepository.findOne({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('해당 게시판을 찾을 수 없습니다.');
    }
    
    const report = this.reportRepository.create({ reason, posts: { id: postId }, user: { id: userId} });
    return this.reportRepository.save(report);
  }

  async getReport(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    if (!user.admin) {
      throw new ForbiddenException('관리자 권한이 없습니다!');
    }

    const report = await this.reportRepository
    .createQueryBuilder('report')
    .leftJoinAndSelect('report.posts', 'post')
    .leftJoinAndSelect('report.user', 'user')
    .select([
      'report.id as id',
      'post.id as postId',
      'post.title as title',
      'post.type as type',
      'report.reason as reason',
      'user.name as name',
    ])
    .groupBy('report.id')
    .orderBy('report.createdAt', 'DESC')
    .getRawMany();

    return report.map((report) => ({
      id: report.id,
      postID: report.postId,
      title: report.title,
      type: report.type,
      reason: report.reason,
      name: report.namem
    }));
  }

  async deleteReport(reportId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    if (!user.admin) {
      throw new ForbiddenException('관리자 권한이 없습니다!');
    }

    const report = await this.reportRepository.findOne({ where: { id: reportId } });
    if (!report) {
      throw new NotFoundException('해당 신고를 찾을 수 없습니다.');
    }

    return this.reportRepository.softDelete(reportId);
  }

}