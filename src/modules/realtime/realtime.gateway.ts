import { Server } from "socket.io"
import { RedisService, redisService, TokenService } from "../../common/services"
import { IAuthSocket } from "../../common/types/express.types"
import { Server as HttpServerType } from 'node:http';
import { gatewayAuthentication } from "../../middleware";

export class RealtimeGateway {
    private io!: Server
    private tokenService: TokenService
    private redis: RedisService

    constructor() {
        this.tokenService = new TokenService()
        this.redis = redisService
    }

    intializeIo =  async (httpServer: HttpServerType) => {

        this.io = new Server(httpServer, {
            cors: { origin: "*" }
        })

        this.io.of("/").use(gatewayAuthentication)


        this.io.on("connection", async (socket: IAuthSocket) => {



            socket.on("disconnect", async () => {
                await this.redis.removeSocket(socket.data.user._id, socket.id);
                const connections = await this.redis.getSockets(socket.data.user._id) ?? [];
                if (connections.length < 1) {
                    this.io.emit("offline_user", { userId: socket.data.user._id });
                }
            })

        })


    }
}

export const realtimeGateway =new RealtimeGateway()