const path = require('path');
const fs = require('fs');
const { logger } = require('./logger');

/**
 * Feature loader for conditional loading of framework features
 */
class FeatureLoader {
    constructor() {
        this.config = this.loadFeatureConfig();
        this.loadedFeatures = new Map();
    }

    /**
     * Load feature configuration
     */
    loadFeatureConfig() {
        // Check for user config first
        const userConfigPath = path.join(process.cwd(), 'playwright-features.config.js');
        if (fs.existsSync(userConfigPath)) {
            logger.debug('Loading user feature configuration');
            return require(userConfigPath);
        }
        
        // Fall back to default config
        return require('../config/features.config');
    }

    /**
     * Check if a feature is enabled
     * @param {string} featureName - Name of the feature
     */
    isEnabled(featureName) {
        return this.config.features[featureName] === true;
    }

    /**
     * Get feature configuration
     * @param {string} featureName - Name of the feature
     */
    getConfig(featureName) {
        return this.config[featureName] || {};
    }

    /**
     * Load a feature module if enabled
     * @param {string} featureName - Name of the feature
     * @param {string} modulePath - Path to the module
     */
    loadFeature(featureName, modulePath) {
        if (!this.isEnabled(featureName)) {
            logger.debug(`Feature ${featureName} is disabled`);
            return null;
        }

        if (this.loadedFeatures.has(featureName)) {
            return this.loadedFeatures.get(featureName);
        }

        try {
            const feature = require(modulePath);
            this.loadedFeatures.set(featureName, feature);
            logger.debug(`Loaded feature: ${featureName}`);
            return feature;
        } catch (error) {
            logger.error(`Failed to load feature ${featureName}: ${error.message}`);
            return null;
        }
    }

    /**
     * Create a feature-aware fixture
     * @param {string} featureName - Name of the feature
     * @param {Function} fixtureFactory - Factory function to create the fixture
     */
    createFixture(featureName, fixtureFactory) {
        return async ({ page }, use) => {
            if (!this.isEnabled(featureName)) {
                logger.debug(`Feature ${featureName} is disabled, using no-op fixture`);
                await use(null);
                return;
            }

            const fixture = await fixtureFactory({ page }, this.getConfig(featureName));
            await use(fixture);
        };
    }

    /**
     * Get enabled features list
     */
    getEnabledFeatures() {
        return Object.entries(this.config.features)
            .filter(([_, enabled]) => enabled)
            .map(([name]) => name);
    }

    /**
     * Log feature status
     */
    logFeatureStatus() {
        logger.info('Framework Features Status:');
        Object.entries(this.config.features).forEach(([feature, enabled]) => {
            logger.info(`  ${feature}: ${enabled ? 'ENABLED' : 'DISABLED'}`);
        });
    }
}

// Singleton instance
const featureLoader = new FeatureLoader();

module.exports = {
    FeatureLoader,
    featureLoader
};