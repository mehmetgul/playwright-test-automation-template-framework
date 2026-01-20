const { logger } = require('./logger');
const fs = require('fs');
const path = require('path');

/**
 * Network mocking utility for intercepting and mocking HTTP requests
 */
class NetworkMock {
    constructor(page, options = {}) {
        this.page = page;
        this.mocks = new Map();
        this.recordings = [];
        this.options = {
            recordingsDir: options.recordingsDir || 'network-recordings',
            enableLogging: options.enableLogging !== false,
            ...options
        };
    }

    /**
     * Mock a network request
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {Object} response - Mock response
     */
    async mock(urlPattern, response) {
        const mockId = urlPattern.toString();
        this.mocks.set(mockId, { urlPattern, response });
        
        await this.page.route(urlPattern, async (route, request) => {
            if (this.options.enableLogging) {
                logger.info(`Mocking request: ${request.url()}`);
            }
            
            const mockResponse = {
                status: 200,
                contentType: 'application/json',
                headers: {},
                ...response
            };
            
            // Handle dynamic responses
            const body = typeof mockResponse.body === 'function' 
                ? await mockResponse.body(request) 
                : mockResponse.body;
            
            await route.fulfill({
                status: mockResponse.status,
                headers: {
                    'Content-Type': mockResponse.contentType,
                    ...mockResponse.headers
                },
                body: typeof body === 'object' ? JSON.stringify(body) : body
            });
        });
        
        logger.info(`Mocked route: ${mockId}`);
    }

    /**
     * Mock multiple requests at once
     * @param {Array} mocks - Array of mock configurations
     */
    async mockMany(mocks) {
        for (const mock of mocks) {
            await this.mock(mock.url, mock.response);
        }
    }

    /**
     * Remove a mock
     * @param {string|RegExp} urlPattern - URL pattern to unmock
     */
    async unmock(urlPattern) {
        const mockId = urlPattern.toString();
        if (this.mocks.has(mockId)) {
            await this.page.unroute(urlPattern);
            this.mocks.delete(mockId);
            logger.info(`Unmocked route: ${mockId}`);
        }
    }

    /**
     * Clear all mocks
     */
    async clearMocks() {
        for (const [mockId, { urlPattern }] of this.mocks) {
            await this.page.unroute(urlPattern);
        }
        this.mocks.clear();
        logger.info('Cleared all mocks');
    }

    /**
     * Start recording network traffic
     */
    async startRecording() {
        this.recordings = [];
        
        this.page.on('request', request => {
            this.recordings.push({
                timestamp: Date.now(),
                type: 'request',
                url: request.url(),
                method: request.method(),
                headers: request.headers(),
                postData: request.postData()
            });
        });
        
        this.page.on('response', response => {
            this.recordings.push({
                timestamp: Date.now(),
                type: 'response',
                url: response.url(),
                status: response.status(),
                headers: response.headers()
            });
        });
        
        logger.info('Started network recording');
    }

    /**
     * Stop recording and save to file
     * @param {string} fileName - Name of the recording file
     */
    async stopRecording(fileName) {
        const recording = {
            startTime: this.recordings[0]?.timestamp || Date.now(),
            endTime: Date.now(),
            events: this.recordings
        };
        
        const filePath = path.join(this.options.recordingsDir, `${fileName}.json`);
        
        // Ensure directory exists
        if (!fs.existsSync(this.options.recordingsDir)) {
            fs.mkdirSync(this.options.recordingsDir, { recursive: true });
        }
        
        fs.writeFileSync(filePath, JSON.stringify(recording, null, 2));
        logger.info(`Saved network recording to: ${filePath}`);
        
        // Clear event listeners
        this.page.removeAllListeners('request');
        this.page.removeAllListeners('response');
        
        return filePath;
    }

    /**
     * Replay a recorded session
     * @param {string} fileName - Name of the recording file
     */
    async replay(fileName) {
        const filePath = path.join(this.options.recordingsDir, `${fileName}.json`);
        
        if (!fs.existsSync(filePath)) {
            throw new Error(`Recording not found: ${filePath}`);
        }
        
        const recording = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        const requestMap = new Map();
        
        // Build request-response pairs
        recording.events.forEach(event => {
            if (event.type === 'request') {
                requestMap.set(event.url, event);
            } else if (event.type === 'response' && requestMap.has(event.url)) {
                const request = requestMap.get(event.url);
                request.response = event;
            }
        });
        
        // Mock all recorded requests
        for (const [url, data] of requestMap) {
            if (data.response) {
                await this.mock(url, {
                    status: data.response.status,
                    headers: data.response.headers
                });
            }
        }
        
        logger.info(`Replaying network recording: ${fileName}`);
    }

    /**
     * Intercept and modify requests
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {Function} handler - Request handler function
     */
    async intercept(urlPattern, handler) {
        await this.page.route(urlPattern, async (route, request) => {
            const modifiedRequest = await handler(request);
            
            if (modifiedRequest === false) {
                // Abort the request
                await route.abort();
            } else if (modifiedRequest) {
                // Continue with modifications
                await route.continue(modifiedRequest);
            } else {
                // Continue without modifications
                await route.continue();
            }
        });
        
        logger.info(`Intercepting requests: ${urlPattern}`);
    }

    /**
     * Delay network requests
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {number} delay - Delay in milliseconds
     */
    async delay(urlPattern, delay) {
        await this.page.route(urlPattern, async (route) => {
            logger.info(`Delaying request by ${delay}ms: ${route.request().url()}`);
            await new Promise(resolve => setTimeout(resolve, delay));
            await route.continue();
        });
    }

    /**
     * Simulate network failure
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {string} errorCode - Error code (e.g., 'failed', 'timedout', 'accessdenied')
     */
    async simulateFailure(urlPattern, errorCode = 'failed') {
        await this.page.route(urlPattern, async (route) => {
            logger.info(`Simulating ${errorCode} for: ${route.request().url()}`);
            await route.abort(errorCode);
        });
    }

    /**
     * Mock API error responses
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {number} status - HTTP status code
     * @param {Object} error - Error response body
     */
    async mockError(urlPattern, status = 500, error = {}) {
        await this.mock(urlPattern, {
            status,
            body: {
                error: 'Internal Server Error',
                message: 'An error occurred',
                ...error
            }
        });
    }

    /**
     * Wait for specific network request
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {Object} options - Wait options
     */
    async waitForRequest(urlPattern, options = {}) {
        const { timeout = 30000 } = options;
        
        return await this.page.waitForRequest(urlPattern, { timeout });
    }

    /**
     * Wait for specific network response
     * @param {string|RegExp} urlPattern - URL pattern to match
     * @param {Object} options - Wait options
     */
    async waitForResponse(urlPattern, options = {}) {
        const { timeout = 30000, status } = options;
        
        const response = await this.page.waitForResponse(
            response => {
                const matchesUrl = typeof urlPattern === 'string' 
                    ? response.url().includes(urlPattern)
                    : urlPattern.test(response.url());
                
                const matchesStatus = status ? response.status() === status : true;
                
                return matchesUrl && matchesStatus;
            },
            { timeout }
        );
        
        return response;
    }

    /**
     * Get all active mocks
     */
    getActiveMocks() {
        return Array.from(this.mocks.entries()).map(([id, mock]) => ({
            id,
            pattern: mock.urlPattern.toString(),
            response: mock.response
        }));
    }
}

module.exports = { NetworkMock };