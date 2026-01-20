/**
 * Framework feature configuration
 * Enable or disable optional features based on your project needs
 */
module.exports = {
    features: {
        // Visual regression testing with screenshot comparison
        visualTesting: false,
        
        // Accessibility testing with axe-core
        accessibility: false,
        
        // Performance monitoring and Core Web Vitals
        performance: false,
        
        // Network request mocking and recording
        networkMocking: true,
        
        // Shadow DOM interaction support
        shadowDom: false,
        
        // Use enhanced API client (if false, uses basic client)
        enhancedApi: true
    },
    
    // Feature-specific configurations
    visualTesting: {
        threshold: 0.1,
        updateBaseline: false,
        outputDir: 'visual-regression'
    },
    
    accessibility: {
        runOnly: ['wcag2a', 'wcag2aa'],
        outputDir: 'artifacts/accessibility'
    },
    
    performance: {
        outputDir: 'artifacts/performance',
        thresholds: {
            firstContentfulPaint: 1500,
            largestContentfulPaint: 2500,
            totalBlockingTime: 300,
            cumulativeLayoutShift: 0.1
        }
    },
    
    networkMocking: {
        recordingsDir: 'network-recordings',
        enableLogging: true
    }
};