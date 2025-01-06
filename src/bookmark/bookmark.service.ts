import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Bookmark } from "./entity/bookmark.entity";
import { Repository } from "typeorm";
import { CreateBookmarkDto } from "./dto/bookmark.dto";
import { User } from "@root/user/entities/user.entity";

@Injectable()
export class BookmarkService {
  constructor(
    @InjectRepository(Bookmark) private readonly bookmarkRepository: Repository<Bookmark>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async createBookmark(dto: CreateBookmarkDto, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const alreadybookmark = await this.bookmarkRepository.findOne({
      where: { ...dto, user: { id: userId } }
    });
    if (alreadybookmark) {
      throw new BadRequestException('이미 존재하는 항목입니다.');
    }
    const bookmark = this.bookmarkRepository.create({ ...dto, user: { id: userId } });
    return this.bookmarkRepository.save(bookmark);
  }

  async findAllBookmark(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const bookmark = await this.bookmarkRepository.find({ where: { user: { id: userId } }, order: { createdAt: 'DESC' }, });
    return bookmark;
  }

  async findByBookmarkId(bookmarkId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const bookmark = await this.bookmarkRepository.findOne({ where: {id: bookmarkId, user: { id: userId } } });
    if(!bookmark) {
      throw new NotFoundException('해당 찜 목록을 찾을 수 없습니다.');
    }
    return bookmark;
  }

  async deleteBookmark(bookmarkId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const bookmark = await this.findByBookmarkId(bookmarkId, userId);
    return this.bookmarkRepository.remove(bookmark);
    // return this.bookmarkRepository.softRemove(bookmark); // 찜 목록에서는 필요없을듯?
  }
}