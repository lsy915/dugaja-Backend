import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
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
    const apiUrl = `http://openapi.seoul.go.kr:8088/${this.apiKey}/json/citydata/1/5/${keyword}`
    try {
      const response = await firstValueFrom(this.httpService.get(apiUrl));
      const rawData = response.data;

      return rawData;
    } catch(e) {
      throw new Error('데이터를 불러오는데 실패했습니다.');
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

    const weatherData = rawData.CITYDATA.WEATHER_STTS;
    if (!weatherData) {
      throw new NotFoundException('날씨 데이터를 찾지 못 했습니다.');
    }
    return weatherData;
  }
}