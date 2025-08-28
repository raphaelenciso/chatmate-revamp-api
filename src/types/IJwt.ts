import { JwtPayload as JwtPayloadType } from 'jsonwebtoken';

/**
 * JWT Payload interface
 */
export interface JwtPayload extends JwtPayloadType {
  id: string;
  email: string;
  role: string;
}
