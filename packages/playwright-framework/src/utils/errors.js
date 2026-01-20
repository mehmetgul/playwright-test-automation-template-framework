/**
 * Custom error classes for better error handling and debugging
 */

class BaseError extends Error {
    constructor(message, statusCode = null, details = null) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.details = details;
        this.timestamp = new Date().toISOString();
        Error.captureStackTrace(this, this.constructor);
    }

    toJSON() {
        return {
            name: this.name,
            message: this.message,
            statusCode: this.statusCode,
            details: this.details,
            timestamp: this.timestamp,
            stack: this.stack
        };
    }
}

class NetworkError extends BaseError {
    constructor(message, statusCode, details) {
        super(message, statusCode, details);
    }
}

class TimeoutError extends BaseError {
    constructor(message, timeout) {
        super(message);
        this.timeout = timeout;
    }
}

class ValidationError extends BaseError {
    constructor(message, validationErrors) {
        super(message);
        this.validationErrors = validationErrors;
    }
}

class ElementNotFoundError extends BaseError {
    constructor(selector, timeout) {
        super(`Element not found: ${selector}`);
        this.selector = selector;
        this.timeout = timeout;
    }
}

class ApiError extends BaseError {
    constructor(message, statusCode, response) {
        super(message, statusCode);
        this.response = response;
    }
}

class ConfigurationError extends BaseError {
    constructor(message, configKey) {
        super(message);
        this.configKey = configKey;
    }
}

class AuthenticationError extends BaseError {
    constructor(message, details) {
        super(message, 401, details);
    }
}

class AuthorizationError extends BaseError {
    constructor(message, details) {
        super(message, 403, details);
    }
}

class RetryError extends BaseError {
    constructor(message, attempts, lastError) {
        super(message);
        this.attempts = attempts;
        this.lastError = lastError;
    }
}

module.exports = {
    BaseError,
    NetworkError,
    TimeoutError,
    ValidationError,
    ElementNotFoundError,
    ApiError,
    ConfigurationError,
    AuthenticationError,
    AuthorizationError,
    RetryError
};