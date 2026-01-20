const { loadConfig } = require('../utils/config-loader');
const { logger } = require('../utils/logger');
const { RetryHandler } = require('../utils/retry-handler');
const { ApiError, ValidationError, AuthenticationError, AuthorizationError } = require('../utils/errors');

/**
 * Enhanced API Client with interceptors, retry logic, and better error handling
 */
class EnhancedApiClient {
    constructor(request, options = {}) {
        this.request = request;
        this.config = loadConfig();
        this.baseURL = options.baseURL || this.config.baseURL;
        this.timeout = options.timeout || 30000;
        
        // Initialize retry handler
        this.retryHandler = new RetryHandler({
            maxAttempts: options.maxRetries || 3,
            timeout: this.timeout,
            ...options.retryOptions
        });
        
        // Request/Response interceptors
        this.requestInterceptors = [];
        this.responseInterceptors = [];
        
        // Default headers
        this.defaultHeaders = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            ...options.defaultHeaders
        };
        
        // Add default interceptors
        this.setupDefaultInterceptors();
    }

    /**
     * Setup default interceptors
     */
    setupDefaultInterceptors() {
        // Request logging interceptor
        this.addRequestInterceptor(async (config) => {
            logger.info(`API Request: ${config.method} ${config.url}`);
            if (config.data) {
                logger.debug('Request Data:', JSON.stringify(config.data, null, 2));
            }
            return config;
        });
        
        // Response logging interceptor
        this.addResponseInterceptor(
            async (response) => {
                logger.info(`API Response: ${response.status} ${response.url}`);
                return response;
            },
            async (error) => {
                logger.error(`API Error: ${error.message}`);
                throw error;
            }
        );
        
        // Auth token interceptor (if configured)
        if (this.config.apiKey || this.config.apiToken) {
            this.addRequestInterceptor(async (config) => {
                if (this.config.apiKey) {
                    config.headers['X-API-Key'] = this.config.apiKey;
                }
                if (this.config.apiToken) {
                    config.headers['Authorization'] = `Bearer ${this.config.apiToken}`;
                }
                return config;
            });
        }
    }

    /**
     * Add request interceptor
     * @param {Function} fulfilled - Function to handle successful request
     * @param {Function} rejected - Function to handle failed request
     */
    addRequestInterceptor(fulfilled, rejected = null) {
        this.requestInterceptors.push({ fulfilled, rejected });
    }

    /**
     * Add response interceptor
     * @param {Function} fulfilled - Function to handle successful response
     * @param {Function} rejected - Function to handle failed response
     */
    addResponseInterceptor(fulfilled, rejected = null) {
        this.responseInterceptors.push({ fulfilled, rejected });
    }

    /**
     * Process request interceptors
     * @param {Object} config - Request configuration
     */
    async processRequestInterceptors(config) {
        let processedConfig = config;
        
        for (const interceptor of this.requestInterceptors) {
            try {
                processedConfig = await interceptor.fulfilled(processedConfig);
            } catch (error) {
                if (interceptor.rejected) {
                    processedConfig = await interceptor.rejected(error);
                } else {
                    throw error;
                }
            }
        }
        
        return processedConfig;
    }

    /**
     * Process response interceptors
     * @param {Object} response - Response object
     */
    async processResponseInterceptors(response) {
        let processedResponse = response;
        
        for (const interceptor of this.responseInterceptors) {
            try {
                processedResponse = await interceptor.fulfilled(processedResponse);
            } catch (error) {
                if (interceptor.rejected) {
                    processedResponse = await interceptor.rejected(error);
                } else {
                    throw error;
                }
            }
        }
        
        return processedResponse;
    }

    /**
     * Build full URL
     * @param {string} endpoint - API endpoint
     */
    buildUrl(endpoint) {
        if (endpoint.startsWith('http://') || endpoint.startsWith('https://')) {
            return endpoint;
        }
        return `${this.baseURL}${endpoint}`;
    }

    /**
     * Make HTTP request with retry logic
     * @param {string} method - HTTP method
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Request options
     */
    async makeRequest(method, endpoint, options = {}) {
        const url = this.buildUrl(endpoint);
        
        // Prepare request config
        let config = {
            method,
            url,
            headers: {
                ...this.defaultHeaders,
                ...options.headers
            },
            timeout: options.timeout || this.timeout,
            data: options.data,
            params: options.params,
            ...options
        };
        
        // Process request interceptors
        config = await this.processRequestInterceptors(config);
        
        // Execute request with retry
        return this.retryHandler.execute(async () => {
            try {
                const response = await this.request[method.toLowerCase()](url, {
                    headers: config.headers,
                    data: config.data,
                    params: config.params,
                    timeout: config.timeout
                });
                
                // Process response
                const processedResponse = await this.processResponseInterceptors(response);
                
                // Parse response
                return await this.parseResponse(processedResponse);
            } catch (error) {
                throw this.handleError(error);
            }
        }, options.retryOptions);
    }

    /**
     * Parse response based on content type
     * @param {Object} response - Response object
     */
    async parseResponse(response) {
        const contentType = response.headers()['content-type'] || '';
        
        let data;
        if (contentType.includes('application/json')) {
            data = await response.json();
        } else if (contentType.includes('text/')) {
            data = await response.text();
        } else {
            data = await response.body();
        }
        
        return {
            status: response.status(),
            statusText: response.statusText(),
            headers: response.headers(),
            data,
            ok: response.ok()
        };
    }

    /**
     * Handle and transform errors
     * @param {Error} error - Original error
     */
    handleError(error) {
        if (error.response) {
            const status = error.response.status();
            const statusText = error.response.statusText();
            
            switch (status) {
                case 400:
                    return new ValidationError(`Bad Request: ${statusText}`, error.response);
                case 401:
                    return new AuthenticationError(`Unauthorized: ${statusText}`, error.response);
                case 403:
                    return new AuthorizationError(`Forbidden: ${statusText}`, error.response);
                case 404:
                    return new ApiError(`Not Found: ${statusText}`, status, error.response);
                case 429:
                    return new ApiError(`Rate Limited: ${statusText}`, status, error.response);
                case 500:
                case 502:
                case 503:
                case 504:
                    return new ApiError(`Server Error: ${statusText}`, status, error.response);
                default:
                    return new ApiError(`HTTP Error: ${statusText}`, status, error.response);
            }
        }
        
        return error;
    }

    /**
     * GET request
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Request options
     */
    async get(endpoint, options = {}) {
        return this.makeRequest('GET', endpoint, options);
    }

    /**
     * POST request
     * @param {string} endpoint - API endpoint
     * @param {*} data - Request data
     * @param {Object} options - Request options
     */
    async post(endpoint, data, options = {}) {
        return this.makeRequest('POST', endpoint, { ...options, data });
    }

    /**
     * PUT request
     * @param {string} endpoint - API endpoint
     * @param {*} data - Request data
     * @param {Object} options - Request options
     */
    async put(endpoint, data, options = {}) {
        return this.makeRequest('PUT', endpoint, { ...options, data });
    }

    /**
     * PATCH request
     * @param {string} endpoint - API endpoint
     * @param {*} data - Request data
     * @param {Object} options - Request options
     */
    async patch(endpoint, data, options = {}) {
        return this.makeRequest('PATCH', endpoint, { ...options, data });
    }

    /**
     * DELETE request
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Request options
     */
    async delete(endpoint, options = {}) {
        return this.makeRequest('DELETE', endpoint, options);
    }

    /**
     * HEAD request
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Request options
     */
    async head(endpoint, options = {}) {
        return this.makeRequest('HEAD', endpoint, options);
    }

    /**
     * Upload file
     * @param {string} endpoint - API endpoint
     * @param {Object} formData - Form data with file
     * @param {Object} options - Request options
     */
    async uploadFile(endpoint, formData, options = {}) {
        const uploadOptions = {
            ...options,
            headers: {
                ...options.headers
                // Content-Type will be set automatically for multipart/form-data
            },
            data: formData
        };
        
        delete uploadOptions.headers['Content-Type'];
        
        return this.makeRequest('POST', endpoint, uploadOptions);
    }

    /**
     * Download file
     * @param {string} endpoint - API endpoint
     * @param {string} filePath - Path to save file
     * @param {Object} options - Request options
     */
    async downloadFile(endpoint, filePath, options = {}) {
        const response = await this.get(endpoint, {
            ...options,
            responseType: 'stream'
        });
        
        const fs = require('fs');
        const stream = fs.createWriteStream(filePath);
        response.data.pipe(stream);
        
        return new Promise((resolve, reject) => {
            stream.on('finish', () => resolve(filePath));
            stream.on('error', reject);
        });
    }

    /**
     * Batch requests
     * @param {Array} requests - Array of request configurations
     * @param {Object} options - Batch options
     */
    async batch(requests, options = {}) {
        const { concurrency = 5, continueOnError = false } = options;
        const results = [];
        const errors = [];
        
        // Process in chunks
        for (let i = 0; i < requests.length; i += concurrency) {
            const chunk = requests.slice(i, i + concurrency);
            const promises = chunk.map(async (req) => {
                try {
                    const result = await this.makeRequest(
                        req.method || 'GET',
                        req.endpoint,
                        req.options || {}
                    );
                    return { success: true, result, request: req };
                } catch (error) {
                    if (!continueOnError) throw error;
                    errors.push({ error, request: req });
                    return { success: false, error, request: req };
                }
            });
            
            const chunkResults = await Promise.all(promises);
            results.push(...chunkResults);
        }
        
        return { results, errors, totalRequests: requests.length };
    }

    /**
     * Health check
     * @param {string} endpoint - Health check endpoint
     */
    async healthCheck(endpoint = '/health') {
        try {
            const response = await this.get(endpoint, { 
                timeout: 5000,
                retryOptions: { maxAttempts: 1 }
            });
            return { healthy: response.ok, response };
        } catch (error) {
            return { healthy: false, error };
        }
    }
}

module.exports = { EnhancedApiClient };