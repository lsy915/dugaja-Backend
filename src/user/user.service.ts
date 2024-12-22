import {
  Injectable,
  ConflictException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getUserName(userId: string): Promise<{ name: string; email: string }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['name', 'email'],
    });

    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    return { name: user.name, email: user.email };
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, name, password, confirmPassword } = createUserDto;

    // 비밀번호와 비밀번호 재입력 검증
    if (password !== confirmPassword) {
      throw new BadRequestException(
        '비밀번호와 비밀번호 확인이 일치하지 않습니다.',
      );
    }

    // 이메일 중복 체크
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('이미 존재하는 이메일입니다.');
    }

    // 비밀번호 암호화
    const hashedPassword = await bcrypt.hash(password, 10);

    // 유저 생성
    const user = this.userRepository.create({
      email,
      name,
      password: hashedPassword,
    });
    return await this.userRepository.save(user);
  }
  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }
    return user;
  }

  //유저 정보 수정
  async updateUser(
    userId: string,
    updateUserDto: UpdateUserDto,
  ): Promise<string> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }

    // Update only the fields provided in the DTO
    Object.assign(user, updateUserDto);
    await this.userRepository.save(user);

    return '유저 이름이 성공적으로 수정되었습니다.';
  }

  //비밀번호 변경
  async updatePassword(
    userId: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<string> {
    const { email, name, newPassword, confirmPassword } = updatePasswordDto;

    // 유저 검증
    const user = await this.userRepository.findOne({
      where: { id: userId, email, name },
    });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }

    // 비밀번호와 비밀번호 확인 검증
    if (newPassword !== confirmPassword) {
      throw new BadRequestException(
        '비밀번호와 비밀번호 확인이 일치하지 않습니다.',
      );
    }

    // 새 비밀번호 암호화 및 저장
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await this.userRepository.save(user);

    return '비밀번호가 성공적으로 변경되었습니다.';
  }

  //회원 탈퇴

  async deleteUser(userId: string): Promise<string> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }

    await this.userRepository.delete(userId);

    return '회원 탈퇴가 성공적으로 처리되었습니다.';
  }
}
