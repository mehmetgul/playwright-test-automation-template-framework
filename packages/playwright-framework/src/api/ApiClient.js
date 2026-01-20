const { configLoader } = require('../utils/config-loader');

class ApiClient {
    constructor(request) {
        this.request = request;
        this.config = configLoader.getEnvConfig();
    }

    async get(url, options) {
        return this.request.get(`${this.config.baseURL}${url}`, options);
    }

    async post(url, data, options) {
        return this.request.post(`${this.config.baseURL}${url}`, { data, ...options });
    }

    async put(url, data, options) {
        return this.request.put(`${this.config.baseURL}${url}`, { data, ...options });
    }

    async delete(url, options) {
        return this.request.delete(`${this.config.baseURL}${url}`, options);
    }

    async patch(url, data, options) {
        return this.request.patch(`${this.config.baseURL}${url}`, { data, ...options });
    }
}

module.exports = { ApiClient };