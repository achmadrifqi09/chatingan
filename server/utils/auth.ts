import { SignJWT, jwtVerify } from 'jose';
import type { JWTPayload } from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'your-jwt-secret-key-min-32-characters');

export const signToken = async (payload: any) => {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secret);
};

export const verifyToken = async (token: string): Promise<JWTPayload | null> => {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch {
    return null;
  }
};
