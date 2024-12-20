import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BookmarkService } from './bookmark.service';
import { Bookmark } from './entity/bookmark.entity';
import { Repository } from 'typeorm';

describe('BookmarkService', () => {
  let service: BookmarkService;
  let repository: Repository<Bookmark>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookmarkService,
        {
          provide: getRepositoryToken(Bookmark),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<BookmarkService>(BookmarkService);
    repository = module.get<Repository<Bookmark>>(getRepositoryToken(Bookmark));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(repository).toBeDefined();
  });

  describe('createBookmark', () => {
    it('should create and save a new bookmark', async () => {
      const dto = { location: '경복궁', address: '서울특별시 종로구', latitude: '37.577599', longitude: '126.976905' };
      const user = { id: 'testID', email: 'test@test.com' };
      const savedBookmark = { id: 1, ...dto };

      mockRepository.create.mockReturnValue(savedBookmark);
      mockRepository.save.mockResolvedValue(savedBookmark);

      const result = await service.createBookmark(dto, user.id);

      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalledWith(savedBookmark);
      expect(result).toEqual(savedBookmark);
    });
  });

  describe('findAllBookmark', () => {
    it('should return all bookmarks', async () => {
      const bookmarks = [
        { id: 1, location: '경복궁', address: '서울특별시', latitude: '37.577599', longitude: '126.976905' },
        { id: 2, location: '남산타워', address: '서울특별시', latitude: '37.551217', longitude: '126.988194' },
      ];
      const user = { id: 'testID', email: 'test@test.com' };

      mockRepository.find.mockResolvedValue(bookmarks);

      const result = await service.findAllBookmark(user.id);

      expect(repository.find).toHaveBeenCalled();
      expect(result).toEqual(bookmarks);
    });
  });

  describe('deleteBookmark', () => {
    it('should delete a bookmark by id', async () => {
      const bookmark = { id: 1, location: '경복궁', address: '서울특별시', latitude: '37.577599', longitude: '126.976905' };
      const user = { id: 'testID', email: 'test@test.com' };

      mockRepository.findOne.mockResolvedValue(bookmark);
      mockRepository.remove.mockResolvedValue(bookmark);

      const result = await service.deleteBookmark(1, user.id);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(repository.remove).toHaveBeenCalledWith(bookmark);
      expect(result).toEqual(bookmark);
    });

    it('should throw an exception if bookmark not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      const user = { id: 'testID', email: 'test@test.com' };

      await expect(service.deleteBookmark(1, user.id)).rejects.toThrow('해당 찜 목록을 찾을 수 없습니다.');
    });
  });
});