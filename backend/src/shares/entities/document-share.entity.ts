import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Document } from '../../documents/entities/document.entity';

export enum SharePermission {
  VIEWER = 'viewer',
  EDITOR = 'editor',
}

@Entity('document_shares')
export class DocumentShare {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Document, (document) => document.shares, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'document_id' })
  document: Document;

  @Column({ name: 'document_id' })
  documentId: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'shared_with_id' })
  sharedWith: User;

  @Column({ name: 'shared_with_id' })
  sharedWithId: string;

  @Column({
    type: 'enum',
    enum: SharePermission,
    default: SharePermission.VIEWER,
  })
  permission: SharePermission;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn({ name: 'shared_by_id' })
  sharedBy: User;

  @Column({ name: 'shared_by_id' })
  sharedById: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
