
import { SignJWT, jwtVerify } from 'jose';

const accessSecret = process.env.ACCESS_SECRET;
const refreshSecret = process.env.REFRESH_SECRET;

function getJwtSecrets() {
    if (!accessSecret || !refreshSecret) {
        throw new Error('Faltan ACCESS_SECRET y/o REFRESH_SECRET en variables de entorno');
    }

    return {
        accessToken: new TextEncoder().encode(accessSecret),
        refreshToken: new TextEncoder().encode(refreshSecret),
    };
}

interface JWTPayload {
    id: string;
    email: string;
    role: 'ADMIN' | 'USER';
    [key: string]: any;
}

export async function generateAccessToken(payload: JWTPayload) {
    const { accessToken } = getJwtSecrets();
    return await new SignJWT(payload).setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('15m')
        .sign(accessToken);
}

export async function generateRefreshToken(payload: JWTPayload) {
    const { refreshToken } = getJwtSecrets();
    return await new SignJWT(payload).setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(refreshToken);
}

export async function validateAccessToken(token: string) {
    try {
        const { accessToken } = getJwtSecrets();
        const { payload } = await jwtVerify(token, accessToken);
        return payload as unknown as JWTPayload;
    } catch (error) {
        return null;
    }
}

export async function validateRefreshToken(token: string) {
    try {
        const { refreshToken } = getJwtSecrets();
        const { payload } = await jwtVerify(token, refreshToken);
        return payload as unknown as JWTPayload;
    } catch (error) {
        return null;
    }
}