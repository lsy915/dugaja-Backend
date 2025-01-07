import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Friend } from './entities/friend.entity';
import { UserService } from '../user/user.service';
import { ReceivedFriendRequestDto } from './dto/received-friend-request.dto';
import { NotificationService } from '@root/notification/notification.service';
import { CreateNotificationDto } from '@root/notification/dto/create-notification.dto';
import { NotificationType } from '@root/notification/entities/notification.entity';
import { User } from '@root/user/entities/user.entity';

@Injectable()
export class FriendService {
  constructor(
    @InjectRepository(Friend)
    private readonly friendRepository: Repository<Friend>,
    private readonly userService: UserService,
    private readonly notificationservice: NotificationService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getReceivedFriendRequests(
    userId: string,
  ): Promise<ReceivedFriendRequestDto[]> {
    const receivedRequests = await this.friendRepository.find({
      where: {
        friend: { id: userId },
        status: 'pending',
      },
      relations: ['user'],
    });

    return receivedRequests.map((request) => ({
      id: request.id,
      name: request.user.name,
    }));
  }

  async sendFriendRequest(userId: string, friendName: string): Promise<string> {
    const friend = await this.userService.findByName(friendName);
    if (!friend) {
      throw new NotFoundException('해당 이름의 유저를 찾을 수 없습니다.');
    }
    const sender = await this.userService.findById(userId);
    if (!sender) {
      throw new NotFoundException('발신자를 찾을 수 없습니다.');
    }

    const existingRequest = await this.friendRepository.findOne({
      where: [
        { userId, friendId: friend.id },
        { userId: friend.id, friendId: userId },
      ],
    });
    if (existingRequest) {
      throw new BadRequestException('이미 친구 요청이 존재합니다.');
    }

    const friendRequest = this.friendRepository.create({
      userId,
      friendId: friend.id,
      status: 'pending',
    });
    await this.friendRepository.save(friendRequest);

    const notificationDto: CreateNotificationDto = {
      userId: friend.id,
      message: `${sender.name}님으로부터 친구 요청이 도착했습니다.`,
      type: NotificationType.FRIEND_REQUEST,
      senderName: sender.name,
    };
    console.log('Notification DTO:', notificationDto);
    await this.notificationservice.createAndSendNotification(notificationDto);

    return '친구 요청이 성공적으로 전송되었습니다.';
  }

  async respondToFriendRequest(
    requestId: number,
    userId: string,
    status: string,
  ): Promise<string> {
    const friendRequest = await this.friendRepository.findOne({
      where: { id: requestId },
      relations: ['friend'], // 요청한 사용자 정보 포함
    });

    if (!friendRequest) {
      throw new NotFoundException('친구 요청을 찾을 수 없습니다.');
    }

    if (friendRequest.friend.id !== userId) {
      throw new ForbiddenException('이 친구 요청에 대한 권한이 없습니다.');
    }

    if (friendRequest.status !== 'pending') {
      throw new BadRequestException('이미 처리된 친구 요청입니다.');
    }

    // 요청 수락/거절 처리
    friendRequest.status = status;
    await this.friendRepository.save(friendRequest);

    return status === 'accepted'
      ? '친구 요청을 수락했습니다.'
      : '친구 요청을 거절했습니다.';
  }

  async getFriends(userId: string): Promise<{ id: string; name: string }[]> {
    const friends = await this.friendRepository.find({
      where: [
        { userId, status: 'accepted', deletedAt: null },
        { friendId: userId, status: 'accepted', deletedAt: null },
      ],
      relations: ['user', 'friend'],
    });

    return friends.map((friend) => {
      if (friend.user.id === userId) {
        return { id: friend.friend.id, name: friend.friend.name };
      } else {
        return { id: friend.user.id, name: friend.user.name };
      }
    });
  }

  async deleteFriend(userId: string, friendId: string): Promise<string> {
    const friendRelation = await this.friendRepository.findOne({
      where: [
        { userId, friendId, status: 'accepted', deletedAt: null },
        {
          userId: friendId,
          friendId: userId,
          status: 'accepted',
          deletedAt: null,
        },
      ],
    });

    if (!friendRelation) {
      throw new NotFoundException('해당 친구를 찾을 수 없습니다.');
    }

    await this.friendRepository.softRemove(friendRelation);

    return '친구가 성공적으로 삭제되었습니다.';
  }

  async searchUsers(
    userId: string,
    keyword: string,
  ): Promise<{ id: string; name: string }[]> {
    if (!keyword || keyword.trim().length === 0) {
      throw new BadRequestException('검색 키워드는 비어 있을 수 없습니다.');
    }

    const users = await this.userRepository
      .createQueryBuilder('user')
      .leftJoin(
        'friend',
        'friend',
        '(friend.userId = user.id AND friend.friendId = :userId) OR (friend.friendId = user.id AND friend.userId = :userId)',
        { userId },
      )
      .where('user.name LIKE :keyword', { keyword: `%${keyword}%` })
      .andWhere('(friend.id IS NULL OR friend.status = :rejected )', {
        rejected: 'rejected',
      })
      .andWhere('user.id != :userId', { userId })
      .andWhere('user.deletedAt IS NULL')
      .orderBy('user.name', 'ASC')
      .getMany();

    if (users.length === 0) {
      throw new NotFoundException('조건에 맞는 사용자를 찾을 수 없습니다.');
    }

    return users.map((user) => ({
      id: user.id,
      name: user.name,
    }));
  }
}
