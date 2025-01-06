import { Controller, Get, Query } from "@nestjs/common";
import { ApiBadRequestResponse, ApiBearerAuth, ApiInternalServerErrorResponse, ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SearchService } from "./search.service";
import { GetSearchDto, SearchBadRequestResponse, SearchInternalServerErrorResponse } from "./docs/Search.docs";
import { GetSearchResultDto } from "./docs/SearchGet.Docs";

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
    description: '검색된 주요 지역의 정보를 반환합니다. (주의! 정확한 장소 명을 입력해야합니다. 광화문X 광화문·덕수궁O)',
  })
  @ApiOkResponse({
    description: '조회 성공',
    type: GetSearchResultDto,
  })
  @ApiBadRequestResponse({
    description: '잘못된 키워드',
    type: SearchBadRequestResponse,
  })
  @ApiInternalServerErrorResponse({
    description: '연결 실패 오류',
    type: SearchInternalServerErrorResponse,
  })
  @Get('result')
  async GetSearchResult(@Query('keyword') keyword: string) {
    return await this.searchService.GetSearchResult(keyword);
  }
}