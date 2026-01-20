const { test: baseTest } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { UserAPI } = require('../api/UserAPI');

// Import framework utilities
const { 
    loadConfig, 
    logger, 
    testDataFactory,
    featureLoader 
} = require('@your-company/playwright-framework');

const test = baseTest.extend({
    // Navigate to Fixture
    navigateTo: async ({ page }, use) => {
        const navigate = async (path = '') => {
            const config = loadConfig();
            const url = new URL(path, config.baseURL).toString();
            logger.info(`Navigating to: ${url}`);
            await page.goto(url);
        };
        await use(navigate);
    },

    // Environment Config Fixture
    config: async ({}, use) => {
        await use(loadConfig());
    },

    // Data Factory Fixture
    dataFactory: async ({}, use) => {
        await use(testDataFactory);
    },

    // API Abstraction Fixture
    api: async ({ request }, use) => {
        const user = new UserAPI(request);
        await use({ user });
    },

    // Logger Fixture
    logger: async ({}, use) => {
        await use(logger);
    },

    // Enhanced API Fixture
    enhancedApi: async ({ request }, use) => {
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
    },

    // Visual Testing Fixture (conditional)
    visualTesting: async ({ page }, use) => {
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
    }
});

module.exports = {
    test,
    expect: baseTest.expect
};