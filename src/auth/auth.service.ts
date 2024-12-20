import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    // 이메일로 유저 찾기
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    // 비밀번호 확인
    const isPasswordMatching = await bcrypt.compare(password, user.password);
    if (!isPasswordMatching) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    return user;
  }

  async login(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const { email, password } = loginDto;

    // 사용자 검증
    const user = await this.validateUser(email, password);

    // JWT 페이로드 생성
    const payload = { id: user.id, email: user.email, admin: user.admin };
    const accessToken = this.jwtService.sign(payload);

    return { accessToken };
  }

  async loginAdmin(loginDto: LoginDto): Promise<{ accessToken: string }> {
    const { email, password } = loginDto;

    // 사용자 검증
    const user = await this.validateUser(email, password);

    // 관리자 여부 확인
    if (!user.admin) {
      throw new ForbiddenException('관리자 권한이 없습니다.');
    }

    // JWT 페이로드 생성
    const payload = { id: user.id, email: user.email, admin: user.admin };
    const accessToken = this.jwtService.sign(payload);

    return { accessToken };
  }
}
