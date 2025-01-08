import { Body, Controller, Delete, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from "@nestjs/swagger";
import { ReportService } from "./report.service";
import { CreateReportDto } from "./dto/report.dto";
import { JwtPayload, User } from "@root/auth/decorator/auth.decorator";
import { CreateReportSuccess, DeleteReportSuccess, ReportFailResponse } from "./docs/Report.docs";
import { JwtAuthGuard } from "@root/auth/guards/jwt-auth.guard";
import { AdminGuard } from "@root/auth/guards/admin.guard";

@ApiTags('Report')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Controller('report')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @ApiOperation({
    summary: '신고 접수 API',
    description: '해당 게시물에 대한 신고를 작성합니다.'
  })
  @ApiCreatedResponse({
    description: '신고 접수 성공',
    type: CreateReportSuccess
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ReportFailResponse,
  })
  @Post(':postId')
  async createReport(
    @Param('postId') id: number,
    @User() user: JwtPayload,
    @Body() dto: CreateReportDto
  ) {
    const report = await this.reportService.createReport(id, user.id, dto.reason);
    return { message: '신고가 접수되었습니다.', reportId: report.id };
  }

  @ApiOperation({
    summary: '신고 조회 API',
    description: '현재 접수된 신고 목록을 출력합니다. (관리자만 가능)'
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ReportFailResponse,
  })
  @UseGuards(AdminGuard)
  @Get()
  async getReport(@User() user: JwtPayload) {
    return this.reportService.getReport(user.id);
  }

  @ApiOperation({
    summary: '신고 삭제 API',
    description: '특정 신고를 삭제 합니다. (관리자만 가능)',
  })
  @ApiOkResponse({
    description: '신고 삭제 성공',
    type: DeleteReportSuccess,
  })
  @ApiUnauthorizedResponse({
    description: '유효하지 않은 사용자 입니다.',
    type: ReportFailResponse,
  })
  @UseGuards(AdminGuard)
  @Delete(':postId')
  async deleteReport(@Param('postId') id: number, @User() user: JwtPayload) {
    await this.reportService.deleteReport(id, user.id);
    return { message: '신고 삭제 성공' };
  }
}