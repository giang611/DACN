import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { VersionsService } from './versions.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('api/documents/:documentId/versions')
export class VersionsController {
  constructor(private readonly versionsService: VersionsService) {}

  @Get()
  async listVersions(
    @Param('documentId', ParseUUIDPipe) documentId: string,
  ) {
    return this.versionsService.listVersions(documentId);
  }

  @Get(':versionId')
  async getVersion(
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
  ) {
    return this.versionsService.getVersionDetail(documentId, versionId);
  }

  @Patch(':versionId/name')
  async renameVersion(
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @Body('name') name: string,
  ) {
    return this.versionsService.renameVersion(documentId, versionId, name || '');
  }

  @Post(':versionId/restore')
  async restoreVersion(
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @Param('versionId', ParseUUIDPipe) versionId: string,
    @CurrentUser('id') userId: string,
  ) {
    const content = await this.versionsService.restoreVersion(
      documentId,
      versionId,
      userId,
    );
    return { content };
  }
}
