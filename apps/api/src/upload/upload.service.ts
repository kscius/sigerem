import { BadRequestException, Injectable, StreamableFile } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FormatoArchivo } from '@prisma/client';
import { createReadStream, existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { basename, extname, join } from 'path';
import { randomUUID } from 'crypto';

const ALLOWED_MIME = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_BYTES = 10 * 1024 * 1024;

const MAGIC: { mime: string; bytes: number[] }[] = [
  { mime: 'application/pdf', bytes: [0x25, 0x50, 0x44, 0x46] },
  { mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { mime: 'image/png', bytes: [0x89, 0x50, 0x4e, 0x47] },
];

@Injectable()
export class UploadService {
  readonly uploadDir: string;

  constructor(private readonly config: ConfigService) {
    this.uploadDir = this.config.get<string>('UPLOAD_DIR') ?? join(process.cwd(), 'uploads');
    if (!existsSync(this.uploadDir)) {
      mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  static multerOptions(uploadDir: string) {
    return {
      storage: diskStorage({
        destination: (_req: unknown, _file: Express.Multer.File, cb: (e: Error | null, d: string) => void) => {
          if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (_req: unknown, file: Express.Multer.File, cb: (e: Error | null, n: string) => void) => {
          const ext = extname(file.originalname).toLowerCase();
          cb(null, `${randomUUID()}${ext}`);
        },
      }),
      limits: { fileSize: MAX_BYTES },
      fileFilter: (_req: unknown, file: Express.Multer.File, cb: (e: Error | null, ok: boolean) => void) => {
        if (!ALLOWED_MIME.has(file.mimetype)) {
          cb(new BadRequestException('Tipo de archivo no permitido. Use PDF, JPG o PNG.'), false);
          return;
        }
        cb(null, true);
      },
    };
  }

  static validateUpload(mimetype: string, size: number, buffer?: Buffer) {
    if (!ALLOWED_MIME.has(mimetype)) {
      throw new BadRequestException('Tipo de archivo no permitido. Use PDF, JPG o PNG.');
    }
    if (size > MAX_BYTES) {
      throw new BadRequestException('El archivo excede el limite de 10 MB.');
    }
    if (buffer) {
      UploadService.validateMagicBytes(buffer, mimetype);
    }
  }

  static validateMagicBytes(buffer: Buffer, mimetype: string) {
    const rule = MAGIC.find((m) => m.mime === mimetype);
    if (!rule) return;
    const valid = rule.bytes.every((b, i) => buffer[i] === b);
    if (!valid) {
      throw new BadRequestException('El contenido del archivo no coincide con su tipo declarado.');
    }
  }

  static formatoFromMime(mimetype: string): FormatoArchivo {
    if (mimetype === 'application/pdf') return FormatoArchivo.PDF;
    if (mimetype === 'image/jpeg') return FormatoArchivo.JPG;
    return FormatoArchivo.PNG;
  }

  openFile(filePath: string, downloadName?: string) {
    if (!existsSync(filePath)) {
      throw new BadRequestException('Archivo no encontrado en el servidor.');
    }
    const ext = extname(filePath).toLowerCase();
    const mime =
      ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png' : 'image/jpeg';
    return new StreamableFile(createReadStream(filePath), {
      type: mime,
      disposition: `inline; filename="${downloadName ?? basename(filePath)}"`,
    });
  }
}
