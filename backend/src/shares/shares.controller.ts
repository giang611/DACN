import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { SharesService } from './shares.service';
import { CreateShareDto } from './dto/create-share.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('api/shares')
export class SharesController {
  constructor(private readonly sharesService: SharesService) {}

  @Post()
  async share(
    @Body() createShareDto: CreateShareDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.sharesService.share(createShareDto, userId);
  }

  @Get(':documentId')
  async getShares(
    @Param('documentId', ParseUUIDPipe) documentId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.sharesService.getShares(documentId, userId);
  }

  @Delete(':id')
  async removeShare(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.sharesService.removeShare(id, userId);
  }
}
