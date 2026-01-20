const { AllureEnhanced } = require('./allure-enhanced');

/**
 * Utility class for standardized Allure test setup and reporting
 * Part of @adp-marketplace/playwright-framework
 * Provides reusable methods to maintain consistency across all tests
 */
class AllureTestUtils {
    /**
     * Configure comprehensive test metadata for Allure reporting
     * @param {Object} allure - Allure instance from test fixture
     * @param {Object} config - Test configuration object
     * @param {string} config.epic - Epic name (e.g., 'API Explorer')
     * @param {string} config.feature - Feature name (e.g., 'Homepage')
     * @param {string} config.story - Story name (e.g., 'Widget Verification')
     * @param {string} config.severity - Test severity: 'blocker', 'critical', 'normal', 'minor', 'trivial'
     * @param {string} config.owner - Test owner name
     * @param {string} config.ownerContact - Test owner contact
     * @param {Array<string>} config.tags - Array of test tags
     * @param {Object} config.links - Links object with issue, tms, documentation properties
     * @param {string} config.description - Test description in markdown format
     * @param {string} config.layer - Test layer: 'unit', 'integration', 'e2e', 'api'
     */
    static setupTestMetadata(allure, config) {
        // Set behavior hierarchy (Epic > Feature > Story)
        AllureEnhanced.addBehavior(
            config.epic || 'API Explorer',
            config.feature || 'Default Feature',
            config.story || 'Default Story'
        );
        
        // Set test metadata
        allure.setSeverity(config.severity || 'normal');
        allure.setOwner(config.owner || 'QA Team', config.ownerContact || 'qa@adp.com');
        
        // Set test layer
        if (config.layer) {
            allure.setLayer(config.layer);
        }
        
        // Add tags (ensure all tags are strings)
        if (config.tags && config.tags.length > 0) {
            const stringTags = config.tags.map(tag => String(tag));
            allure.addTags(...stringTags);
        }
        
        // Add links
        if (config.links) {
            allure.addLinks(config.links);
        }
        
        // Set description with markdown support
        if (config.description) {
            AllureEnhanced.setDescription(config.description);
        }
        
        return allure;
    }

    /**
     * Create an enhanced Allure step with parameters and attachments
     * @param {Object} allure - Allure instance
     * @param {string} stepName - Name of the step
     * @param {Function} stepFunction - Function to execute
     * @param {Object} options - Step options
     * @param {Object} options.parameters - Step parameters to display
     * @param {Buffer} options.screenshot - Screenshot to attach
     * @param {Object} options.data - JSON data to attach
     * @param {string} options.description - Step description
     */
    static async createStep(allure, stepName, stepFunction, options = {}) {
        return await allure.step(stepName, async () => {
            try {
                const result = await stepFunction();
                
                // Attach screenshot if provided
                if (options.screenshot) {
                    allure.attachment(`${stepName} Screenshot`, options.screenshot, 'image/png');
                }
                
                // Attach JSON data if provided
                if (options.data) {
                    allure.attachment(`${stepName} Data`, JSON.stringify(options.data, null, 2), 'application/json');
                }
                
                return result;
            } catch (error) {
                // Attach error details
                allure.attachment('Error Details', JSON.stringify({
                    message: error.message,
                    stack: error.stack,
                    timestamp: new Date().toISOString()
                }, null, 2), 'application/json');
                
                throw error;
            }
        }, {
            parameters: options.parameters || {},
            description: options.description
        });
    }

