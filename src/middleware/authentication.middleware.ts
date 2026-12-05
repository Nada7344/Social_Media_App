import { TokenTypeEnum } from "../common/enums/security.enum.js";
import type { Request, Response, NextFunction } from 'express'
import { UnauthorizedException } from "../common/exceptions/domain.exception.js";
import { tokenService, TokenService } from "../common/services/token.service.js";
import { IAuthSocket } from "../common/types/express.types";
import { redisService } from "../common/services";


// HTTP Authentication

export const authentecation = (tokenType: TokenTypeEnum = TokenTypeEnum.ACCESS) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const [schema, credentials] = req.headers.authorization?.split(" ") || [];
    if (!schema || !credentials) {
      throw new UnauthorizedException("missing authentication key or invalid approach ")
    }

    const { user, decoded } = await tokenService.decodeToken({ token: credentials, tokenType });
    req.user = user;
    req.decoded = decoded;

    next();
  }
}


// Socket Authentication

export const gatewayAuthentication = async (socket: IAuthSocket, next: any) => {
  try {
    const token = socket.handshake.auth.authorization
      ?? socket.handshake.headers.authorization

    if (!token) {
      return next(new UnauthorizedException("missing authentication token"))
    } const { user, decoded } = await tokenService.decodeToken({ token })
    socket.data = { user, decoded }
    await redisService.addSocket(user._id, socket.id)

    next();
  } catch (error) {
    next(error)
  }
}
