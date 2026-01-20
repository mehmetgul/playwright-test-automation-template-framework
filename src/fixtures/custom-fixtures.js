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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.expect = exports.test = void 0;
const test_1 = require("@playwright/test");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const winston_1 = __importDefault(require("winston"));
const UserAPI_1 = require("../api/UserAPI");
const { loadConfig, fileUtils, logger } = require('@your-company/playwright-framework');
exports.test = test_1.test.extend({
    // Navigate to Fixture
    navigateTo: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({ page }, use) {
        const navigate = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (path = '') {
            const { loadConfig, logger } = require('@your-company/playwright-framework');
            const config = loadConfig();
            logger.info(`Config baseURL: ${config.baseURL}`); // Log the baseURL
            logger.info(`Path provided: ${path}`); // Log the provided path
            const url = new URL(path, config.baseURL).toString(); // Combine baseURL and path
            logger.info(`Navigating to: ${url}`); // Log the final URL
            yield page.goto(url);
        });
        yield use(navigate);
    }),
    // Page Fixture
    page: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({ page }, use) {
        yield use(page);
    }), // Add comma here
    // API Request Fixture
    request: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({ playwright }, use) {
        const { loadConfig } = require('@your-company/playwright-framework');
        const config = loadConfig();
        const apiRequestContext = yield playwright.request.newContext({
            baseURL: config.baseURL, // Use your config's baseURL here
            extraHTTPHeaders: {
                'Content-Type': 'application/json', // Set default headers if needed
            },
        });
        yield use(apiRequestContext);
        // Dispose of the context after the test
        yield apiRequestContext.dispose();
    }),
    // Environment Config Fixture
    config: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({}, use) {
        const { loadConfig } = require('@your-company/playwright-framework');
        yield use(loadConfig());
    }), // Add comma here
    // Data Factory Fixture
    dataFactory: async ({}, use) => {
        const { testDataFactory } = require('@your-company/playwright-framework');
        await use(testDataFactory);
    }, // Add comma here
    // API Abstraction Fixture
    api: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({ request }, use) {
        const user = new UserAPI_1.UserAPI(request);
        yield use({ user });
    }), // Add comma here
    // Logger Fixture
    logger: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({}, use) {
        const logsFolder = path_1.default.join(__dirname, '../../artifacts/playwright/logs');
        (0, file_utils_1.ensureFolderExists)(logsFolder);
        const logger = winston_1.default.createLogger({
            level: 'info',
            format: winston_1.default.format.combine(winston_1.default.format.timestamp(), winston_1.default.format.json()),
            transports: [
                new winston_1.default.transports.Console(),
                new winston_1.default.transports.File({ filename: `${logsFolder}/test.log` }),
            ],
        });
        yield use(logger);
    }),
    // Screenshot Utility Fixture
    takeScreenshot: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({ page }, use) {
        const screenshotsFolder = path_1.default.join(__dirname, '../../artifacts/playwright/screenshots');
        const ensureFolderExists = (folderPath) => {
            if (!fs_1.default.existsSync(folderPath)) {
                fs_1.default.mkdirSync(folderPath, { recursive: true });
            }
        };
        ensureFolderExists(screenshotsFolder);
        const screenshot = (name) => __awaiter(void 0, void 0, void 0, function* () {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const screenshotPath = path_1.default.join(screenshotsFolder, `${timestamp}_${name}.png`);
            yield page.screenshot({ path: screenshotPath });
            logger_1.default.info(`Screenshot saved: ${screenshotPath}`);
        });
        yield use(screenshot);
    }),
    // Utility Functions Fixture
    utils: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({ page, takeScreenshot }, use) {
        const waitForResponse = (apiPattern, requestAction) => __awaiter(void 0, void 0, void 0, function* () {
            const [response] = yield Promise.all([
                page.waitForResponse((res) => res.url().match(apiPattern) !== null),
                requestAction(),
            ]);
            const contentType = response.headers()['content-type'];
            if (contentType === null || contentType === void 0 ? void 0 : contentType.includes('application/json')) {
                return yield response.json();
            }
            else {
                logger_1.default.error(`Unexpected response type: ${contentType}`);
                return yield response.text();
            }
        });
        const generateRandomNumber = (min, max) => {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        };
        yield use({ waitForResponse, generateRandomNumber });
    }), // Add comma here
    // File Handler Fixture
    fileHandler: (_a, use_1) => __awaiter(void 0, [_a, use_1], void 0, function* ({}, use) {
        const handler = {
            readFile: (filePath) => {
                const absolutePath = path_1.default.isAbsolute(filePath) ? filePath : path_1.default.join(__dirname, '../../', filePath);
                if (fs_1.default.existsSync(absolutePath)) {
                    return fs_1.default.readFileSync(absolutePath, 'utf8');
                }
                logger_1.default.error(`File not found: ${absolutePath}`);
            },
            writeFile: (filePath, data) => {
                const absolutePath = path_1.default.isAbsolute(filePath) ? filePath : path_1.default.join(__dirname, '../../', filePath);
                fs_1.default.writeFileSync(absolutePath, data, 'utf8');
                logger_1.default.info(`File written: ${absolutePath}`);
            },
            deleteFile: (filePath) => {
                const absolutePath = path_1.default.isAbsolute(filePath) ? filePath : path_1.default.join(__dirname, '../../', filePath);
                if (fs_1.default.existsSync(absolutePath)) {
                    fs_1.default.unlinkSync(absolutePath);
                    logger_1.default.info(`File deleted: ${absolutePath}`);
                }
            },
        };
        yield use(handler);
    }), // Add comma here
    
    // Visual Testing Fixture (conditional)
    visualTesting: async ({ page }, use) => {
        const { featureLoader } = require('@your-company/playwright-framework');
        
        if (!featureLoader.isEnabled('visualTesting')) {
            await use(null);
            return;
        }
        
        try {
            const { VisualRegression, PercyHelper } = require('@your-company/playwright-framework');
            const visualRegression = new VisualRegression();
            const percy = new PercyHelper(page);
            
            await use({
                compareScreenshot: (name, options) => visualRegression.compareScreenshot(page, name, options),
                compareElement: (element, name, options) => visualRegression.compareElement(element, name, options),
                percySnapshot: (name, options) => percy.snapshot(name, options),
                updateBaseline: (name) => visualRegression.updateBaselines([name])
            });
        } catch (error) {
            logger.warn('Visual testing feature not available:', error.message);
            await use(null);
        }
    },
    
    // Accessibility Testing Fixture (conditional)
    accessibility: async ({ page }, use) => {
        const { featureLoader } = require('@your-company/playwright-framework');
        
        if (!featureLoader.isEnabled('accessibility')) {
            await use(null);
            return;
        }
        
        try {
            const { AccessibilityTester } = require('@your-company/playwright-framework');
            const a11y = await AccessibilityTester.createFixture(page);
            await use(a11y);
        } catch (error) {
            logger.warn('Accessibility testing feature not available:', error.message);
            await use(null);
        }
    },
    
    // Network Mocking Fixture (conditional)
    networkMock: async ({ page }, use) => {
        const { featureLoader } = require('@your-company/playwright-framework');
        
        if (!featureLoader.isEnabled('networkMocking')) {
            await use(null);
            return;
        }
        
        try {
            const { NetworkMocker } = require('@your-company/playwright-framework');
            const networkMocker = new NetworkMocker(page);
            
            await use({
                mock: (pattern, response) => networkMocker.mockRoute(pattern, response),
                mockMany: (mocks) => networkMocker.mockRoutes(mocks),
                intercept: (pattern, modifier) => networkMocker.interceptRequest(pattern, modifier),
                record: (name, options) => networkMocker.startRecording(name, options),
                stopRecording: (name) => networkMocker.stopRecording(name),
                replay: (path, options) => networkMocker.replayRecording(path, options),
                block: (types) => networkMocker.blockResources(types),
                simulate: (conditions) => networkMocker.simulateNetworkConditions(conditions),
                clear: () => networkMocker.clearMocks()
            });
            
            // Cleanup
            await networkMocker.clearMocks();
        } catch (error) {
            logger.warn('Network mocking feature not available:', error.message);
            await use(null);
        }
    },
    
    // Performance Monitoring Fixture (conditional)
    performance: async ({ page }, use) => {
        const { featureLoader } = require('@your-company/playwright-framework');
        
        if (!featureLoader.isEnabled('performance')) {
            await use(null);
            return;
        }
        
        try {
            const { PerformanceMonitor } = require('@your-company/playwright-framework');
            const monitor = await PerformanceMonitor.createFixture(page);
            await use(monitor);
        } catch (error) {
            logger.warn('Performance monitoring feature not available:', error.message);
            await use(null);
        }
    },
    
    // Enhanced API Fixture
    enhancedApi: async ({ request }, use) => {
        const { featureLoader } = require('@your-company/playwright-framework');
        
        try {
            if (featureLoader.isEnabled('enhancedApi')) {
                const { EnhancedApiClient } = require('@your-company/playwright-framework');
                const client = new EnhancedApiClient(request);
                await use(client);
            } else {
                const { ApiClient } = require('@your-company/playwright-framework');
                const client = new ApiClient(request);
                await use(client);
            }
        } catch (error) {
            logger.error('API client not available:', error.message);
            await use(null);
        }
    }
});
var test_2 = require("@playwright/test");
Object.defineProperty(exports, "expect", { enumerable: true, get: function () { return test_2.expect; } });
