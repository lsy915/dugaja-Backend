import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Schedule } from "./entity/schedule.entity";
import { In, Repository } from "typeorm";
import { ScheduleInfo } from "./entity/schedule_info.entity";
import { ScheduleLists } from "./entity/schedule_lists.entity";
import { User } from "@root/user/entities/user.entity";
import { Friend } from "@root/friend/entities/friend.entity";
import { CreateScheduleDto, ScheduleImageDto, ScheduleReviewDto, UpdateScheduleDto } from "./dto/schedule.dto";
import { CreateScheduleArriveDto, CreateScheduleStartDto, UpdateScheduleArriveDto, UpdateScheduleStartDto } from "./dto/schedule_info.dto";
import { CreateScheduleBucketDto, CreateScheduleCheckDto, UpdateScheduleListsDto } from "./dto/schedule_lists.dto";
import * as path from "path";
import * as fs from 'fs';
import { CreateScheduleLocationDto } from "./dto/schedule_location.dto";
import { ScheduleLocation } from "./entity/schedule_location.entity";
import { NotificationType } from '@root/notification/entities/notification.entity';
import { NotificationService } from '@root/notification/notification.service';

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(Schedule)
    private readonly scheduleRepository: Repository<Schedule>,
    @InjectRepository(ScheduleInfo)
    private readonly infoRepository: Repository<ScheduleInfo>,
    @InjectRepository(ScheduleLists)
    private readonly listsRepository: Repository<ScheduleLists>,
    @InjectRepository(ScheduleLocation)
    private readonly locationRepository: Repository<ScheduleLocation>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Friend)
    private readonly friendRepository: Repository<Friend>,
    private readonly notificationService: NotificationService,
  ) {}

  async checkAuth(userId: string, scheduleId: number) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }

    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId },
      relations: ['friends', 'user'],
    });

    if (!schedule) {
      throw new NotFoundException('해당 일정을 찾을 수 없습니다.');
    }

    const isAuthorized =
      schedule.user.id === userId ||
      schedule.friends.some(
        (friend) => friend.friendId === userId || friend.userId === userId,
      );

    if (!isAuthorized) {
      throw new UnauthorizedException('수정 권한이 없습니다.');
    }

    return schedule;
  }

  async createSchedule(
    scheduleDto: CreateScheduleDto,
    startDto: CreateScheduleStartDto,
    arriveDto: CreateScheduleArriveDto,
    userId: string,
    bucketDto?: CreateScheduleBucketDto[],
    checkDto?: CreateScheduleCheckDto[],
    friendIds?: string[],
  ) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const startDate = new Date(startDto.date);
    const arriveDate = new Date(arriveDto.date);

    // const period = `${startDto.date.toISOString().split('T')[0]}~${arriveDto.date.toISOString().split('T')[0]}`;
    const period = `${startDate.toISOString().split('T')[0]}~${arriveDate.toISOString().split('T')[0]}`;
    const schedule = this.scheduleRepository.create({
      ...scheduleDto,
      period: period,
      user: { id: userId },
    });
    const savedSchedule = await this.scheduleRepository.save(schedule);

    const startInfo = this.infoRepository.create({
      ...startDto,
      schedule: savedSchedule,
    });
    const arriveInfo = this.infoRepository.create({
      ...arriveDto,
      schedule: savedSchedule,
    });
    await this.infoRepository.save([startInfo, arriveInfo]);

    if (bucketDto && bucketDto.length > 0) {
      const bucketList = bucketDto.map((bucket) =>
        this.listsRepository.create({ ...bucket, schedule: savedSchedule }),
      );
      await this.listsRepository.save(bucketList);
    }
    if (checkDto && checkDto.length > 0) {
      const checkList = checkDto.map((check) =>
        this.listsRepository.create({ ...check, schedule: savedSchedule }),
      );
      await this.listsRepository.save(checkList);
    }

    if (friendIds && friendIds.length > 0) {
      const validFriends = await this.friendRepository.find({
        where: [
          { userId, friendId: In(friendIds), status: 'accepted' },
          { userId: In(friendIds), friendId: userId, status: 'accepted' },
        ],
        relations: ['user', 'friend'],
      });
      if (validFriends.length !== friendIds.length) {
        throw new UnauthorizedException(
          '유효하지 않은 친구가 포함되어 있습니다.',
        );
      }
      savedSchedule.friends = validFriends;
      await this.scheduleRepository.save(savedSchedule);

      for (const friend of validFriends) {
        const friendId =
          friend.userId === userId ? friend.friendId : friend.userId;
        const friendName =
          friend.userId === userId ? friend.friend?.name : friend.user?.name;
  
        await this.notificationService.createAndSendNotification({
          userId: friendId,
          message: `${friendName}님이 일정 '${schedule.title}'에 초대되었습니다.`,
          type: NotificationType.SCHEDULE_INVITE,
          senderName: user.name,
        });
      }
    }

    return { scheduleId: savedSchedule.id };
  }

  async getAllSchedule(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }
    const schedules = await this.scheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.friends', 'friend')
      .leftJoin(
        'user',
        'friendUser',
        'friend.friendId = friendUser.id OR friend.userId = friendUser.id',
      )
      .leftJoinAndSelect('schedule.user', 'user')
      .leftJoinAndSelect('schedule.locations', 'location')
      .select([
        'schedule.id as id',
        'schedule.title as title',
        'schedule.period as period',
        'location.id as locationId',
        'location.location as locationL',
        'friend.id as friendId',
        'friendUser.id as friendUserId',
        'friendUser.name as friendName',
        'schedule.review as review',
        'schedule.image as image',
        'user.id as userid',
        'user.name as userName',
      ])
      // .where('schedule.userId = :userId', { userId })
      .where(
        '(schedule.userId = :userId OR friend.friendId = :userId OR friend.userId = :userId)',
        { userId },
      )
      .orderBy('schedule.createdAt', 'DESC')
      .getRawMany();

    const uniqueSchedules = schedules.reduce((acc, schedule) => {
      const existingSchedule = acc.find((item) => item.id === schedule.id);
      if (!existingSchedule) {
        acc.push({
          id: schedule.id,
          title: schedule.title,
          period: schedule.period,
          review: schedule.review,
          image: schedule.image,
          user: { id: schedule.userid, name: schedule.userName },
          locations: [],
          friends: [],
        });
      }
      return acc;
    }, []);

    uniqueSchedules.forEach((schedule) => {
      schedule.friends = schedules
        .filter(
          (row) =>
            row.id === schedule.id && row.friendUserId !== schedule.user.id,
        )
        .reduce((acc, row) => {
          const isDuplicate = acc.find(
            (friend) => friend.userId === row.friendUserId,
          );
          if (!isDuplicate) {
            acc.push({
              id: row.friendId,
              userId: row.friendUserId,
              name: row.friendName,
            });
          }
          return acc;
        }, []);

      schedule.locations = schedules
        .filter((row) => row.id === schedule.id && row.locationId !== null)
        .reduce((acc, row) => {
          const isDuplicate = acc.find((loc) => loc.id === row.locationId);
          if (!isDuplicate) {
            acc.push({
              id: row.locationId,
              location: row.locationL,
            });
          }
          return acc;
        }, []);
    });

    return uniqueSchedules;

    /*
    const [{ id: id, title: title, location: location, period: period, review: review, image: image, userid: userid, userName: userName }] = schedule;
    const friend = schedule
    .filter((row) => row.friendUserId !== userid)
    .map((row) => ({
      id: row.friendId,
      userId: row.friendUserId,
      name: row.friendName,
    }));
    return { id, title, location, period, review, image, userid, userName, friend };
    */
  }

  async getScheduleById(scheduleId: number, userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException('유효하지 않은 사용자 입니다.');
    }

    const schedule = await this.scheduleRepository
      .createQueryBuilder('schedule')
      .leftJoinAndSelect('schedule.user', 'user')
      .select([
        'schedule.id as id',
        'schedule.title as title',
        'schedule.period as period',
        'schedule.review as review',
        'schedule.image as image',
        'user.id as userid',
        'user.name as userName',
      ])
      .where('schedule.id = :scheduleId', { scheduleId })
      .getRawOne();

    if (!schedule) {
      throw new NotFoundException('해당 일정을 찾을 수 없습니다.');
    }

    const startInfo = await this.infoRepository.findOne({
      where: { type: 'start', schedule: { id: scheduleId } },
    });
    const arriveInfo = await this.infoRepository.findOne({
      where: { type: 'arrive', schedule: { id: scheduleId } },
    });
    if (!startInfo || !arriveInfo) {
      throw new NotFoundException(
        '해당 일정의 출발 또는 도착 정보를 찾을 수 없습니다.',
      );
    }

    const bucketList = await this.listsRepository.find({
      where: { type: 'bucket', schedule: { id: scheduleId } },
    });
    const checkList = await this.listsRepository.find({
      where: { type: 'check', schedule: { id: scheduleId } },
    });
    const locations = await this.locationRepository.find({
      where: { schedule: { id: scheduleId } },
    });

    const friends = await this.scheduleRepository
      .createQueryBuilder('schedule')
      .leftJoin('schedule.friends', 'friend')
      .leftJoin(
        'user',
        'friendUser',
        'friend.friendId = friendUser.id OR friend.userId = friendUser.id',
      )
      .select([
        'friend.id as friendId',
        'friendUser.id as friendUserId',
        'friendUser.name as friendName',
      ])
      .where('schedule.id = :scheduleId', { scheduleId })
      .getRawMany();

    const friendList = friends
      .filter((row) => row.friendUserId !== schedule.userid)
      .map((row) => ({
        id: row.friendId,
        userId: row.friendUserId,
        name: row.friendName,
      }));

    return {
      id: schedule.id,
      title: schedule.title,
      period: schedule.period,
      review: schedule.review,
      image: schedule.image,
      createdBy: {
        id: schedule.userid,
        name: schedule.userName,
      },
      startInfo,
      arriveInfo,
      bucketList,
      checkList,
      locations,
      friendList,
    };
  }

  async updateSchedule(
    scheduleId: number,
    userId: string,
    scheduleDto: UpdateScheduleDto,
    startDto: UpdateScheduleStartDto,
    arriveDto: UpdateScheduleArriveDto,
    reviewDto?: ScheduleReviewDto,
    bucketDto?: CreateScheduleBucketDto[],
    checkDto?: CreateScheduleCheckDto[],
  ) {
    const schedule = await this.checkAuth(userId, scheduleId);

    const startDate = new Date(startDto.date);
    const arriveDate = new Date(arriveDto.date);
    const period = `${startDate.toISOString().split('T')[0]}~${arriveDate.toISOString().split('T')[0]}`;

    const updateSchedule = await this.scheduleRepository.update(scheduleId, {
      ...scheduleDto,
      period: period,
      ...reviewDto,
    });
    const updateScheduleStart = await this.infoRepository.update(
      { schedule: schedule, type: 'start' },
      { ...startDto },
    );
    const updateScheduleArrive = await this.infoRepository.update(
      { schedule: schedule, type: 'arrive' },
      { ...arriveDto },
    );

    if (bucketDto && bucketDto.length > 0) {
      const existingBucket = await this.listsRepository.find({
        where: { schedule: { id: scheduleId }, type: 'bucket' },
      });
      const buckets = bucketDto.filter(
        (bucket) =>
          !existingBucket.some((existing) => existing.content === bucket.content),
      );

      if (buckets.length > 0) {
        const bucketList = buckets.map((bucket) =>
        this.listsRepository.create({ ...bucket, schedule: schedule }),
        );
        await this.listsRepository.save(bucketList);
      }

      const DeleteBucket = existingBucket
      .filter((existing) => !bucketDto.some((bucket) => bucket.content === existing.content))
      .map((bucket) => bucket.id);

      if (DeleteBucket.length > 0) {
        await this.listsRepository.delete(DeleteBucket);
      }
    } else {
      await this.listsRepository.delete({
        schedule: { id: scheduleId },
        type: 'bucket',
      });
    }

    if (checkDto && checkDto.length > 0) {
      const existingCheck = await this.listsRepository.find({
        where: { schedule: { id: scheduleId }, type: 'check' },
      });
      const checks = checkDto.filter(
        (check) =>
          !existingCheck.some((existing) => existing.content === check.content),
      );

      if (checks.length > 0) {
        const checkList = checks.map((check) =>
        this.listsRepository.create({ ...check, schedule: schedule }),
        );
        await this.listsRepository.save(checkList);
      }

      const DeleteCheck = existingCheck
      .filter((existing) => !checkDto.some((check) => check.content === existing.content))
      .map((check) => check.id);

      if (DeleteCheck.length > 0) {
        await this.listsRepository.delete(DeleteCheck);
      }
    } else {
      await this.listsRepository.delete({
        schedule: { id: scheduleId },
        type: 'check',
      });
    }

    return {
      scheduleId: schedule.id,
      updateSchedule,
      updateScheduleStart,
      updateScheduleArrive,
    };
  }

  async uploadScheduleImage(
    scheduleId: number,
    userId: string,
    image: Express.Multer.File,
  ) {
    const schedule = await this.checkAuth(userId, scheduleId);

    if (schedule.image) {
      const deleteImagePath = path.join(__dirname, '..', '..', schedule.image);
      try {
        if (fs.existsSync(deleteImagePath)) {
          await fs.promises.unlink(deleteImagePath);
        }
      } catch(e) {
        throw new BadRequestException('이미지가 존재하지 않습니다.');
      }
    }
    const imagePath = `/upload/schedule/${image.filename}`;
    
    const result = await this.scheduleRepository.update(scheduleId, {image: imagePath});
    return result;
  }

  async addBucket(
    scheduleId: number,
    userId: string,
    bucketDto: CreateScheduleBucketDto,
  ) {
    // dto 바꾸기 싫어잉
    if (bucketDto.type !== 'bucket') {
      throw new BadRequestException(
        '잘못된 타입 요청입니다. type값이 bucket인지 확인해주세요.',
      );
    }
    const schedule = await this.checkAuth(userId, scheduleId);
    const bucket = this.listsRepository.create({
      ...bucketDto,
      schedule: schedule,
    });
    return this.listsRepository.save(bucket);
  }

  async addCheck(
    scheduleId: number,
    userId: string,
    checkDto: CreateScheduleCheckDto,
  ) {
    // dto 바꾸기 싫어잉
    if (checkDto.type !== 'check') {
      throw new BadRequestException(
        '잘못된 타입 요청입니다. type값이 check인지 확인해주세요.',
      );
    }
    const schedule = await this.checkAuth(userId, scheduleId);
    const check = this.listsRepository.create({
      ...checkDto,
      schedule: schedule,
    });
    return this.listsRepository.save(check);
  }

  async updateLists(
    listsId: number,
    scheduleId: number,
    userId: string,
    listsDto: UpdateScheduleListsDto,
  ) {
    const schedule = await this.checkAuth(userId, scheduleId);
    const list = await this.listsRepository.findOne({
      where: { id: listsId },
    });
    if (!list) {
      throw new NotFoundException('해당 리스트를 찾을 수 없습니다.');
    }
    await this.listsRepository.update(listsId, { ...listsDto });
    const updatedLists = await this.listsRepository.findOne({
      where: { id: listsId },
    });
    return { updatedLists };
  }

  async checkedList(listsId: number, scheduleId: number, userId: string) {
    const schedule = await this.checkAuth(userId, scheduleId);
    const list = await this.listsRepository.findOne({
      where: { id: listsId },
    });
    if (!list) {
      throw new NotFoundException('해당 리스트를 찾을 수 없습니다.');
    }
    const changChecked = !list.checked;
    await this.listsRepository.update(listsId, { checked: changChecked });
    const updatedLists = await this.listsRepository.findOne({
      where: { id: listsId },
    });
    return { checked: updatedLists.checked };
  }

  async deleteList(listsId: number, scheduleId: number, userId: string) {
    await this.checkAuth(userId, scheduleId);
    const list = await this.listsRepository.findOne({
      where: { id: listsId },
    });
    if (!list) {
      throw new NotFoundException('해당 리스트를 찾을 수 없습니다.');
    }
    await this.listsRepository.delete(listsId);
    return { listsId };
  }

  async addLocation(
    scheduleId: number,
    userId: string,
    locationDto: CreateScheduleLocationDto,
  ) {
    const schedule = await this.checkAuth(userId, scheduleId);
    
    const duplicated = await this.locationRepository.findOne({
      where: { address: locationDto.address, schedule: { id: scheduleId } }
    });
    if (duplicated) {
      throw new BadRequestException('이미 존재하는 항목입니다.');
    }
    const location = this.locationRepository.create({ ...locationDto, schedule: schedule });
    return this.locationRepository.save(location);
  }

  async deleteLocation(scheduleId: number, locationId: number, userId: string) {
    await this.checkAuth(userId, scheduleId);
    const location = await this.locationRepository.findOne({
      where: { id: locationId },
    });
    if (!location) {
      throw new NotFoundException('해당 장소를 찾을 수 없습니다.');
    }
    await this.locationRepository.delete(locationId);
    return { locationId };
  }

  async addFriendsInSchedule(
    scheduleId: number,
    userId: string,
    friendIds: string[],
  ) {
    const schedule = await this.checkAuth(userId, scheduleId);
    const validFriends = await this.friendRepository.find({
      where: [
        { userId, friendId: In(friendIds), status: 'accepted' },
        { userId: In(friendIds), friendId: userId, status: 'accepted' },
      ],
      relations: ['user', 'friend'],
    });
    if (validFriends.length !== friendIds.length) {
      throw new UnauthorizedException(
        '유효하지 않은 친구가 포함되어 있습니다.',
      );
    }
    const alreadyInvited = schedule.friends.map((friend) => friend.id);
    const newFriends = validFriends.filter(
      (friend) => !alreadyInvited.includes(friend.id),
    );
    if (newFriends.length === 0) {
      throw new UnauthorizedException('이미 초대된 친구(들)입니다.');
    }
    schedule.friends = [...schedule.friends, ...newFriends];
    await this.scheduleRepository.save(schedule);

    const addFriends = newFriends.map((friend) => {
      const friendId =
        friend.userId === userId ? friend.friendId : friend.userId;
      const friendName =
        friend.userId === userId ? friend.friend?.name : friend.user?.name;

      return { friendId: friendId, friendName: friendName };
    });

    for (const friend of newFriends) {
      const friendId =
        friend.userId === userId ? friend.friendId : friend.userId;
      const friendName =
        friend.userId === userId ? friend.friend?.name : friend.user?.name;

      await this.notificationService.createAndSendNotification({
        userId: friendId,
        message: `${friendName}님이 일정 '${schedule.title}'에 초대되었습니다.`,
        type: NotificationType.SCHEDULE_INVITE,
        senderName: schedule.user.name,
      });
    }

    return { addFriends };
  }

  async deleteFriendInSchedule(
    scheduleId: number,
    userId: string,
    friendId: string,
  ) {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId },
      relations: ['friends', 'user'],
    });
    if (!schedule) {
      throw new NotFoundException('해당 일정을 찾을 수 없습니다.');
    }
    if (schedule.user.id !== userId) {
      throw new UnauthorizedException('해당 일정의 작성자가 아닙니다.');
    }

    const friendToRemove = schedule.friends.find(
      (friend) => friend.userId === friendId || friend.friendId === friendId,
    );
    if (!friendToRemove) {
      throw new NotFoundException('해당 친구는 일정에 포함되어 있지 않습니다.');
    }

    schedule.friends = schedule.friends.filter(
      (friend) => friend.id !== friendToRemove.id,
    );
    await this.scheduleRepository.save(schedule);

    const deletedFriend = await this.userRepository.findOne({
      where: { id: friendId },
    });
    return { friendId: deletedFriend.id, friendName: deletedFriend.name };
  }

  async deleteSchedule(scheduleId: number, userId: string) {
    const schedule = await this.scheduleRepository.findOne({
      where: { id: scheduleId },
      relations: ['user'],
    });
    if (!schedule) {
      throw new NotFoundException('해당 일정을 찾을 수 없습니다.');
    }
    if (schedule.user.id !== userId) {
      throw new UnauthorizedException('해당 일정의 작성자가 아닙니다.');
    }
    await this.scheduleRepository.softDelete(scheduleId);
    return { scheduleId };
  }
}
