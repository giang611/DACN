import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { createPatch, applyPatch, diffWords, Change } from 'diff';
import { DocumentVersion } from './entities/document-version.entity';
import { Document } from '../documents/entities/document.entity';

export interface VersionDiffPayload {
  /** Unified diff patch (GitHub-style compact hunks only, avoids data explosion) */
  patch?: string;
  /** Legacy fallback for old records */
  changes?: Change[];
  addedWords: number;
  removedWords: number;
  patchBytes?: number;
  fullBytes?: number;
}

@Injectable()
export class VersionsService {
  private static readonly SNAPSHOT_INTERVAL = 15;
  private static readonly COALESCE_WINDOW_MS = 2_000; // Prevent accidental double-saves within 2s while preserving child edits per visit

  constructor(
    @InjectRepository(DocumentVersion)
    private readonly versionsRepository: Repository<DocumentVersion>,
    @InjectRepository(Document)
    private readonly documentsRepository: Repository<Document>,
  ) {}

  private stripHtml(html: string): string {
    return (html || '')
      .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim();
  }

  private computeWordStats(oldHtml: string, newHtml: string): { addedWords: number; removedWords: number } {
    const oldText = this.stripHtml(oldHtml);
    const newText = this.stripHtml(newHtml);
    const changes = diffWords(oldText, newText);
    let addedWords = 0;
    let removedWords = 0;
    for (const c of changes) {
      const words = c.value.trim().split(/\s+/).filter(Boolean).length;
      if (c.added) addedWords += words;
      if (c.removed) removedWords += words;
    }
    return { addedWords, removedWords };
  }

  async recordVersion(
    documentId: string,
    authorId: string,
    newContent: string,
    oldContent: string,
    customSummary?: string,
    sessionId?: string,
  ): Promise<void> {
    if (newContent === oldContent && !customSummary) {
      return;
    }

    const normalizedSessionId = sessionId?.trim() || null;

    const latestVersion = await this.versionsRepository.findOne({
      where: { documentId },
      order: { versionNumber: 'DESC' },
    });

    const count = latestVersion ? latestVersion.versionNumber : 0;
    const now = Date.now();

    // Prevent duplicate rapid double-saves within 2s in the same editing visit
    if (
      latestVersion &&
      latestVersion.type === 'delta' &&
      !latestVersion.name &&
      !customSummary &&
      latestVersion.authorId === authorId &&
      (latestVersion.sessionId || null) === normalizedSessionId &&
      now - new Date(latestVersion.createdAt).getTime() < VersionsService.COALESCE_WINDOW_MS
    ) {
      const prevVersion = await this.versionsRepository.findOne({
        where: { documentId, versionNumber: latestVersion.versionNumber - 1 },
      });
      const baseContent = prevVersion
        ? await this.reconstructContent(documentId, prevVersion)
        : oldContent;

      const patch = createPatch('doc.html', baseContent || '', newContent || '', '', '', { context: 2 });
      const { addedWords, removedWords } = this.computeWordStats(baseContent || '', newContent || '');
      const patchBytes = Buffer.byteLength(patch, 'utf8');
      const fullBytes = Buffer.byteLength(newContent || '', 'utf8');

      latestVersion.diff = {
        patch,
        addedWords,
        removedWords,
        patchBytes,
        fullBytes,
      } as VersionDiffPayload;
      latestVersion.summary = `+${addedWords} từ, -${removedWords} từ`;
      await this.versionsRepository.save(latestVersion);
      return;
    }

    const versionNumber = count + 1;
    const isMilestone =
      versionNumber === 1 || count % VersionsService.SNAPSHOT_INTERVAL === 0;

    if (isMilestone) {
      const { addedWords, removedWords } = this.computeWordStats(oldContent || '', newContent || '');
      const fullBytes = Buffer.byteLength(newContent || '', 'utf8');
      await this.versionsRepository.save({
        documentId,
        authorId,
        versionNumber,
        type: 'snapshot',
        content: newContent,
        sessionId: normalizedSessionId,
        diff: {
          addedWords,
          removedWords,
          patchBytes: fullBytes,
          fullBytes,
        } as VersionDiffPayload,
        summary: customSummary || (versionNumber === 1 ? 'Khởi tạo tài liệu' : `Mốc lưu đầy đủ #${versionNumber}`),
      });
    } else {
      // GitHub-style unified patch (only changed hunks, NOT full document!)
      const patch = createPatch('doc.html', oldContent || '', newContent || '', '', '', { context: 2 });
      const { addedWords, removedWords } = this.computeWordStats(oldContent || '', newContent || '');
      const patchBytes = Buffer.byteLength(patch, 'utf8');
      const fullBytes = Buffer.byteLength(newContent || '', 'utf8');

      const summary = customSummary || `+${addedWords} từ, -${removedWords} từ`;

      await this.versionsRepository.save({
        documentId,
        authorId,
        versionNumber,
        type: 'delta',
        content: null,
        sessionId: normalizedSessionId,
        diff: {
          patch,
          addedWords,
          removedWords,
          patchBytes,
          fullBytes,
        } as VersionDiffPayload,
        summary,
      });
    }
  }

