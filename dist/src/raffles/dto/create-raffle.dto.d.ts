export declare enum RaffleStatus {
    DRAFT = "DRAFT",
    ACTIVE = "ACTIVE",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED"
}
export declare class CreateRaffleDto {
    name: string;
    description?: string;
    prize: string;
    prizeImage?: string;
    price: number;
    currency?: string;
    totalNumbers: number;
    maxPerUser: number;
    status?: RaffleStatus;
    drawDate?: string;
}
