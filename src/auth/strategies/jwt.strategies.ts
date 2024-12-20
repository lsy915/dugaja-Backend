import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Authorization 헤더에서 토큰 추출
      secretOrKey: 'SECRET_KEY', // JWT 검증 키
    });
  }

  //JWT 검증 후 사용자 정보 반환

  async validate(payload: any) {
    return { id: payload.id, email: payload.email, admin: payload.admin };
  }
}