  async listVersions(documentId: string) {
    const versions = await this.versionsRepository
      .createQueryBuilder('v')
      .leftJoinAndSelect('v.author', 'author')
      .select([
        'v.id',
        'v.documentId',
        'v.authorId',
        'v.versionNumber',
        'v.type',
        'v.name',
        'v.sessionId',
        'v.summary',
        'v.diff',
        'v.createdAt',
        'author.id',
        'author.fullName',
        'author.email',
        'author.avatarUrl',
      ])
      .where('v.documentId = :documentId', { documentId })
      .orderBy('v.versionNumber', 'DESC')
      .getMany();

    // Strip bulky patch text from list response; only send lightweight stats
    return versions.map((v) => {
      const diffObj = (v.diff || {}) as VersionDiffPayload;
      return {
        id: v.id,
        documentId: v.documentId,
        authorId: v.authorId,
        author: v.author,
        versionNumber: v.versionNumber,
        type: v.type,
        name: v.name,
        sessionId: v.sessionId ?? null,
        summary: v.summary,
        addedWords: diffObj.addedWords ?? 0,
        removedWords: diffObj.removedWords ?? 0,
        patchBytes: diffObj.patchBytes ?? 0,
        fullBytes: diffObj.fullBytes ?? 0,
        createdAt: v.createdAt,
      };
    });
  }

  private async reconstructContent(
    documentId: string,
    targetVersion: DocumentVersion,
  ): Promise<string> {
    if (targetVersion.type === 'snapshot') {
      return targetVersion.content || '';
    }

    const snapshot = await this.versionsRepository.findOne({
      where: {
        documentId,
        type: 'snapshot',
        versionNumber: LessThanOrEqual(targetVersion.versionNumber),
      },
      order: { versionNumber: 'DESC' },
    });

    const fromVersion = snapshot ? snapshot.versionNumber + 1 : 1;
    const deltas = await this.versionsRepository
      .createQueryBuilder('v')
      .where('v.documentId = :documentId', { documentId })
      .andWhere('v.type = :type', { type: 'delta' })
      .andWhere('v.versionNumber >= :fromVersion', { fromVersion })
      .andWhere('v.versionNumber <= :toVersion', {
        toVersion: targetVersion.versionNumber,
      })
      .orderBy('v.versionNumber', 'ASC')
      .getMany();

    let content = snapshot ? snapshot.content || '' : '';

    for (const delta of deltas) {
      if (!delta.diff) continue;
      const diffData = delta.diff as VersionDiffPayload;

      if (typeof diffData.patch === 'string') {
        const patched = applyPatch(content, diffData.patch);
        if (patched !== false) {
          content = patched;
        }
      } else if (diffData.changes && Array.isArray(diffData.changes)) {
        // Backward compatibility for legacy records
        content = diffData.changes
          .filter((c) => !c.removed)
          .map((c) => c.value)
          .join('');
      }
    }

    return content;
  }

  async getVersionDetail(
    documentId: string,
    versionId: string,
  ): Promise<{
    content: string;
    previousContent: string;
    wordDiff: Array<{ value: string; added?: boolean; removed?: boolean }>;
    patch: string | null;
  }> {
    const version = await this.versionsRepository.findOne({
      where: { id: versionId, documentId },
    });

    if (!version) {
      throw new NotFoundException('Không tìm thấy phiên bản này.');
    }

    const content = await this.reconstructContent(documentId, version);

    let previousContent = '';
    if (version.versionNumber > 1) {
      const prevVersion = await this.versionsRepository.findOne({
        where: {
          documentId,
          versionNumber: LessThanOrEqual(version.versionNumber - 1),
        },
        order: { versionNumber: 'DESC' },
      });
      if (prevVersion) {
        previousContent = await this.reconstructContent(documentId, prevVersion);
      }
    }

    // Compute readable word-level diff on plain text for Google Docs / GitHub visual comparison
    const prevPlain = this.stripHtml(previousContent);
    const currPlain = this.stripHtml(content);
    const wordDiff = diffWords(prevPlain, currPlain).map((c) => ({
      value: c.value,
      added: c.added || undefined,
      removed: c.removed || undefined,
    }));

    const diffObj = (version.diff || {}) as VersionDiffPayload;

    return {
      content,
      previousContent,
      wordDiff,
      patch: diffObj.patch || null,
    };
  }

  async getVersionContent(documentId: string, versionId: string): Promise<string> {
    const version = await this.versionsRepository.findOne({
      where: { id: versionId, documentId },
    });
    if (!version) {
      throw new NotFoundException('Không tìm thấy phiên bản này.');
    }
    return this.reconstructContent(documentId, version);
  }

  async renameVersion(
    documentId: string,
    versionId: string,
    name: string,
  ): Promise<DocumentVersion> {
    const version = await this.versionsRepository.findOne({
      where: { id: versionId, documentId },
    });
    if (!version) {
      throw new NotFoundException('Không tìm thấy phiên bản này.');
    }
    version.name = name.trim() || null;
    return this.versionsRepository.save(version);
  }

  async restoreVersion(
    documentId: string,
    versionId: string,
    userId: string,
  ): Promise<string> {
    const document = await this.documentsRepository.findOne({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Không tìm thấy tài liệu.');
    }

    const targetVersion = await this.versionsRepository.findOne({
      where: { id: versionId, documentId },
    });
    if (!targetVersion) {
      throw new NotFoundException('Không tìm thấy phiên bản này.');
    }

    const restoredContent = await this.reconstructContent(documentId, targetVersion);
    const oldContent = document.content || '';

    document.content = restoredContent;
    await this.documentsRepository.save(document);

    await this.recordVersion(
      documentId,
      userId,
      restoredContent,
      oldContent,
      `Khôi phục từ phiên bản v${targetVersion.versionNumber}${targetVersion.name ? ` (${targetVersion.name})` : ''}`,
      `restore-${Date.now()}`,
    );

    return restoredContent;
  }
}
