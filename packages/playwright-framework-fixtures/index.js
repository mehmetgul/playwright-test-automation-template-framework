const { test: baseTest, expect } = require('@playwright/test');

// Import all fixture modules
const { coreFixtures } = require('./src/core-fixtures');
const { apiFixtures } = require('./src/api-fixtures');
const { visualFixtures } = require('./src/visual-fixtures');
const { accessibilityFixtures } = require('./src/accessibility-fixtures');
const { networkFixtures } = require('./src/network-fixtures');
const { performanceFixtures } = require('./src/performance-fixtures');

/**
 * Framework Test with all reusable fixtures
 * This provides a base test that includes all framework-level functionality
 * Applications can extend this test to add their own application-specific fixtures
 */
const frameworkTest = baseTest.extend({
    // Core framework fixtures
    ...coreFixtures,
    
    // API testing fixtures
    ...apiFixtures,
    
    // Visual testing fixtures
    ...visualFixtures,
    
    // Accessibility testing fixtures
    ...accessibilityFixtures,
    
    // Network mocking fixtures
    ...networkFixtures,
    
    // Performance monitoring fixtures
    ...performanceFixtures
});

// Export individual fixture sets for custom composition
module.exports = {
    // Main exports
    test: frameworkTest,
    expect,
    
    // Individual fixture sets for custom composition
    coreFixtures,
    apiFixtures,
    visualFixtures,
    accessibilityFixtures,
    networkFixtures,
    performanceFixtures,
    
    // Re-export base test for applications that want full control
    baseTest
};