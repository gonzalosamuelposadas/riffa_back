import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    create(createReviewDto: CreateReviewDto, user: AuthenticatedUser): Promise<{
        user: {
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        productId: string;
        reservationId: string;
        rating: number;
        title: string | null;
        comment: string | null;
        isVerified: boolean;
    }>;
    findByProduct(productId: string, take?: string, skip?: string): Promise<{
        reviews: {
            id: string;
            rating: number;
            title: string | null;
            comment: string | null;
            userName: string;
            isVerified: boolean;
            createdAt: Date;
        }[];
        total: number;
        avgRating: number;
        ratingDistribution: {
            1: number;
            2: number;
            3: number;
            4: number;
            5: number;
        };
    }>;
    update(id: string, updateReviewDto: UpdateReviewDto, user: AuthenticatedUser): Promise<{
        user: {
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        productId: string;
        reservationId: string;
        rating: number;
        title: string | null;
        comment: string | null;
        isVerified: boolean;
    }>;
    remove(id: string, user: AuthenticatedUser): Promise<{
        success: boolean;
    }>;
}
