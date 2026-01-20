const { featureLoader } = require('./src/utils/feature-loader');

// Core exports (always loaded)
const coreExports = {
    // Configuration
    ...require('./src/utils/config-loader'),
    ...require('./src/utils/feature-loader'),
    
    // Core UI Utilities
    ...require('./src/utils/ui-interactions'),
    ...require('./src/utils/navigation-utils'),
    
    // Core Utilities
    ...require('./src/utils/logger'),
    ...require('./src/utils/file-utils'),
    ...require('./src/utils/errors'),
    ...require('./src/utils/retry-handler'),
    ...require('./src/utils/test-data-factory'),
    ...require('./src/utils/test-data-loader'),
    ...require('./src/utils/template-loader'),
    ...require('./src/utils/reporter-utils'),
    ...require('./src/utils/allure-enhanced'),
    ...require('./src/utils/allure-test-utils'),
    ...require('./src/utils/simple-allure'),
    
    // Custom fixtures are application-specific and imported directly by the application
};

// Conditional exports based on features
const conditionalExports = {};

// API Client (choose enhanced or basic)
if (featureLoader.isEnabled('enhancedApi')) {
    conditionalExports.EnhancedApiClient = require('./src/api/EnhancedApiClient').EnhancedApiClient;
    conditionalExports.ApiClient = require('./src/api/EnhancedApiClient').EnhancedApiClient; // Alias
} else {
    conditionalExports.ApiClient = require('./src/api/ApiClient').ApiClient;
}

// Visual Testing
if (featureLoader.isEnabled('visualTesting')) {
    const visualRegression = featureLoader.loadFeature('visualTesting', './src/utils/visual-regression');
    if (visualRegression) {
        Object.assign(conditionalExports, visualRegression);
    }
}

// Accessibility Testing
if (featureLoader.isEnabled('accessibility')) {
    const accessibility = featureLoader.loadFeature('accessibility', './src/utils/accessibility');
    if (accessibility) {
        Object.assign(conditionalExports, accessibility);
    }
}

// Network Mocking
if (featureLoader.isEnabled('networkMocking')) {
    const networkMock = featureLoader.loadFeature('networkMocking', require.resolve('./src/utils/network-mock'));
    if (networkMock) {
        Object.assign(conditionalExports, networkMock);
    }
}

// Performance Monitoring
if (featureLoader.isEnabled('performance')) {
    const performance = featureLoader.loadFeature('performance', require.resolve('./src/utils/performance-monitor'));
    if (performance) {
        Object.assign(conditionalExports, performance);
    }
}

// Shadow DOM Support
if (featureLoader.isEnabled('shadowDom')) {
    const shadowDom = featureLoader.loadFeature('shadowDom', './src/utils/ui-shadow-dom-interactions');
    if (shadowDom) {
        Object.assign(conditionalExports, shadowDom);
    }
}

// Export everything
module.exports = {
    ...coreExports,
    ...conditionalExports
};