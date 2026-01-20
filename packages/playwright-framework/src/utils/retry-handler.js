const { logger } = require('./logger');
const { RetryError, TimeoutError } = require('./errors');

/**
 * Retry handler with exponential backoff
 */
class RetryHandler {
    constructor(options = {}) {
        this.maxAttempts = options.maxAttempts || 3;
        this.initialDelay = options.initialDelay || 1000;
        this.maxDelay = options.maxDelay || 10000;
        this.factor = options.factor || 2;
        this.timeout = options.timeout || 30000;
        this.retryableErrors = options.retryableErrors || [
            'ECONNRESET',
            'ETIMEDOUT',
            'ENOTFOUND',
            'ECONNREFUSED'
        ];
        this.retryableStatusCodes = options.retryableStatusCodes || [
            408, // Request Timeout
            429, // Too Many Requests
            500, // Internal Server Error
            502, // Bad Gateway
            503, // Service Unavailable
            504  // Gateway Timeout
        ];
    }

    /**
     * Execute function with retry logic
     * @param {Function} fn - Function to execute
     * @param {Object} options - Retry options for this execution
     */
    async execute(fn, options = {}) {
        const maxAttempts = options.maxAttempts || this.maxAttempts;
        const timeout = options.timeout || this.timeout;
        let lastError;
        
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                logger.info(`Attempt ${attempt}/${maxAttempts}`);
                
                // Execute with timeout
                const result = await this.executeWithTimeout(fn, timeout);
                
                if (attempt > 1) {
                    logger.info(`Success after ${attempt} attempts`);
                }
                
                return result;
            } catch (error) {
                lastError = error;
                
                if (!this.shouldRetry(error, attempt, maxAttempts)) {
                    throw error;
                }
                
                const delay = this.calculateDelay(attempt);
                logger.warn(`Attempt ${attempt} failed: ${error.message}. Retrying in ${delay}ms...`);
                
                await this.sleep(delay);
            }
        }
        
        throw new RetryError(
            `Failed after ${maxAttempts} attempts`,
            maxAttempts,
            lastError
        );
    }

    /**
     * Execute function with timeout
     * @param {Function} fn - Function to execute
     * @param {number} timeout - Timeout in milliseconds
     */
    async executeWithTimeout(fn, timeout) {
        return new Promise(async (resolve, reject) => {
            let timeoutId;
            
            const timeoutPromise = new Promise((_, timeoutReject) => {
                timeoutId = setTimeout(() => {
                    timeoutReject(new TimeoutError(`Operation timed out after ${timeout}ms`, timeout));
                }, timeout);
            });
            
            try {
                const result = await Promise.race([fn(), timeoutPromise]);
                clearTimeout(timeoutId);
                resolve(result);
            } catch (error) {
                clearTimeout(timeoutId);
                reject(error);
            }
        });
    }

    /**
     * Check if error is retryable
     * @param {Error} error - Error to check
     * @param {number} attempt - Current attempt number
     * @param {number} maxAttempts - Maximum attempts allowed
     */
    shouldRetry(error, attempt, maxAttempts) {
        if (attempt >= maxAttempts) {
            return false;
        }
        
        // Check for timeout errors
        if (error instanceof TimeoutError) {
            return true;
        }
        
        // Check for network errors
        if (error.code && this.retryableErrors.includes(error.code)) {
            return true;
        }
        
        // Check for HTTP status codes
        if (error.statusCode && this.retryableStatusCodes.includes(error.statusCode)) {
            return true;
        }
        
        // Check for specific error messages
        const retryableMessages = [
            'timeout',
            'timed out',
            'network',
            'connection',
            'ECONNRESET'
        ];
        
        const errorMessage = error.message?.toLowerCase() || '';
        return retryableMessages.some(msg => errorMessage.includes(msg));
    }

    /**
     * Calculate delay with exponential backoff
     * @param {number} attempt - Current attempt number
     */
    calculateDelay(attempt) {
        const exponentialDelay = this.initialDelay * Math.pow(this.factor, attempt - 1);
        const jitteredDelay = exponentialDelay * (0.5 + Math.random() * 0.5);
        return Math.min(jitteredDelay, this.maxDelay);
    }

    /**
     * Sleep for specified milliseconds
     * @param {number} ms - Milliseconds to sleep
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Create a retry wrapper for a function
     * @param {Function} fn - Function to wrap
     * @param {Object} options - Retry options
     */
    wrap(fn, options = {}) {
        return async (...args) => {
            return this.execute(() => fn(...args), options);
        };
    }
}

/**
 * Create a default retry handler instance
 */
const defaultRetryHandler = new RetryHandler();

/**
 * Retry decorator for methods
 * @param {Object} options - Retry options
 */
function retry(options = {}) {
    return function(target, propertyKey, descriptor) {
        const originalMethod = descriptor.value;
        const retryHandler = new RetryHandler(options);
        
        descriptor.value = async function(...args) {
            return retryHandler.execute(() => originalMethod.apply(this, args));
        };
        
        return descriptor;
    };
}

module.exports = {
    RetryHandler,
    defaultRetryHandler,
    retry
};