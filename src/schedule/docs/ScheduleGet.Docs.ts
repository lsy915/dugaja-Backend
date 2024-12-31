import { ApiProperty } from '@nestjs/swagger';

export class CreatedByDto {
  @ApiProperty({ example: '1efc1100-9d4c-6030-b4f2-8164a8f93b3e', description: '작성자의 ID' })
  id: string;

  @ApiProperty({ example: '이수엽', description: '작성자의 이름' })
  name: string;
}

export class StartInfoDto {
  @ApiProperty({ example: 1, description: '출발 정보의 ID' })
  id: number;

  @ApiProperty({ example: '2024-12-25T15:00:00.000Z', description: '출발 날짜 및 시간' })
  date: string;

  @ApiProperty({ example: '화정 고속 버스 터미널', description: '출발지' })
  start: string;

  @ApiProperty({ example: '서울 고속 버스 터미널', description: '도착지' })
  arrive: string;

  @ApiProperty({ example: '고속 버스', description: '교통 수단' })
  vehicle: string;

  @ApiProperty({ example: '늦지않기', description: '기타 사항' })
  etc: string;

  @ApiProperty({ example: 'start', description: '출발/도착 설정', enum: ['start', 'arrive'] })
  type: string;
}

export class ArriveInfoDto {
  @ApiProperty({ example: 1, description: '도착 정보의 ID' })
  id: number;

  @ApiProperty({ example: '2024-12-27T15:00:00.000Z', description: '출발 날짜 및 시간' })
  date: string;

  @ApiProperty({ example: '서울 고속 버스 터미널', description: '출발지' })
  start: string;

  @ApiProperty({ example: '화정 고속 버스 터미널', description: '도착지' })
  arrive: string;

  @ApiProperty({ example: '고속 버스', description: '교통 수단' })
  vehicle: string;

  @ApiProperty({ example: '집으로 가즈아', description: '기타 사항' })
  etc: string;

  @ApiProperty({ example: 'arrive', description: '출발/도착 설정', enum: ['start', 'arrive'] })
  type: string;
}

export class BucketItemDto {
  @ApiProperty({ example: 1, description: '버킷 리스트 항목 ID' })
  id: number;

  @ApiProperty({ example: '한복 대여하기', description: '버킷 리스트 내용' })
  content: string;

  @ApiProperty({ example: false, description: '완료 여부' })
  checked: boolean;

  @ApiProperty({ example: 'bucket', description: '버킷/체크 설정', enum: ['bucket', 'check'] })
  type: string;
}

export class CheckItemDto {
  @ApiProperty({ example: 1, description: '체크 리스트 항목 ID' })
  id: number;

  @ApiProperty({ example: '보조배터리', description: '체크 리스트 내용' })
  content: string;

  @ApiProperty({ example: false, description: '완료 여부' })
  checked: boolean;

  @ApiProperty({ example: 'check', description: '버킷/체크 설정', enum: ['bucket', 'check'] })
  type: string;
}

export class FriendDto {
  @ApiProperty({ example: 15, description: '친구 관계 ID' })
  id: number;

  @ApiProperty({ example: '1efc198f-3f19-63e0-a884-ad84b8963c69', description: '친구의 사용자 ID' })
  userId: string;

  @ApiProperty({ example: '이수엽2', description: '친구 이름' })
  name: string;
}

export class LocationDto {
  @ApiProperty({ example: 1, description: '장소 ID' })
  id: number;

  @ApiProperty({ example: '서울뼈구이매운족발', description: '장소 명' })
  location: string;
}

export class LocationByIdDto {
  @ApiProperty({ example: 1, description: '장소 ID' })
  id: number;

  @ApiProperty({ example: '서울뼈구이매운족발', description: '장소 명' })
  location: string;

  @ApiProperty({ example: '서울 동대문구 전농동 602-9', description: '주소' })
  address: string;

  @ApiProperty({ example: '127.051278756793', description: '위도' })
  latitude: string;

  @ApiProperty({ example: '37.5850349055577', description: '경도' })
  longitude: string;

  @ApiProperty({ example: '02-965-5838', description: '전화번호' })
  phone: string;
}

export class GetScheduleResponseDto {
  @ApiProperty({ example: 1, description: '일정 ID' })
  id: number;

  @ApiProperty({ example: '광화문 여행', description: '일정 제목' })
  title: string;

  @ApiProperty({ example: '2024-12-26~2024-12-28', description: '일정 기간' })
  period: string;

  @ApiProperty({ example: null, description: '일정 리뷰' })
  review: string | null;

  @ApiProperty({ example: null, description: '일정 이미지 URL' })
  image: string | null;

  @ApiProperty({ type: CreatedByDto, description: '작성자 정보' })
  user: CreatedByDto;

  @ApiProperty({ type: [LocationDto], description: '일정 지역' })
  locations: LocationDto[];

  @ApiProperty({ type: [FriendDto], description: '친구 리스트' })
  friends: FriendDto[];
}

export class GetScheduleByIdResponseDto {
  @ApiProperty({ example: 1, description: '일정 ID' })
  id: number;

  @ApiProperty({ example: '광화문 여행', description: '일정 제목' })
  title: string;

  @ApiProperty({ example: '2024-12-26~2024-12-28', description: '일정 기간' })
  period: string;

  @ApiProperty({ example: null, description: '일정 리뷰' })
  review: string | null;

  @ApiProperty({ example: null, description: '일정 이미지 URL' })
  image: string | null;

  @ApiProperty({ type: CreatedByDto, description: '작성자 정보' })
  createdBy: CreatedByDto;

  @ApiProperty({ type: StartInfoDto, description: '출발 정보' })
  startInfo: StartInfoDto;

  @ApiProperty({ type: ArriveInfoDto, description: '도착 정보' })
  arriveInfo: ArriveInfoDto;

  @ApiProperty({ type: [BucketItemDto], description: '버킷 리스트' })
  bucketList: BucketItemDto[];

  @ApiProperty({ type: [CheckItemDto], description: '체크 리스트' })
  checkList: CheckItemDto[];

  @ApiProperty({ type: [LocationByIdDto], description: '일정 지역 리스트' })
  locations: LocationByIdDto[];

  @ApiProperty({ type: [FriendDto], description: '친구 리스트' })
  friendList: FriendDto[];
}