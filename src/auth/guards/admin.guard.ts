import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user.admin) {
      throw new ForbiddenException(
        '접근 권한이 없습니다. 관리자만 접근 가능합니다.',
      );
    }

    return true;
  }
}
