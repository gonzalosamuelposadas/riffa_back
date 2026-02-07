import { UploadService, UploadResult } from './upload.service';
export declare class UploadController {
    private readonly uploadService;
    constructor(uploadService: UploadService);
    uploadImage(file: Express.Multer.File, folder?: string): Promise<UploadResult>;
    uploadImages(files: Express.Multer.File[], folder?: string): Promise<UploadResult[]>;
    deleteImage(url: string): Promise<{
        success: boolean;
    }>;
}
