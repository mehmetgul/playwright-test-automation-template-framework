const { featureLoader, logger } = require('@adp-marketplace/playwright-framework');

/**
 * Accessibility testing fixtures for WCAG compliance testing
 */
const accessibilityFixtures = {
    // Accessibility Testing Fixture (conditional)
    accessibility: async ({ page }, use) => {
        if (!featureLoader.isEnabled('accessibility')) {
            await use(null);
            return;
        }
        
        try {
            const { AccessibilityTester } = require('@adp-marketplace/playwright-framework');
            const a11y = await AccessibilityTester.createFixture(page);
            await use(a11y);
        } catch (error) {
            logger.warn('Accessibility testing feature not available:', error.message);
            await use(null);
        }
    }
};

module.exports = { accessibilityFixtures };