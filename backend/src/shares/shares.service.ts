import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentShare, SharePermission } from './entities/document-share.entity';
import { CreateShareDto } from './dto/create-share.dto';
import { DocumentsService } from '../documents/documents.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class SharesService {
  constructor(
    @InjectRepository(DocumentShare)
    private readonly sharesRepository: Repository<DocumentShare>,
    private readonly documentsService: DocumentsService,
    private readonly usersService: UsersService,
  ) {}

  async share(createShareDto: CreateShareDto, sharedById: string): Promise<DocumentShare> {
    const document = await this.documentsService.findOne(createShareDto.documentId, sharedById);

    if (document.ownerId !== sharedById) {
      throw new ForbiddenException('Only the document owner can share this document');
    }

    const targetUser = await this.usersService.findByEmail(createShareDto.email);
    if (!targetUser) {
      throw new NotFoundException('User with this email not found');
    }

    if (targetUser.id === sharedById) {
      throw new BadRequestException('Cannot share a document with yourself');
    }

    // Check if already shared
    const existingShare = await this.sharesRepository.findOne({
      where: {
        documentId: createShareDto.documentId,
        sharedWithId: targetUser.id,
      },
    });

    if (existingShare) {
      existingShare.permission = createShareDto.permission;
      return this.sharesRepository.save(existingShare);
    }

    const share = this.sharesRepository.create({
      documentId: createShareDto.documentId,
      sharedWithId: targetUser.id,
      sharedById,
      permission: createShareDto.permission,
    });

    return this.sharesRepository.save(share);
  }

  async getShares(documentId: string, userId: string): Promise<DocumentShare[]> {
    // Verify user has access to the document
    await this.documentsService.findOne(documentId, userId);

    return this.sharesRepository.find({
      where: { documentId },
      relations: ['sharedWith', 'sharedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async removeShare(id: string, userId: string): Promise<void> {
    const share = await this.sharesRepository.findOne({
      where: { id },
      relations: ['document'],
    });

    if (!share) {
      throw new NotFoundException('Share not found');
    }

    if (share.document.ownerId !== userId && share.sharedWithId !== userId) {
      throw new ForbiddenException('Not authorized to remove this share');
    }

    await this.sharesRepository.remove(share);
  }

  async checkPermission(
    documentId: string,
    userId: string,
  ): Promise<SharePermission | null> {
    const share = await this.sharesRepository.findOne({
      where: { documentId, sharedWithId: userId },
    });

    return share?.permission ?? null;
  }
}
