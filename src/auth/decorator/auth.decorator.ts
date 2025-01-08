import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// 반환값 @User() user: JwtPayload -> user.id 하시면 id 나옵니다.
export interface JwtPayload {
  id: string;
  email: string;
  name: string;
  admin: boolean;
}

// id랑 이메일을 따로 뽑을 수 있게 작성했습니다. 필요없으면 그냥 JwtPayload 사용하심 됩니다.
export const User = createParamDecorator(
  (data: keyof JwtPayload, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);
