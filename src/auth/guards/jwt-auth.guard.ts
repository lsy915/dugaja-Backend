import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from '../auth.service';
import { Reflector } from '@nestjs/core';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }
  canActivate(context: ExecutionContext) {
    // 요청 전 추가 로직 실행 가능!!
    return super.canActivate(context);
  }

  handleRequest(err, user, info, context: ExecutionContext) {
    if (err) {
      throw new UnauthorizedException(`인증 오류: ${err.message}`);
    }
    if (info) {
      console.error('JWT 검증 정보:', info.message);
      throw new UnauthorizedException(`인증 오류: ${info.message}`);
    }
    if (!user) {
      throw new UnauthorizedException(
        '유저가 존재하지 않거나 유효한 토큰이 아닙니다.',
      );
    }

    const request = context
      .switchToHttp()
      .getRequest<{
        authService: AuthService;
        headers: Record<string, string>;
      }>();

    const token = request.headers.authorization?.split(' ')[1];
    if (token && request.authService?.isTokenBlacklisted(token)) {
      throw new UnauthorizedException('로그아웃된 토큰입니다.');
    }
    return user;
  }
}
