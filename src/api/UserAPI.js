"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserAPI = void 0;
const { ApiClient } = require('@your-company/playwright-framework');

class UserAPI {
    constructor(request) {
        this.apiClient = new ApiClient(request);
    }

    createUser(userData) {
        return __awaiter(this, void 0, void 0, function* () {
            const response = yield this.apiClient.post('/api/users', userData, {
                headers: {
                    'Authorization': `Bearer ${this.apiClient.config.apiKey}` // Use API key from config
                }
            });
            return response;
        });
    }
}
exports.UserAPI = UserAPI;