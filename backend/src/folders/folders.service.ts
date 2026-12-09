import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Folder } from './entities/folder.entity';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';

@Injectable()
export class FoldersService {
  constructor(
    @InjectRepository(Folder)
    private readonly foldersRepository: Repository<Folder>,
  ) {}

  async create(createFolderDto: CreateFolderDto, ownerId: string): Promise<Folder> {
    const folder = this.foldersRepository.create({
      ...createFolderDto,
      ownerId,
    });
    return this.foldersRepository.save(folder);
  }

  async findAll(ownerId: string): Promise<Folder[]> {
    return this.foldersRepository.find({
      where: { ownerId },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: string, ownerId: string): Promise<Folder> {
    const folder = await this.foldersRepository.findOne({
      where: { id, ownerId },
      relations: ['children', 'parent'],
    });

    if (!folder) {
      throw new NotFoundException('Folder not found');
    }

    return folder;
  }

  async update(id: string, updateFolderDto: UpdateFolderDto, ownerId: string): Promise<Folder> {
    const folder = await this.findOne(id, ownerId);
    Object.assign(folder, updateFolderDto);
    return this.foldersRepository.save(folder);
  }

  async delete(id: string, ownerId: string): Promise<void> {
    const folder = await this.findOne(id, ownerId);
    await this.foldersRepository.remove(folder);
  }

  async getChildren(parentId: string, ownerId: string): Promise<Folder[]> {
    return this.foldersRepository.find({
      where: { parentId, ownerId },
      order: { name: 'ASC' },
    });
  }

  async getRootFolders(ownerId: string): Promise<Folder[]> {
    return this.foldersRepository.find({
      where: { ownerId, parentId: IsNull() },
      relations: ['children'],
      order: { name: 'ASC' },
    });
  }
}
