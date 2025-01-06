import { ApiProperty } from "@nestjs/swagger";

export class EventsDto {
  @ApiProperty({ example: '[세종문화회관] 2025 한글일일달력전', description: '행사 명' })
  EVENT_NM: string;

  @ApiProperty({ example: '2024-12-17~2025-01-12', description: '행사 기간' })
  EVENT_PERIOD: string;

  @ApiProperty({ example: '세종이야기전시장', description: '행사 장소' })
  EVENT_PLACE: string;

  @ApiProperty({ example: 126.976817249422, description: '행사 좌표 x값 (경도)' })
  EVENT_X: number;

  @ApiProperty({ example: 37.5721860410735, description: '행사 좌표 y값 (위도)' })
  EVENT_Y: number;

  @ApiProperty({ example: false, description: '유무료 여부' })
  PAY_YN: Boolean;

  @ApiProperty({ example: 'https://culture.seoul.go.kr/cmmn/file/getImage.do?atchFileId=96960f6e8f6644d1b5bfaf460f987f9c&thumb=Y', description: '행사 대표 이미지' })
  THUMBNAIL: string;

  @ApiProperty({ example: 'https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=151853&menuNo=200009', description: '행사 상세 정보 URL' })
  URL: string;

  @ApiProperty({ example: '이건 없는경우가 더 많은듯', description: '행사 기타 세부정보' })
  EVENT_ETC_DETAIL: string;
}

export class GetSearchResultDto {
  @ApiProperty({ example: '광화문·덕수궁', description: '지역 명' })
  nameData: string;

  @ApiProperty({ example: '보통', description: '인구밀도 레벨' })
  congestionLV: string;

  @ApiProperty({ example: '사람이 몰려있을 수 있지만 크게 붐비지는 않아요. 도보 이동에 큰 제약이 없어요.', description: '인구밀도 메세지' })
  congestionMSG: string;

  @ApiProperty({ example: '2025-01-03 10:30', description: '날씨 업데이트 시간' })
  weatherTime: string;

  @ApiProperty({ example: '-2.1', description: '온도' })
  temp: string;

  @ApiProperty({ example: '-2.2', description: '체감온도' })
  sensibleTemp: string;

  @ApiProperty({ example: '비 또는 눈 소식이 없어요.', description: '날씨 정보 메세지' })
  pcpMSG: string;

  @ApiProperty({ example: '1', description: '자외선 레벨' })
  UVLV: string;

  @ApiProperty({ example: '낮음', description: '자외선 레벨' })
  UVIndex: string;

  @ApiProperty({ example: '햇볕에 민감한 분들은 자외선 차단제를 발라주세요.', description: '자외선 레벨 메세지' })
  UVMSG: string;

  @ApiProperty({ example: '23', description: '미세먼지 농도' })
  pm10: string;

  @ApiProperty({ example: '좋음', description: '미세먼지 메세지' })
  pm10MSG: string;

  @ApiProperty({ example: '15', description: '초미세먼지 농도' })
  pm25: string;

  @ApiProperty({ example: '좋음', description: '초미세먼지 메세지' })
  pm25MSG: string;

  @ApiProperty({ example: '대기질에 이상이 없어요.', description: '통합대기환경등급별 메세지' })
  airMSG: string;

  @ApiProperty({ type: [EventsDto], description: '행사 리스트' })
  events: EventsDto[];
}