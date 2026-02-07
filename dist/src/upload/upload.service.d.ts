export interface UploadResult {
    url: string;
    filename: string;
    originalName: string;
    size: number;
    mimeType: string;
}
export declare class UploadService {
    private readonly uploadPath;
    private readonly baseUrl;
    private readonly allowedMimeTypes;
    private readonly maxFileSize;
    constructor();
    private ensureUploadDirectory;
    private getExtension;
    validateFile(file: Express.Multer.File): void;
    uploadFile(file: Express.Multer.File, folder?: string): Promise<UploadResult>;
    uploadMultiple(files: Express.Multer.File[], folder?: string): Promise<UploadResult[]>;
    deleteFile(url: string): Promise<boolean>;
}
