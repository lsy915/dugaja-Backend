import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateFriendRequestDto {
  @ApiProperty({ description: '친구 이름', example: '친구 이름' })
  @IsNotEmpty()
  @IsString()
  friendName: string;
}
