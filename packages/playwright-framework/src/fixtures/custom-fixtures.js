const { test: base, expect } = require('@playwright/test');
const { configLoader } = require('../utils/config-loader');
const { ApiClient } = require('../api/ApiClient');
const { TestDataFactory } = require('../utils/test-data-factory');
const { logger } = require('../utils/logger');
const { UIInteractions } = require('../utils/ui-interactions');
const { featureLoader } = require('../utils/feature-loader');
const { AllureEnhanced } = require('../utils/allure-enhanced');
const { testDataLoader } = require('../utils/test-data-loader');

// Extend base test with custom fixtures
const test = base.extend({
    // Enhanced test setup with Allure categorization
    allureSetup: [async ({}, use, testInfo) => {
        // Categorize test based on tags and file path
        AllureEnhanced.categorizeTest(testInfo);
        
        // Set test metadata
        const testPath = testInfo.file.replace(process.cwd(), '').replace(/\\/g, '/');
        AllureEnhanced.createSuiteHierarchy(testPath);
        
        // Add environment context
        AllureEnhanced.addEnvironmentContext({
            environment: process.env.ENV || 'dev',
            browser: testInfo.project.name,
            version: testInfo.project.use?.channel || 'stable',
            platform: process.platform
        });
        
        await use();
    }, { auto: true }],
    
    ui: async ({ page }, use) => {
        const ui = new UIInteractions(page);
        await use(ui);
    },
    
    logger: async ({}, use) => {
        await use(logger);
    },
    
    config: async ({}, use) => {
        const config = configLoader.getEnvConfig();
        await use(config);
    },
    
    api: async ({ request }, use) => {
        const config = configLoader.getEnvConfig();
        const apiClient = new ApiClient(request, {
            baseURL: config.apiBaseURL || config.baseURL,
            headers: config.apiHeaders || {}
        });
        
        await use(apiClient);
    },
    
    testData: async ({}, use) => {
        const factory = new TestDataFactory();
        const testData = {
            factory,
            // Static test data loader
            static: testDataLoader,
            // Store generated data for cleanup
            generated: {
                users: [],
                products: [],
                orders: []
            },
            // Helper methods
            getEndpoint: (service, endpoint) => testDataLoader.api.getEndpoint(service, endpoint),
            getPersona: (role) => testDataLoader.users.getPersona(role),
            getConstant: (path) => {
                const parts = path.split('.');
                let value = testDataLoader.common.constants;
                for (const part of parts) {
                    value = value[part];
                    if (!value) return null;
                }
                return value;
            }
        };
        
        await use(testData);
        
        // Cleanup generated test data if needed
        logger.info('Test data fixture cleanup completed');
    },
    
    // Allure enhanced reporting utilities
    allure: async ({}, use) => {
        await use(AllureEnhanced);
    },
    
    // Shadow DOM interactions (if enabled)
    shadowDom: async ({ page }, use) => {
        if (featureLoader.isEnabled('shadowDom')) {
            const ShadowDOMInteractions = featureLoader.loadFeature('shadowDom', '../utils/ui-shadow-dom-interactions')?.ShadowDOMInteractions;
            if (ShadowDOMInteractions) {
                const shadowDom = new ShadowDOMInteractions(page);
                await use(shadowDom);
            } else {
                await use(null);
            }
        } else {
            await use(null);
        }
    },
    
    // Visual testing (if enabled)
    visualTesting: async ({ page }, use) => {
        if (featureLoader.isEnabled('visualTesting')) {
            const VisualRegression = featureLoader.loadFeature('visualTesting', '../utils/visual-regression')?.VisualRegression;
            if (VisualRegression) {
                const visual = new VisualRegression(page, {
                    baselineDir: 'visual-baselines',
                    diffDir: 'visual-diffs',
                    updateBaseline: process.env.UPDATE_BASELINE === 'true'
                });
                await use(visual);
            } else {
                await use(null);
            }
        } else {
            await use(null);
        }
    },
    
    // Performance monitoring (if enabled)
    performance: async ({ page }, use, testInfo) => {
        if (featureLoader.isEnabled('performance')) {
            const PerformanceMonitor = featureLoader.loadFeature('performance', '../utils/performance-monitor')?.PerformanceMonitor;
            if (PerformanceMonitor) {
                const monitor = new PerformanceMonitor(page);
                
                // Start monitoring
                await monitor.startMonitoring();
                
                // Create enhanced performance object with automatic Allure integration
                const enhancedPerformance = {
                    // Original monitor methods
                    ...monitor,
                    
                    // Enhanced collectMetrics that automatically adds to Allure
                    collectMetrics: async () => {
                        const metrics = await monitor.collectMetrics();
                        
                        if (metrics && metrics.webVitals) {
                            // Automatically add to Allure report
                            AllureEnhanced.addPerformanceMetrics(metrics.webVitals);
                            
                            // Analyze performance
                            const analysis = monitor.analyzePerformance(metrics);
                            
                            // Add analysis widget if there are issues
                            if (!analysis.passed) {
                                AllureEnhanced.addCustomWidget('Performance Issues', 'table', {
                                    headers: ['Metric', 'Actual', 'Threshold', 'Status'],
                                    rows: Object.entries(analysis.scores).map(([name, score]) => [
                                        name,
                                        `${score.value}${typeof score.value === 'number' ? 'ms' : ''}`,
                                        `${score.threshold}${typeof score.threshold === 'number' ? 'ms' : ''}`,
                                        score.passed ? '✅' : '❌'
                                    ])
                                });
                            }
                            
                            // Log for debugging
                            logger.info('Performance metrics automatically added to Allure', {
                                FCP: metrics.webVitals.FCP,
                                LCP: metrics.webVitals.LCP,
                                CLS: metrics.webVitals.CLS,
                                TBT: metrics.webVitals.TBT
                            });
                        }
                        
                        return metrics;
                    },
                    
                    // Helper to collect metrics at specific points
                    checkpoint: async (name) => {
                        const metrics = await monitor.collectMetrics();
                        if (metrics) {
                            AllureEnhanced.step(`Performance checkpoint: ${name}`, async () => {
                                AllureEnhanced.addPerformanceMetrics(metrics.webVitals);
                            });
                        }
                        return metrics;
                    }
                };
                
                await use(enhancedPerformance);
                
                // Final collection on test completion (if not already collected)
                if (testInfo.status === 'passed' && monitor.metrics.length === 0) {
                    await enhancedPerformance.collectMetrics();
                }
            } else {
                await use(null);
            }
        } else {
            await use(null);
        }
    },
    
    // Network mocking (if enabled)
    networkMock: async ({ page }, use) => {
        if (featureLoader.isEnabled('networkMocking')) {
            const NetworkMock = featureLoader.loadFeature('networkMocking', '../utils/network-mock')?.NetworkMock;
            if (NetworkMock) {
                const mock = new NetworkMock(page);
                await use(mock);
            } else {
                await use(null);
            }
        } else {
            await use(null);
        }
    }
});

// Re-export everything
exports.test = test;
exports.expect = expect;
exports.AllureEnhanced = AllureEnhanced;
// BasePage export removed - it's application-specific, not part of the framework
