import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { join } from "path";
import * as xlsx from 'xlsx';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from "rxjs";

@Injectable()
export class SearchService {
  private locations: {
    CATEGORY: string;
    NO: number;
    AREA_CD: string;
    AREA_NM: string;
    ENG_NM: string;
  }[];
  
  private readonly apiKey: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    const filePath = join(process.cwd(), 'src/common/database/resource/서울시_주요_116장소명_목록.xlsx');
    const workbook = xlsx.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) {
      throw new NotFoundException('데이터를 찾을 수 없습니다.');
    }
    this.locations = xlsx.utils.sheet_to_json(sheet);
    this.apiKey = this.configService.get<string>('API_KEY');
  }

  async GetInfo(keyword: string) {
    if (!keyword) {
      throw new BadRequestException('잘못된 검색 결과 입니다.');
    }
    const apiUrl = `http://openapi.seoul.go.kr:8088/${this.apiKey}/json/citydata/1/1/${keyword}`
    try {
      const response = await firstValueFrom(this.httpService.get(apiUrl));
      const rawData = response.data;

      return rawData;
    } catch(e) {
      throw new InternalServerErrorException('예기치 못한 오류가 발생했습니다. 다시 한번 실행해 주십시오.');
    }
  }

  async GetSearch(keyword: string) {
    if (!keyword) return [];

    const findLocations = this.locations
    .filter((location) => location.AREA_NM.includes(keyword))
    .map((location) => ({
      AREA_NM: location.AREA_NM,
    }));

    const searchResult = findLocations.slice(0, 10);
    return { searchResult };
  }

  async GetSearchResult(keyword: string) {
    const rawData = await this.GetInfo(keyword);

    const nameData = rawData.CITYDATA.LIVE_PPLTN_STTS[0].AREA_NM;
    const congestionLV = rawData.CITYDATA.LIVE_PPLTN_STTS[0].AREA_CONGEST_LVL;
    const congestionMSG = rawData.CITYDATA.LIVE_PPLTN_STTS[0].AREA_CONGEST_MSG;
    
    // 날씨
    const weatherTime = rawData.CITYDATA.WEATHER_STTS[0].WEATHER_TIME;
    const temp = rawData.CITYDATA.WEATHER_STTS[0].TEMP;
    const sensibleTemp = rawData.CITYDATA.WEATHER_STTS[0].SENSIBLE_TEMP;
    const pcpMSG = rawData.CITYDATA.WEATHER_STTS[0].PCP_MSG;
    const UVLV = rawData.CITYDATA.WEATHER_STTS[0].UV_INDEX_LVL;
    const UVIndex = rawData.CITYDATA.WEATHER_STTS[0].UV_INDEX;
    const UVMSG = rawData.CITYDATA.WEATHER_STTS[0].UV_MSG;
    const pm10 = rawData.CITYDATA.WEATHER_STTS[0].PM10;
    const pm10MSG = rawData.CITYDATA.WEATHER_STTS[0].PM10_INDEX;
    const pm25 = rawData.CITYDATA.WEATHER_STTS[0].PM25;
    const pm25MSG = rawData.CITYDATA.WEATHER_STTS[0].PM25_INDEX;
    const airMSG = rawData.CITYDATA.WEATHER_STTS[0].AIR_MSG;

    // 문화행사 리스트
    const events = rawData.CITYDATA.EVENT_STTS;

    return {
      nameData,
      congestionLV,
      congestionMSG,
      weatherTime,
      temp,
      sensibleTemp,
      pcpMSG,
      UVLV,
      UVIndex,
      UVMSG,
      pm10,
      pm10MSG,
      pm25,
      pm25MSG,
      airMSG,
      events,
    };
  }
}