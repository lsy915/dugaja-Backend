import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { WsException } from "@nestjs/websockets";

@Injectable()
export class WebsocketGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const client = context.switchToWs().getClient();
    const token = this.extractTokenFromHeader(client);

    if(!token) {
      throw new WsException('web토큰필요');
    }
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_SECRET,
      });
      client.user = payload;
    } catch(e) {
      throw new UnauthorizedException('유효하지 않은 web토큰')
    }
    return true;
  }

  private extractTokenFromHeader(client: any): string | null {
    const authHeader = client.handshake.headers.authorization;
    if(!authHeader) return null;
    const [bearer, token] = authHeader.split(' ');
    return bearer === 'Bearer' ? token : null;
  }
}