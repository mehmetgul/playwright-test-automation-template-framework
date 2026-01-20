const { featureLoader, logger } = require('@adp-marketplace/playwright-framework');

/**
 * Network mocking fixtures for intercepting and mocking HTTP requests
 */
const networkFixtures = {
    // Network Mocking Fixture (conditional)
    networkMock: async ({ page }, use) => {
        if (!featureLoader.isEnabled('networkMocking')) {
            await use(null);
            return;
        }
        
        try {
            const { NetworkMocker } = require('@adp-marketplace/playwright-framework');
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
    }
};

module.exports = { networkFixtures };