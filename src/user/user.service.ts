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

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getUserName(
    userId: string,
  ): Promise<{ name: string; email: string; admin: boolean }> {
    const user = await this.userRepository.findOne({
      where: { id: userId, deletedAt: null },
      select: ['name', 'email', 'admin'],
    });

    if (!user) {
      throw new NotFoundException('사용자를 찾을 수 없습니다.');
    }

    return { name: user.name, email: user.email, admin: user.admin };
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, name, password, confirmPassword } = createUserDto;

    // 비밀번호와 비밀번호 재입력 검증
    if (password !== confirmPassword) {
      throw new BadRequestException(
        '비밀번호와 비밀번호 확인이 일치하지 않습니다.',
      );
    }

    const existingUser = await this.userRepository.findOne({
      where: { email },
    });
    if (existingUser) {
      throw new ConflictException('이미 존재하는 이메일입니다.');
    }

    const existingUserByName = await this.userRepository.findOne({
      where: { name },
    });
    if (existingUserByName) {
      throw new ConflictException('이미 존재하는 이름입니다.');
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
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('해당 ID의 유저를 찾을 수 없습니다.');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { email, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }
    return user;
  }

  async findByName(name: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { name, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('해당 이름의 유저를 찾을 수 없습니다.');
    }
    return user;
  }

  //유저 정보 수정
  async updateUser(userId: string, updateData: Partial<User>): Promise<string> {
    const user = await this.userRepository.findOne({
      where: { id: userId, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }
    if (updateData.name) {
      const existingUserByName = await this.userRepository.findOne({
        where: { name: updateData.name },
      });

      if (existingUserByName && existingUserByName.id !== userId) {
        throw new ConflictException('이미 존재하는 이름입니다.');
      }
    }

    if (updateData.password) {
      console.log('Password before save:', updateData.password);
    }

    Object.assign(user, updateData);
    const savedUser = await this.userRepository.save(user);

    console.log('Updated User in DB:', savedUser);

    return '유저 정보가 성공적으로 수정되었습니다.';
  }

  //비밀번호 변경
  async updatePassword(
    userId: string,
    updatePasswordDto: UpdatePasswordDto,
  ): Promise<string> {
    const { currentPassword, newPassword, confirmPassword } = updatePasswordDto;

    const user = await this.userRepository.findOne({
      where: { id: userId, deletedAt: null },
    });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );
    if (!isPasswordValid) {
      throw new BadRequestException('현재 비밀번호가 올바르지 않습니다.');
    }

    if (newPassword !== confirmPassword) {
      throw new BadRequestException(
        '비밀번호와 비밀번호 확인이 일치하지 않습니다.',
      );
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userRepository.update(userId, { password: hashedPassword });

    return '비밀번호가 성공적으로 변경되었습니다.';
  }

  //회원 탈퇴

  async deleteUser(userId: string): Promise<string> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('유저를 찾을 수 없습니다.');
    }

    const uniqueSuffix = `_deleted_${Date.now()}`;
    const updatedName = `${user.name}${uniqueSuffix}`;
    const updatedEmail = `${user.email}${uniqueSuffix}`;

    await this.userRepository.update(userId, {
      name: updatedName,
      email: updatedEmail,
    });

    await this.userRepository.softDelete(userId);

    return '회원 탈퇴가 성공적으로 처리되었습니다.';
  }
}
