const { featureLoader, logger } = require('@adp-marketplace/playwright-framework');

/**
 * API testing fixtures for making HTTP requests and testing APIs
 */
const apiFixtures = {
    // Enhanced API Client Fixture
    enhancedApi: async ({ request }, use) => {
        try {
            if (featureLoader.isEnabled('enhancedApi')) {
                const { EnhancedApiClient } = require('@adp-marketplace/playwright-framework');
                const client = new EnhancedApiClient(request);
                await use(client);
            } else {
                const { ApiClient } = require('@adp-marketplace/playwright-framework');
                const client = new ApiClient(request);
                await use(client);
            }
        } catch (error) {
            logger.error('API client not available:', error.message);
            await use(null);
        }
    },

    // Basic API Client Fixture
    api: async ({ request }, use) => {
        try {
            const { ApiClient } = require('@adp-marketplace/playwright-framework');
            const client = new ApiClient(request);
            await use(client);
        } catch (error) {
            logger.error('Basic API client not available:', error.message);
            await use(null);
        }
    }
};

module.exports = { apiFixtures };