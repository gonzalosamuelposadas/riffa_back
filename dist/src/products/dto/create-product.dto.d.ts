export declare class CreateProductImageDto {
    url: string;
    alt?: string;
    order?: number;
}
export declare class CreateProductVariantDto {
    name: string;
    sku?: string;
    price?: number;
    stock: number;
    size?: string;
    color?: string;
    colorHex?: string;
}
export declare class CreateProductDto {
    name: string;
    slug?: string;
    description?: string;
    price: number;
    comparePrice?: number;
    categoryId?: string;
    isActive?: boolean;
    isFeatured?: boolean;
    images?: CreateProductImageDto[];
    variants?: CreateProductVariantDto[];
}
