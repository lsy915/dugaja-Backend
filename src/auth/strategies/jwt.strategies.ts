import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Authorization 헤더에서 토큰 추출
      secretOrKey: configService.get<string>('SECRET_KEY'), // JWT 검증 키
    });
    console.log('Loaded SECRET_KEY:', configService.get<string>('SECRET_KEY'));
  }

  //JWT 검증 후 사용자 정보 반환

  async validate(payload: any) {
    if (!payload || !payload.id) {
      throw new UnauthorizedException('유효하지 않은 토큰입니다.');
    }
    return { id: payload.id, email: payload.email, admin: payload.admin };
  }
}
