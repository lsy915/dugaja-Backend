import { IsNotEmpty, IsString, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RespondFriendRequestDto {
  @ApiProperty({
    description: '요청 상태',
    example: 'accepted',
    enum: ['accepted', 'rejected'],
  })
  @IsNotEmpty()
  @IsString()
  @IsIn(['accepted', 'rejected'])
  status: string;
}
