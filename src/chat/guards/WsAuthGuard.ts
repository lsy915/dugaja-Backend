import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';

@Injectable()
export class WsAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient<Socket>();
    const token = client.handshake.auth?.token;

    if (!token) {
      throw new UnauthorizedException('Authorization 토큰이 누락되었습니다.');
    }

    try {
      const jwtToken = token.startsWith('Bearer ')
        ? token.split(' ')[1]
        : token;

      const payload = this.jwtService.verify(jwtToken);
      console.log('JWT Payload:', payload);

      client.data.user = {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        admin: payload.admin,
      };
      console.log('WebSocket Client Data:', client.data.user);
      return true;
    } catch (error) {
      console.error('JWT 검증 실패:', error.message);

      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('토큰이 만료되었습니다.');
      }
      if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('유효하지 않은 토큰입니다.');
      }

      throw new UnauthorizedException('JWT 인증에 실패했습니다.');
    }
  }
}
