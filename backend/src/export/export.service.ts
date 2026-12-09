import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs';
import { Document } from '../documents/entities/document.entity';

// Use CommonJS require for pdfkit to avoid default-export interop issues
// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit');

@Injectable()
export class ExportService {
  constructor(
    @InjectRepository(Document)
    private readonly documentRepository: Repository<Document>,
  ) {}

  private resolveFonts(): { regular: string; bold: string } {
    const candidates: Array<{ regular: string; bold: string }> = [
      {
        regular: 'C:\\Windows\\Fonts\\arial.ttf',
        bold: 'C:\\Windows\\Fonts\\arialbd.ttf',
      },
      {
        regular: 'C:\\Windows\\Fonts\\segoeui.ttf',
        bold: 'C:\\Windows\\Fonts\\segoeuib.ttf',
      },
      {
        regular: '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        bold: '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
      },
    ];

    for (const pair of candidates) {
      if (fs.existsSync(pair.regular) && fs.existsSync(pair.bold)) {
        return pair;
      }
    }
    return { regular: 'Helvetica', bold: 'Helvetica-Bold' };
  }

  private decodeEntities(text: string): string {
    return text
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  }

  async exportToPdf(documentId: string): Promise<Buffer> {
    const document = await this.documentRepository.findOne({
      where: { id: documentId },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    const fonts = this.resolveFonts();

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margin: 56,
        info: {
          Title: document.title || 'Tai lieu',
          Author: 'Google Docs',
        },
      });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Register Unicode Vietnamese fonts if available
      if (fonts.regular !== 'Helvetica') {
        doc.registerFont('DocRegular', fonts.regular);
        doc.registerFont('DocBold', fonts.bold);
      }
      const regularFont = fonts.regular !== 'Helvetica' ? 'DocRegular' : 'Helvetica';
      const boldFont = fonts.regular !== 'Helvetica' ? 'DocBold' : 'Helvetica-Bold';

      // Document Title
      doc
        .font(boldFont)
        .fontSize(20)
        .fillColor('#111827')
        .text(document.title || 'Tài liệu không có tiêu đề', { align: 'center' });
      doc.moveDown(1.2);

      const html = document.content || '';

      // Split HTML into sequential blocks (headings, paragraphs, list items, blockquotes, images)
      const blockRegex =
        /<(h1|h2|h3|p|li|blockquote|pre)[^>]*>([\s\S]*?)<\/\1>|<img[^>]+src="([^"]+)"[^>]*\/?>/gi;

      let matchedAny = false;
      let match: RegExpExecArray | null;

      while ((match = blockRegex.exec(html)) !== null) {
        matchedAny = true;
        const [, tag, innerHtml, imgSrc] = match;

        if (imgSrc) {
          this.renderImageBlock(doc, imgSrc);
          continue;
        }

        // Check if this block itself wraps an <img>
        const nestedImg = /<img[^>]+src="([^"]+)"/i.exec(innerHtml || '');
        if (nestedImg?.[1]) {
          this.renderImageBlock(doc, nestedImg[1]);
        }

        const cleanText = this.decodeEntities(
          (innerHtml || '')
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<[^>]+>/g, ''),
        ).trim();

        if (!cleanText) continue;

        const lowerTag = (tag || 'p').toLowerCase();
        if (lowerTag === 'h1') {
          doc.moveDown(0.5);
          doc.font(boldFont).fontSize(17).fillColor('#0f172a').text(cleanText, { lineGap: 4 });
          doc.moveDown(0.3);
        } else if (lowerTag === 'h2') {
          doc.moveDown(0.4);
          doc.font(boldFont).fontSize(14.5).fillColor('#1e293b').text(cleanText, { lineGap: 4 });
          doc.moveDown(0.25);
        } else if (lowerTag === 'h3') {
          doc.moveDown(0.3);
          doc.font(boldFont).fontSize(12.5).fillColor('#334155').text(cleanText, { lineGap: 3 });
          doc.moveDown(0.2);
        } else if (lowerTag === 'li') {
          doc
            .font(regularFont)
            .fontSize(11.5)
            .fillColor('#1e293b')
            .text(`•  ${cleanText}`, { indent: 14, lineGap: 4 });
        } else if (lowerTag === 'blockquote') {
          doc
            .font(regularFont)
            .fontSize(11)
            .fillColor('#475569')
            .text(`"${cleanText}"`, { indent: 18, lineGap: 4 });
          doc.moveDown(0.3);
        } else {
          doc
            .font(regularFont)
            .fontSize(11.5)
            .fillColor('#1e293b')
            .text(cleanText, { lineGap: 4 });
          doc.moveDown(0.4);
        }
      }

      if (!matchedAny) {
        const fallback = this.decodeEntities(html.replace(/<[^>]+>/g, '')).trim();
        doc
          .font(regularFont)
          .fontSize(11.5)
          .fillColor('#1e293b')
          .text(fallback || '(Tài liệu trống)', { lineGap: 4 });
      }

      // Footer
      doc.moveDown(2);
      doc
        .font(regularFont)
        .fontSize(9)
        .fillColor('#94a3b8')
        .text(`Xuất từ Google Docs — ${new Date().toLocaleDateString('vi-VN')}`, {
          align: 'center',
        });

      doc.end();
    });
  }

  private renderImageBlock(doc: any, src: string): void {
    try {
      const dataUrlMatch = /^data:image\/(png|jpeg|jpg);base64,(.+)$/i.exec(src);
      if (!dataUrlMatch) return;
      const imgBuffer = Buffer.from(dataUrlMatch[2], 'base64');
      doc.moveDown(0.4);
      doc.image(imgBuffer, {
        fit: [460, 340],
        align: 'center',
      });
      doc.moveDown(0.6);
    } catch {
      // Skip unsupported/corrupted image silently without failing PDF export
    }
  }
}
