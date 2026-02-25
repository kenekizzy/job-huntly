import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { File, FileDocument } from '../schemas/file.schema';

@Injectable()
export class FileRepository {
  constructor(@InjectModel(File.name) private fileModel: Model<FileDocument>) {}

  async create(fileData: Partial<File>): Promise<FileDocument> {
    const file = new this.fileModel(fileData);
    return file.save();
  }

  async findById(id: string): Promise<FileDocument | null> {
    return this.fileModel.findById(id).exec();
  }

  async findByUploader(
    uploaderId: string,
    uploaderType: string,
  ): Promise<FileDocument[]> {
    return this.fileModel
      .find({ uploaderId, uploadedBy: uploaderType, isActive: true })
      .sort({ createdAt: -1 })
      .exec();
  }

  async softDelete(id: string): Promise<FileDocument | null> {
    return this.fileModel
      .findByIdAndUpdate(id, { isActive: false }, { new: true })
      .exec();
  }
}
