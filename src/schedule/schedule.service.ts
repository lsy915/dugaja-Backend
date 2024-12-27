import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Schedule } from "./entity/schedule.entity";
import { In, Repository } from "typeorm";
import { ScheduleInfo } from "./entity/schedule_info.entity";
import { ScheduleLists } from "./entity/schedule_lists.entity";
import { User } from "@root/user/entities/user.entity";
import { Friend } from "@root/friend/entities/friend.entity";
import { CreateScheduleDto } from "./dto/schedule.dto";
import { CreateScheduleArriveDto, CreateScheduleStartDto } from "./dto/schedule_info.dto";
import { CreateScheduleBucketDto, CreateScheduleCheckDto } from "./dto/schedule_lists.dto";

@Injectable()
export class ScheduleService {
  constructor(
    @InjectRepository(Schedule) private readonly scheduleRepository: Repository<Schedule>,
    @InjectRepository(ScheduleInfo) private readonly infoRepository: Repository<ScheduleInfo>,
    @InjectRepository(ScheduleLists) private readonly listsRepository: Repository<ScheduleLists>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Friend) private readonly friendRepository: Repository<Friend>,
  ) {}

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
    const schedule = this.scheduleRepository.create({ ...scheduleDto, period: period, user: { id: userId } });
    const savedSchedule = await this.scheduleRepository.save(schedule);

    const startInfo = this.infoRepository.create({
       ...startDto, schedule: savedSchedule });
    const arriveInfo = this.infoRepository.create({
       ...arriveDto, schedule: savedSchedule });
    await this.infoRepository.save([startInfo, arriveInfo]);

    if(bucketDto && bucketDto.length > 0) {
      const bucketList = bucketDto.map((bucket) =>
        this.listsRepository.create({ ...bucket, schedule: savedSchedule }),
      );
      await this.listsRepository.save(bucketList);
    }
    if(checkDto && checkDto.length > 0) {
      const checkList = checkDto.map((check) =>
        this.listsRepository.create({ ...check, schedule: savedSchedule }),
      );
      await this.listsRepository.save(checkList);
    }

    if(friendIds && friendIds.length > 0) {
      const validFriends = await this.friendRepository.find({
        where: [
          { userId, friendId: In(friendIds), status: 'accepted' },
          { userId: In(friendIds), friendId: userId, status: 'accepted' },
        ],
        relations: ['user', 'friend'],
      });
      if (validFriends.length !== friendIds.length) {
        throw new UnauthorizedException('유효하지 않은 친구가 포함되어 있습니다.');
      }
      savedSchedule.friends = validFriends;
      await this.scheduleRepository.save(savedSchedule);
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
    .leftJoin('user', 'friendUser', 'friend.friendId = friendUser.id OR friend.userId = friendUser.id')
    .leftJoinAndSelect('schedule.user', 'user')
    .select([
      'schedule.id as id',
      'schedule.title as title',
      'schedule.location as location',
      'schedule.period as period',
      'friend.id as friendId',
      'friendUser.id as friendUserId',
      'friendUser.name as friendName',
      'schedule.review as review',
      'schedule.image as image',
      'user.id as userid',
      'user.name as userName',
    ])
    // .where('schedule.userId = :userId', { userId })
    .where('(schedule.userId = :userId OR friend.friendId = :userId OR friend.userId = :userId)', { userId })
    .orderBy('schedule.createdAt', 'DESC')
    .getRawMany();

    const uniqueSchedules = schedules.reduce((acc, schedule) => {
      const existingSchedule = acc.find((item) => item.id === schedule.id);
      if (!existingSchedule) {
        acc.push({
          id: schedule.id,
          title: schedule.title,
          location: schedule.location,
          period: schedule.period,
          review: schedule.review,
          image: schedule.image,
          user: { id: schedule.userid, name: schedule.userName },
          friends: [],
        });
      }
      return acc;
    }, []);

    uniqueSchedules.forEach((schedule) => {
      schedule.friends = schedules
        .filter((row) => row.id === schedule.id && row.friendUserId !== schedule.user.id)
        .reduce((acc, row) => {
          const isDuplicate = acc.find((friend) => friend.userId === row.friendUserId);
          if (!isDuplicate) {
            acc.push({
              id: row.friendId,
              userId: row.friendUserId,
              name: row.friendName,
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
      'schedule.location as location',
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
      where: { type: 'start', schedule: { id: scheduleId } }
    });
    const arriveInfo = await this.infoRepository.findOne({
      where: { type: 'arrive', schedule: { id: scheduleId } }
    });
    if (!startInfo || !arriveInfo) {
      throw new NotFoundException('해당 일정의 출발 또는 도착 정보를 찾을 수 없습니다.')
    }
    
    const bucketList = await this.listsRepository.find({
      where: { type: 'bucket', schedule: { id: scheduleId } }
    });
    const checkList = await this.listsRepository.find({
      where: { type: 'check', schedule: { id: scheduleId } }
    });

    const friends = await this.scheduleRepository
    .createQueryBuilder('schedule')
    .leftJoin('schedule.friends', 'friend')
    .leftJoin('user', 'friendUser', 'friend.friendId = friendUser.id OR friend.userId = friendUser.id')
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
      location: schedule.location,
      period: schedule.period,
      review: schedule.review,
      image: schedule.image,
      createdBy: {
        id: schedule.userid,
        name: schedule.userName,
      },
      startInfo, arriveInfo, bucketList, checkList, friendList
    };
  }

  async updateSchedule() {}

  async deleteSchedule() {}
}