const { featureLoader, logger } = require('@adp-marketplace/playwright-framework');

/**
 * Performance testing fixtures for monitoring and measuring web performance
 */
const performanceFixtures = {
    // Performance Monitoring Fixture (conditional)
    performance: async ({ page }, use) => {
        if (!featureLoader.isEnabled('performance')) {
            await use(null);
            return;
        }
        
        try {
            const { PerformanceMonitor } = require('@adp-marketplace/playwright-framework');
            const monitor = await PerformanceMonitor.createFixture(page);
            await use(monitor);
        } catch (error) {
            logger.warn('Performance monitoring feature not available:', error.message);
            await use(null);
        }
    }
};

module.exports = { performanceFixtures };