import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { FoldersService } from './folders.service';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('api/folders')
export class FoldersController {
  constructor(private readonly foldersService: FoldersService) {}

  @Post()
  async create(
    @Body() createFolderDto: CreateFolderDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.foldersService.create(createFolderDto, userId);
  }

  @Get()
  async findAll(
    @CurrentUser('id') userId: string,
    @Query('root') root?: string,
  ) {
    if (root === 'true') {
      return this.foldersService.getRootFolders(userId);
    }
    return this.foldersService.findAll(userId);
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.foldersService.findOne(id, userId);
  }

  @Get(':id/children')
  async getChildren(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.foldersService.getChildren(id, userId);
  }

  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateFolderDto: UpdateFolderDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.foldersService.update(id, updateFolderDto, userId);
  }

  @Delete(':id')
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.foldersService.delete(id, userId);
  }
}
