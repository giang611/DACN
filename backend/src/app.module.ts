import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DocumentsModule } from './documents/documents.module';
import { FoldersModule } from './folders/folders.module';
import { SharesModule } from './shares/shares.module';
import { CollaborationModule } from './collaboration/collaboration.module';
import { ExportModule } from './export/export.module';
import { CommentsModule } from './comments/comments.module';
import { VersionsModule } from './versions/versions.module';
import { DocumentVersion } from './versions/entities/document-version.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: parseInt(config.get<string>('DB_PORT', '5432'), 10),
        database: config.get<string>('DB_DATABASE', 'vietdocs'),
        username: config.get<string>('DB_USERNAME', 'postgres'),
        password: config.get<string>('DB_PASSWORD', 'postgres'),
        entities: [DocumentVersion],
        autoLoadEntities: true,
        synchronize: true,
      }),
    }),
    AuthModule,
    UsersModule,
    DocumentsModule,
    FoldersModule,
    SharesModule,
    CollaborationModule,
    ExportModule,
    CommentsModule,
    VersionsModule,
  ],
})
export class AppModule {}
