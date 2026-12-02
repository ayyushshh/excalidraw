export interface ApiResponse {
    status: number;
    success: boolean;
    message:  string;
    data?: unknown;
    jwtToken?: string;
}