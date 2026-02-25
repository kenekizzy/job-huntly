import { Injectable, NotFoundException } from '@nestjs/common';
import { FileRepository } from './file.repository';
import { File, FileDocument } from '../schemas/file.schema';

@Injectable()
export class FileService {
  constructor(private readonly fileRepository: FileRepository) {}

  async create(fileData: Partial<File>): Promise<FileDocument> {
    return this.fileRepository.create(fileData);
  }

  async findById(id: string): Promise<FileDocument> {
    const file = await this.fileRepository.findById(id);
    if (!file) {
      throw new NotFoundException('File not found');
    }
    return file;
  }

  async findByUploader(
    uploaderId: string,
    uploaderType: string,
  ): Promise<FileDocument[]> {
    return this.fileRepository.findByUploader(uploaderId, uploaderType);
  }

  async delete(id: string): Promise<void> {
    const file = await this.fileRepository.softDelete(id);
    if (!file) {
      throw new NotFoundException('File not found');
    }
    // TODO: Delete actual file from storage
  }
}
