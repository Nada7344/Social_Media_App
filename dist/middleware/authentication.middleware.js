"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gatewayAuthentication = exports.authentecation = void 0;
const security_enum_js_1 = require("../common/enums/security.enum.js");
const domain_exception_js_1 = require("../common/exceptions/domain.exception.js");
const token_service_js_1 = require("../common/services/token.service.js");
const services_1 = require("../common/services");
// HTTP Authentication
const authentecation = (tokenType = security_enum_js_1.TokenTypeEnum.ACCESS) => {
    return async (req, res, next) => {
        const [schema, credentials] = req.headers.authorization?.split(" ") || [];
        if (!schema || !credentials) {
            throw new domain_exception_js_1.UnauthorizedException("missing authentication key or invalid approach ");
        }
        const { user, decoded } = await token_service_js_1.tokenService.decodeToken({ token: credentials, tokenType });
        req.user = user;
        req.decoded = decoded;
        next();
    };
};
exports.authentecation = authentecation;
// Socket Authentication
const gatewayAuthentication = async (socket, next) => {
    try {
        const token = socket.handshake.auth.authorization
            ?? socket.handshake.headers.authorization;
        if (!token) {
            return next(new domain_exception_js_1.UnauthorizedException("missing authentication token"));
        }
        const { user, decoded } = await token_service_js_1.tokenService.decodeToken({ token });
        socket.data = { user, decoded };
        await services_1.redisService.addSocket(user._id, socket.id);
        next();
    }
    catch (error) {
        next(error);
    }
};
exports.gatewayAuthentication = gatewayAuthentication;
