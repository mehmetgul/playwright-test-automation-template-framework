const { featureLoader, logger } = require('@adp-marketplace/playwright-framework');

/**
 * Visual testing fixtures for screenshot comparison and visual regression testing
 */
const visualFixtures = {
    // Visual Testing Fixture (conditional)
    visualTesting: async ({ page }, use) => {
        if (!featureLoader.isEnabled('visualTesting')) {
            await use(null);
            return;
        }
        
        try {
            const { VisualRegression, PercyHelper } = require('@adp-marketplace/playwright-framework');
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
    }
};

module.exports = { visualFixtures };