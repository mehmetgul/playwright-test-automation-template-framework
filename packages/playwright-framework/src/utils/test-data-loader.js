const fs = require('fs');
const path = require('path');
const { logger } = require('./logger');

/**
 * Test Data Loader - Centralized access to test data files
 */
class TestDataLoader {
    constructor(options = {}) {
        this.basePath = options.basePath || path.join(process.cwd(), 'test-data');
        this.cache = new Map();
        this.env = process.env.ENV || 'dev';
    }

    /**
     * Load JSON data from file with caching
     * @param {string} filePath - Relative path from test-data directory
     * @returns {Object} Parsed JSON data
     */
    load(filePath) {
        const fullPath = path.join(this.basePath, filePath);
        
        // Check cache first
        if (this.cache.has(fullPath)) {
            return this.cache.get(fullPath);
        }
        
        try {
            const data = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
            this.cache.set(fullPath, data);
            logger.info(`Loaded test data from: ${filePath}`);
            return data;
        } catch (error) {
            logger.error(`Failed to load test data from: ${filePath}`, error);
            throw new Error(`Test data not found: ${filePath}`);
        }
    }

    /**
     * Get API endpoints
     */
    get api() {
        return {
            endpoints: this.load('api/endpoints.json'),
            getEndpoint: (service, endpoint) => {
                const endpoints = this.load('api/endpoints.json');
                return endpoints[service]?.[endpoint] || null;
            }
        };
    }

    /**
     * Get user personas
     */
    get users() {
        return {
            personas: this.load('users/personas.json'),
            getPersona: (role) => {
                const personas = this.load('users/personas.json');
                return personas[role] || null;
            }
        };
    }

    /**
     * Get common constants
     */
    get common() {
        return {
            constants: this.load('common/constants.json'),
            timeouts: this.load('common/constants.json').timeouts,
            validation: this.load('common/constants.json').validation,
            errorCodes: this.load('common/constants.json').errorCodes
        };
    }

    /**
     * Get environment-specific data
     */
    get environment() {
        const envFile = `environments/${this.env}.json`;
        if (this.fileExists(envFile)) {
            return this.load(envFile);
        }
        logger.warn(`Environment file not found: ${envFile}`);
        return {};
    }

    /**
     * Load custom test data file
     * @param {string} filePath - Path relative to test-data directory
     */
    custom(filePath) {
        return this.load(filePath);
    }

    /**
     * Check if file exists
     * @param {string} filePath - Relative path from test-data directory
     */
    fileExists(filePath) {
        const fullPath = path.join(this.basePath, filePath);
        return fs.existsSync(fullPath);
    }

    /**
     * Clear cache
     */
    clearCache() {
        this.cache.clear();
        logger.info('Test data cache cleared');
    }

    /**
     * Get all available test data files
     */
    listFiles() {
        const files = [];
        
        function scanDir(dir, baseDir = '') {
            const items = fs.readdirSync(dir);
            
            items.forEach(item => {
                const fullPath = path.join(dir, item);
                const relativePath = path.join(baseDir, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    scanDir(fullPath, relativePath);
                } else if (item.endsWith('.json')) {
                    files.push(relativePath.replace(/\\/g, '/'));
                }
            });
        }
        
        if (fs.existsSync(this.basePath)) {
            scanDir(this.basePath);
        }
        
        return files;
    }
}

// Singleton instance
let instance = null;

/**
 * Get or create TestDataLoader instance
 */
function getTestDataLoader(options) {
    if (!instance) {
        instance = new TestDataLoader(options);
    }
    return instance;
}

module.exports = {
    TestDataLoader,
    testDataLoader: getTestDataLoader()
};