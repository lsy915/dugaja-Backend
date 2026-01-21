import { CanActivate, ExecutionContext, Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { User } from "@root/user/entities/user.entity";
import { Schedule } from "../entity/schedule.entity";
import { Reflector } from "@nestjs/core";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";

@Injectable()
export class ScheduleGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Schedule)
    private readonly scheduleRepository: Repository<Schedule>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user.id;
    const scheduleId = +request.params.id;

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

    request.schedule = schedule;

    return true;
  }
}