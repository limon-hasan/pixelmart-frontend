export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "active" | "suspended" | "banned";
export type ProductStatus = "pending" | "approved" | "rejected";
export type LicenseType = "standard" | "extended" | "commercial";

export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ApiResponse<T> {
    success: boolean;
    statusCode: number;
    message: string;
    meta?: PaginationMeta;
    data: T;
}

export interface CategorySummary {
    _id: string;
    name: string;
    slug: string;
    icon: string;
    description?: string;
    isActive?: boolean;
}

export interface SellerSummary {
    _id: string;
    name: string;
    image?: string;
    storeName?: string;
    isVerified?: boolean;
}

export interface DigitalAssetMeta {
    fileName: string;
    fileSize: number;
    mimeType: string;
}

export interface Product {
    _id: string;
    title: string;
    slug: string;
    shortDescription: string;
    description: string;
    price: number;
    discountPrice: number | null;
    category: CategorySummary | string;
    seller: SellerSummary | string;
    thumbnail: string;
    previewImages: string[];
    liveDemoUrl: string;
    tags: string[];
    features: string[];
    version?: string;
    licenseType: LicenseType;
    digitalAsset: DigitalAssetMeta;
    status: ProductStatus;
    rejectionReason?: string;
    isFeatured: boolean;
    totalSales?: number;
    averageRating: number;
    totalReviews?: number;
    createdAt: string;
    updatedAt?: string;
}

export interface AuthUser {
    _id: string;
    name: string;
    email: string;
    image?: string;
    bio?: string;
    role: UserRole;
    status?: UserStatus;
    emailVerified?: boolean;
    wishlist?: string[];
    sellerApplication?: {
        storeName?: string;
        expertise?: string;
        portfolioUrl?: string;
        status?: "none" | "pending" | "approved" | "rejected";
    };
    sellerVerification?: {
        status?: "none" | "pending" | "approved" | "rejected";
    };
    createdAt?: string;
}
