"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const socket_io_1 = require("socket.io");
const services_1 = require("../../common/services");
class RealtimeGateway {
    constructor() { }
    intializeIo = (httpServer) => {
        const io = new socket_io_1.Server(httpServer, {
            cors: { origin: "*" }
        });
        io.of("/").use(async (socket, next) => {
            try {
                const tokenService = new services_1.TokenService();
                const { user, decoded } = await tokenService.decodeToken({ token: socket.handshake.auth.authorization || socket.handshake.headers.authorization });
                socket.data = { user, decoded };
                await services_1.redisService.addSocket(user._id, socket.id);
                console.log(await services_1.redisService.getSockets(user._id));
                next();
            }
            catch (error) {
                next(error);
            }
        });
    };
}
exports.RealtimeGateway = RealtimeGateway;
