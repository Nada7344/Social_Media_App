"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userResolver = exports.UserResolver = void 0;
const user_service_js_1 = __importDefault(require("../user.service.js"));
const user_authorization_js_1 = require("../user.authorization.js");
const authorization_middleware_js_1 = require("../../../middleware/authorization.middleware.js");
const validation_middleware_js_1 = require("../../../middleware/validation.middleware.js");
const user_validation_js_1 = require("../user.validation.js");
class UserResolver {
    userService;
    constructor() {
        this.userService = user_service_js_1.default;
    }
    profile = async (parent, args, { user }) => {
        await (0, authorization_middleware_js_1.GQLAuthorization)(user_authorization_js_1.endpoint.profile, user);
        await (0, validation_middleware_js_1.GQLValidation)(user_validation_js_1.profileGQL, args);
        const data = await this.userService.profile({});
        return { message: "User Profile ", data };
    };
}
exports.UserResolver = UserResolver;
exports.userResolver = new UserResolver();
