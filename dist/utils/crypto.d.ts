export declare function hashPassword(password: string): Promise<string>;
export declare function verifyPassword(password: string, hash: string): Promise<boolean>;
export declare function generateToken(bytes?: number): string;
export declare function hashToken(token: string): string;
//# sourceMappingURL=crypto.d.ts.map