    /**
     * Setup API testing with enhanced Allure reporting
     * @param {Object} allure - Allure instance
     * @param {Object} api - API client
     * @param {string} method - HTTP method
     * @param {string} url - API endpoint URL
     * @param {Object} requestBody - Request body (optional)
     * @param {Object} expectedResponse - Expected response details
     */
    static async performApiTest(allure, api, method, url, requestBody = null, expectedResponse = {}) {
        return await this.createStep(allure, `API ${method} request to ${url}`, async () => {
            const startTime = Date.now();
            let response;
            
            try {
                // Make API request based on method
                switch (method.toUpperCase()) {
                    case 'GET':
                        response = await api.get(url);
                        break;
                    case 'POST':
                        response = await api.post(url, requestBody);
                        break;
                    case 'PUT':
                        response = await api.put(url, requestBody);
                        break;
                    case 'DELETE':
                        response = await api.delete(url);
                        break;
                    default:
                        throw new Error(`Unsupported HTTP method: ${method}`);
                }
                
                const duration = Date.now() - startTime;
                const responseBody = await response.json().catch(() => null);
                
                // Add API details to Allure report
                allure.addApiDetails(
                    {
                        method: method.toUpperCase(),
                        url,
                        headers: requestBody ? { 'Content-Type': 'application/json' } : {},
                        body: requestBody
                    },
                    {
                        status: response.status,
                        statusText: response.statusText,
                        headers: Object.fromEntries(response.headers.entries()),
                        body: responseBody,
                        duration
                    }
                );
                
                // Validate expected response
                if (expectedResponse.status) {
                    expect(response.status).toBe(expectedResponse.status);
                }
                
                return { response, responseBody, duration };
            } catch (error) {
                const duration = Date.now() - startTime;
                
                // Log failed API request
                allure.addApiDetails(
                    {
                        method: method.toUpperCase(),
                        url,
                        headers: requestBody ? { 'Content-Type': 'application/json' } : {},
                        body: requestBody
                    },
                    {
                        status: 0,
                        statusText: 'Request Failed',
                        headers: {},
                        body: { error: error.message },
                        duration
                    }
                );
                
                throw error;
            }
        }, {
            parameters: {
                method: method.toUpperCase(),
                url,
                hasRequestBody: !!requestBody,
                expectedStatus: expectedResponse.status || 'Any'
            }
        });
    }

    /**
     * Create comparison widget for Allure reports
     * @param {Object} allure - Allure instance
     * @param {string} title - Widget title
     * @param {Array} comparisons - Array of comparison objects with name, expected, actual properties
     */
    static createComparisonWidget(allure, title, comparisons) {
        const rows = comparisons.map(comp => [
            comp.name,
            String(comp.expected),
            String(comp.actual),
            comp.expected === comp.actual ? '✅ Match' : '❌ Mismatch',
            comp.expected === comp.actual ? '0' : String(Math.abs(comp.expected - comp.actual))
        ]);

        allure.addCustomWidget(title, 'table', {
            headers: ['Property', 'Expected', 'Actual', 'Status', 'Difference'],
            rows
        });

        // Attach detailed comparison data
        allure.attachment(`${title} Details`, JSON.stringify(comparisons, null, 2), 'application/json');
    }

    /**
     * Validate page performance and add to Allure report
     * @param {Object} allure - Allure instance
     * @param {Object} performance - Performance fixture
     * @param {Object} thresholds - Performance thresholds
     */
    static async validatePerformance(allure, performance, thresholds = {}) {
        if (!performance) {
            allure.attachment('Performance Note', 'Performance monitoring not enabled for this test', 'text/plain');
            return;
        }

        return await this.createStep(allure, 'Validate page performance', async () => {
            const metrics = await performance.collectMetrics();
            
            // Default thresholds
            const defaultThresholds = {
                LCP: 3000, // Large Contentful Paint
                FCP: 2000, // First Contentful Paint
                CLS: 0.1,  // Cumulative Layout Shift
                TBT: 300   // Total Blocking Time
            };
            
            const finalThresholds = { ...defaultThresholds, ...thresholds };
            
            // Performance assertions
            const results = [];
            
            if (metrics.webVitals.LCP) {
                const passed = metrics.webVitals.LCP < finalThresholds.LCP;
                results.push({
                    metric: 'Large Contentful Paint (LCP)',
                    value: `${metrics.webVitals.LCP}ms`,
                    threshold: `${finalThresholds.LCP}ms`,
                    status: passed ? 'Pass' : 'Fail'
                });
                expect(metrics.webVitals.LCP).toBeLessThan(finalThresholds.LCP);
            }
            
            if (metrics.webVitals.FCP) {
                const passed = metrics.webVitals.FCP < finalThresholds.FCP;
                results.push({
                    metric: 'First Contentful Paint (FCP)',
                    value: `${metrics.webVitals.FCP}ms`,
                    threshold: `${finalThresholds.FCP}ms`,
                    status: passed ? 'Pass' : 'Fail'
                });
                expect(metrics.webVitals.FCP).toBeLessThan(finalThresholds.FCP);
            }
            
            // Create performance widget
            if (results.length > 0) {
                allure.addCustomWidget('Performance Metrics', 'table', {
                    headers: ['Metric', 'Value', 'Threshold', 'Status'],
                    rows: results.map(r => [r.metric, r.value, r.threshold, r.status])
                });
            }
            
            return metrics;
        }, {
            parameters: {
                LCP_threshold: `${finalThresholds.LCP}ms`,
                FCP_threshold: `${finalThresholds.FCP}ms`,
                CLS_threshold: finalThresholds.CLS,
                TBT_threshold: `${finalThresholds.TBT}ms`
            }
        });
    }

