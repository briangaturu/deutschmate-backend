export interface AccessTokenPayload {
    sub: string;
    email: string;
    fullName: string;
    type: 'access';
}
export interface RefreshTokenPayload {
    sub: string;
    type: 'refresh';
}
export declare function signAccessToken(payload: Omit<AccessTokenPayload, 'type'>): string;
export declare function signRefreshToken(payload: Omit<RefreshTokenPayload, 'type'>): string;
export declare function verifyAccessToken(token: string): AccessTokenPayload;
export declare function verifyRefreshToken(token: string): RefreshTokenPayload;
export declare function getRefreshExpiryDate(): Date;
//# sourceMappingURL=jwt.d.ts.map