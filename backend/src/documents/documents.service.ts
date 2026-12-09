import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { VersionsService } from '../versions/versions.service';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private readonly documentsRepository: Repository<Document>,
    private readonly versionsService: VersionsService,
  ) {}

  async create(createDocumentDto: CreateDocumentDto, ownerId: string): Promise<Document> {
    const document = this.documentsRepository.create({
      ...createDocumentDto,
      content: createDocumentDto.content || '<p></p>',
      ownerId,
    });
    return this.documentsRepository.save(document);
  }

  async findAll(userId: string): Promise<Document[]> {
    return this.documentsRepository
      .createQueryBuilder('doc')
      .leftJoinAndSelect('doc.owner', 'owner')
      .leftJoin('doc.shares', 'share')
      .where('(doc.owner_id = :userId OR share.shared_with_id = :userId)', { userId })
      .andWhere('doc.is_deleted = :isDeleted', { isDeleted: false })
      .orderBy('doc.updated_at', 'DESC')
      .getMany();
  }

  async findOne(id: string, userId: string): Promise<Document> {
    const document = await this.documentsRepository
      .createQueryBuilder('doc')
      .leftJoinAndSelect('doc.owner', 'owner')
      .leftJoinAndSelect('doc.folder', 'folder')
      .leftJoin('doc.shares', 'share')
      .where('doc.id = :id', { id })
      .andWhere('(doc.owner_id = :userId OR share.shared_with_id = :userId)', { userId })
      .andWhere('doc.is_deleted = :isDeleted', { isDeleted: false })
      .getOne();

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    return document;
  }

  async update(id: string, updateDocumentDto: UpdateDocumentDto, userId: string): Promise<Document> {
    const document = await this.findOne(id, userId);

    if (document.ownerId !== userId) {
      // Check if user has editor permission via shares
      const hasEditPermission = await this.documentsRepository
        .createQueryBuilder('doc')
        .leftJoin('doc.shares', 'share')
        .where('doc.id = :id', { id })
        .andWhere('share.shared_with_id = :userId', { userId })
        .andWhere('share.permission = :permission', { permission: 'editor' })
        .getOne();

      if (!hasEditPermission) {
        throw new ForbiddenException('You do not have permission to edit this document');
      }
    }

    const oldContent = document.content || '';
    const { sessionId, ...docFields } = updateDocumentDto;
    Object.assign(document, docFields);
    const updatedDocument = await this.documentsRepository.save(document);

    if (updateDocumentDto.content !== undefined && updateDocumentDto.content !== oldContent) {
      await this.versionsService.recordVersion(
        id,
        userId,
        updateDocumentDto.content,
        oldContent,
        undefined,
        sessionId,
      );
    }

    return updatedDocument;
  }

  async softDelete(id: string, userId: string): Promise<void> {
    const document = await this.documentsRepository.findOne({
      where: { id, ownerId: userId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    document.isDeleted = true;
    await this.documentsRepository.save(document);
  }

  async getByFolder(folderId: string, userId: string): Promise<Document[]> {
    return this.documentsRepository.find({
      where: {
        folderId,
        ownerId: userId,
        isDeleted: false,
      },
      order: { updatedAt: 'DESC' },
    });
  }
}