    /**
     * Setup navigation step with screenshot
     * @param {Object} allure - Allure instance
     * @param {Object} page - Playwright page
     * @param {Object} basePage - Base page object with navigation utilities
     * @param {string} url - URL to navigate to (optional)
     */
    static async setupNavigation(allure, page, basePage, url = null) {
        return await this.createStep(allure, url ? `Navigate to ${url}` : 'Navigate to homepage', async () => {
            if (url) {
                await basePage.navigation.navigateTo(url);
            } else {
                await basePage.navigation.navigateTo();
            }
            
            // Wait for page to be fully loaded
            await page.waitForLoadState('networkidle');
            
            // Take screenshot for documentation
            const screenshot = await page.screenshot();
            allure.attachment('Page Loaded', screenshot, 'image/png');
            
            // Validate navigation was successful
            const currentUrl = page.url();
            expect(currentUrl).toBeTruthy();
            
            return currentUrl;
        }, {
            parameters: {
                targetUrl: url || 'homepage',
                timestamp: new Date().toISOString()
            }
        });
    }

    /**
     * Handle test failure with comprehensive error reporting
     * @param {Object} allure - Allure instance
     * @param {Object} page - Playwright page
     * @param {Error} error - Error object
     * @param {Object} testInfo - Playwright test info
     */
    static async handleTestFailure(allure, page, error, testInfo) {
        // Take failure screenshot
        const screenshot = await page.screenshot({ fullPage: true });
        allure.attachment('Failure Screenshot', screenshot, 'image/png');
        
        // Capture page HTML
        const html = await page.content();
        allure.attachment('Page HTML at Failure', html, 'text/html');
        
        // Capture console logs
        const logs = await page.evaluate(() => {
            return window.console.history || [];
        }).catch(() => []);
        
        if (logs.length > 0) {
            allure.attachment('Console Logs', JSON.stringify(logs, null, 2), 'application/json');
        }
        
        // Capture network activity
        const networkActivity = page.context().networkActivity || [];
        if (networkActivity.length > 0) {
            allure.attachment('Network Activity', JSON.stringify(networkActivity, null, 2), 'application/json');
        }
        
        // Add error details
        allure.attachment('Error Details', JSON.stringify({
            message: error.message,
            stack: error.stack,
            testTitle: testInfo.title,
            timestamp: new Date().toISOString(),
            url: page.url()
        }, null, 2), 'application/json');
    }

    /**
     * Quick setup for common test scenarios
     * @param {Object} allure - Allure instance
     * @param {string} scenario - Scenario type: 'smoke', 'regression', 'api', 'e2e'
     * @param {Object} config - Additional configuration
     */
    static quickSetup(allure, scenario, config = {}) {
        const scenarios = {
            smoke: {
                epic: 'API Explorer',
                feature: config.feature || 'Core Functionality',
                story: config.story || 'Smoke Test',
                severity: 'critical',
                tags: ['smoke', 'critical'],
                layer: 'e2e'
            },
            regression: {
                epic: 'API Explorer',
                feature: config.feature || 'Regression Suite',
                story: config.story || 'Regression Test',
                severity: 'normal',
                tags: ['regression'],
                layer: 'e2e'
            },
            api: {
                epic: 'API Explorer',
                feature: config.feature || 'API Testing',
                story: config.story || 'API Validation',
                severity: 'normal',
                tags: ['api'],
                layer: 'api'
            },
            e2e: {
                epic: 'API Explorer',
                feature: config.feature || 'End-to-End',
                story: config.story || 'User Journey',
                severity: 'critical',
                tags: ['e2e'],
                layer: 'e2e'
            }
        };

        const scenarioConfig = { ...scenarios[scenario], ...config };
        return this.setupTestMetadata(allure, scenarioConfig);
    }
}

module.exports = { AllureTestUtils };