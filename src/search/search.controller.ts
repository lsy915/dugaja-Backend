import { Controller, Get, Query } from "@nestjs/common";
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SearchService } from "./search.service";
import { GetSearchDto } from "./docs/Search.docs";

@ApiTags('Search')
@ApiBearerAuth()
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @ApiOperation({
    summary: '주요 지역 검색창 API',
    description: '주요 지역을 검색창 미리보기에 표시합니다.',
  })
  @ApiOkResponse({
    description: '조회 성공',
    type: [GetSearchDto],
  })
  @Get()
  async GetSearch(@Query('keyword') keyword: string) {
    return await this.searchService.GetSearch(keyword);
  }

  @ApiOperation({
    summary: '주요 지역 검색 결과 API',
    description: '검색된 주요 지역의 (Test - 우선 날씨만) 정보를 반환합니다. | 예상 시간 30초 | (주의! 정확한 장소 명을 입력해야합니다. 광화문X 광화문·덕수궁O)',
  })
  @Get('result')
  async GetSearchResult(@Query('keyword') keyword: string) {
    return await this.searchService.GetSearchResult(keyword);
  }
}