"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.realtimeGateway = exports.RealtimeGateway = void 0;
const socket_io_1 = require("socket.io");
const services_1 = require("../../common/services");
const middleware_1 = require("../../middleware");
class RealtimeGateway {
    io;
    tokenService;
    redis;
    constructor() {
        this.tokenService = new services_1.TokenService();
        this.redis = services_1.redisService;
    }
    intializeIo = async (httpServer) => {
        this.io = new socket_io_1.Server(httpServer, {
            cors: { origin: "*" }
        });
        this.io.of("/").use(middleware_1.gatewayAuthentication);
        this.io.on("connection", async (socket) => {
            socket.on("disconnect", async () => {
                await this.redis.removeSocket(socket.data.user._id, socket.id);
                const connections = await this.redis.getSockets(socket.data.user._id) ?? [];
                if (connections.length < 1) {
                    this.io.emit("offline_user", { userId: socket.data.user._id });
                }
            });
        });
    };
}
exports.RealtimeGateway = RealtimeGateway;
exports.realtimeGateway = new RealtimeGateway();
