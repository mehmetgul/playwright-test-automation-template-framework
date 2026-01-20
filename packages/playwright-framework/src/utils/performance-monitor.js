const { logger } = require('./logger');
const { templateLoader } = require('./template-loader');
const fs = require('fs');
const path = require('path');

/**
 * Performance monitoring utility for measuring and analyzing web performance
 *  *  The performance monitoring feature serves multiple purposes beyond just being a performance testing tool:
        1. Integrated Performance Testing

        - Not a standalone tool: It's integrated into your functional tests
        - Continuous monitoring: Captures performance metrics while running regular E2E tests
        - Early detection: Catches performance regressions before they reach production

        2. Key Use Cases

        a) Performance Regression Detection
        // Example: Ensure search functionality remains performant
        test('Product search performance', async ({ page, performance }) => {
            await page.goto('/products');
            await page.fill('#search', 'laptop');
            await page.click('#search-button');

            const metrics = await performance.collectMetrics();

            // Fail test if search takes too long
            expect(metrics.webVitals.LCP).toBeLessThan(2500); // 2.5s max
            expect(metrics.webVitals.TBT).toBeLessThan(300);  // 300ms max
        });

        b) Core Web Vitals Monitoring
        - LCP (Largest Contentful Paint): Loading performance
        - FID (First Input Delay): Interactivity
        - CLS (Cumulative Layout Shift): Visual stability
        - FCP (First Contentful Paint): Perceived load speed

        c) Resource Loading Analysis
        - Identifies slow-loading resources
        - Detects oversized assets
        - Monitors third-party script impact

        3. Benefits Over Separate Performance Testing

        1. No separate test suite needed: Performance is validated during functional testing
        2. Real user flow performance: Measures performance during actual user journeys
        3. Automated reporting: HTML reports with visualizations for stakeholders
        4. CI/CD integration: Fail builds when performance thresholds are breached

        4. Practical Examples

        Critical User Journey Monitoring
        test('Checkout flow performance', async ({ page, performance }) => {
            // Add items to cart
            await addItemsToCart(page);

            // Navigate to checkout
            await page.click('#checkout');

            // Collect metrics for checkout page
            const metrics = await performance.collectMetrics();

            // Ensure checkout loads quickly
            expect(metrics.webVitals.FCP).toBeLessThan(1500); // 1.5s

            // Generate report for this critical flow
            await performance.generateReport('checkout-performance');
        });

        Performance Budget Enforcement
        // Set performance budgets in config
        performance: {
            thresholds: {
                largestContentfulPaint: 2500,  // 2.5s
                totalBlockingTime: 300,        // 300ms
                cumulativeLayoutShift: 0.1     // 0.1
            }
        }

        5. When to Use

        ✅ Use it for:
        - Critical user journeys (login, checkout, search)
        - Pages with dynamic content loading
        - After major UI changes
        - Monitoring third-party integrations
        - Validating performance optimizations

        ❌ Don't use it for:
        - Load testing (use dedicated tools like K6, JMeter)
        - Stress testing
        - Backend API performance testing alone
 */
class PerformanceMonitor {
    constructor(page, options = {}) {
        this.page = page;
        this.metrics = [];
        this.resourceTimings = [];
        this.options = {
            outputDir: options.outputDir || 'artifacts/performance',
            captureScreenshots: options.captureScreenshots !== false,
            thresholds: {
                loadTime: 3000,        // 3 seconds
                firstPaint: 1000,      // 1 second
                firstContentfulPaint: 1500, // 1.5 seconds
                largestContentfulPaint: 2500, // 2.5 seconds
                timeToInteractive: 3500,      // 3.5 seconds
                totalBlockingTime: 300,       // 300ms
                cumulativeLayoutShift: 0.1,   // 0.1
                ...options.thresholds
            },
            ...options
        };

        // Ensure output directory exists
        if (!fs.existsSync(this.options.outputDir)) {
            fs.mkdirSync(this.options.outputDir, { recursive: true });
        }
    }

    /**
     * Start performance monitoring
     */
    async startMonitoring() {
        // Enable performance domain
        const client = await this.page.context().newCDPSession(this.page);
        await client.send('Performance.enable');
        
        // Clear existing metrics
        this.metrics = [];
        this.resourceTimings = [];
        
        // Set up performance observers
        await this.setupPerformanceObservers();
        
        logger.info('Performance monitoring started');
    }

    /**
     * Set up performance observers in the browser
     */
    async setupPerformanceObservers() {
        await this.page.addInitScript(() => {
            window.__performanceData = {
                paint: [],
                navigation: [],
                resource: [],
                measure: [],
                mark: [],
                layoutShift: [],
                largestContentfulPaint: [],
                firstInput: []
            };

            // Navigation timing observer
            const navigationObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    window.__performanceData.navigation.push(entry.toJSON());
                }
            });
            navigationObserver.observe({ entryTypes: ['navigation'] });

            // Paint timing observer
            const paintObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    window.__performanceData.paint.push(entry.toJSON());
                }
            });
            paintObserver.observe({ entryTypes: ['paint'] });

            // Resource timing observer
            const resourceObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    window.__performanceData.resource.push(entry.toJSON());
                }
            });
            resourceObserver.observe({ entryTypes: ['resource'] });

            // Layout shift observer
            const layoutShiftObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        window.__performanceData.layoutShift.push(entry.toJSON());
                    }
                }
            });
            layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });

            // Largest contentful paint observer
            const lcpObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    window.__performanceData.largestContentfulPaint.push(entry.toJSON());
                }
            });
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

            // First input delay observer
            const firstInputObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    window.__performanceData.firstInput.push(entry.toJSON());
                }
            });
            firstInputObserver.observe({ entryTypes: ['first-input'] });
        });
    }

    /**
     * Collect performance metrics
     */
    async collectMetrics() {
        // Get Chrome performance metrics
        const client = await this.page.context().newCDPSession(this.page);
        const perfMetrics = await client.send('Performance.getMetrics');
        
        // Get browser performance data
        const performanceData = await this.page.evaluate(() => {
            const data = window.__performanceData || {};
            const navigation = performance.getEntriesByType('navigation')[0] || {};
            
            return {
                ...data,
                navigation: navigation,
                timing: {
                    // Navigation timing
                    navigationStart: navigation.startTime || 0,
                    domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
                    loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
                    
                    // Core Web Vitals
                    firstContentfulPaint: data.paint?.find(p => p.name === 'first-contentful-paint')?.startTime || 0,
                    largestContentfulPaint: data.largestContentfulPaint?.[data.largestContentfulPaint.length - 1]?.startTime || 0,
                    firstInputDelay: data.firstInput?.[0]?.processingStart - data.firstInput?.[0]?.startTime || 0,
                    cumulativeLayoutShift: data.layoutShift?.reduce((sum, shift) => sum + shift.value, 0) || 0,
                    
                    // Additional metrics
                    timeToInteractive: navigation.domInteractive - navigation.fetchStart,
                    totalBlockingTime: 0 // Will be calculated separately
                },
                resources: performance.getEntriesByType('resource').map(r => ({
                    name: r.name,
                    type: r.initiatorType,
                    duration: r.duration,
                    size: r.transferSize || 0,
                    startTime: r.startTime
                }))
            };
        });

        // Calculate Total Blocking Time
        const totalBlockingTime = await this.calculateTotalBlockingTime();
        performanceData.timing.totalBlockingTime = totalBlockingTime;

        // Combine metrics
        const metrics = {
            timestamp: new Date().toISOString(),
            url: this.page.url(),
            chromeMetrics: perfMetrics.metrics,
            webVitals: {
                FCP: performanceData.timing.firstContentfulPaint,
                LCP: performanceData.timing.largestContentfulPaint,
                FID: performanceData.timing.firstInputDelay,
                CLS: performanceData.timing.cumulativeLayoutShift,
                TBT: performanceData.timing.totalBlockingTime,
                TTI: performanceData.timing.timeToInteractive
            },
            navigation: performanceData.navigation,
            resources: performanceData.resources,
            performance: performanceData
        };

        this.metrics.push(metrics);
        logger.info('Performance metrics collected');

        return metrics;
    }

    /**
     * Calculate Total Blocking Time
     */
    async calculateTotalBlockingTime() {
        return await this.page.evaluate(() => {
            return new Promise((resolve) => {
                let totalBlockingTime = 0;
                const observer = new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (entry.duration > 50) {
                            totalBlockingTime += entry.duration - 50;
                        }
                    }
                });
                
                observer.observe({ entryTypes: ['longtask'] });
                
                // Wait for page to stabilize
                setTimeout(() => {
                    observer.disconnect();
                    resolve(totalBlockingTime);
                }, 5000);
            });
        });
    }

    /**
     * Analyze performance against thresholds
     * @param {Object} metrics - Performance metrics
     */
    analyzePerformance(metrics) {
        const analysis = {
            passed: true,
            violations: [],
            warnings: [],
            scores: {}
        };

        const webVitals = metrics.webVitals;
        const thresholds = this.options.thresholds;

        // Check each metric against thresholds
        const checks = [
            { name: 'First Contentful Paint', value: webVitals.FCP, threshold: thresholds.firstContentfulPaint },
            { name: 'Largest Contentful Paint', value: webVitals.LCP, threshold: thresholds.largestContentfulPaint },
            { name: 'Total Blocking Time', value: webVitals.TBT, threshold: thresholds.totalBlockingTime },
            { name: 'Cumulative Layout Shift', value: webVitals.CLS, threshold: thresholds.cumulativeLayoutShift },
            { name: 'Time to Interactive', value: webVitals.TTI, threshold: thresholds.timeToInteractive }
        ];

        checks.forEach(check => {
            const passed = check.value <= check.threshold;
            analysis.scores[check.name] = {
                value: check.value,
                threshold: check.threshold,
                passed
            };

            if (!passed) {
                analysis.passed = false;
                analysis.violations.push(
                    `${check.name}: ${check.value}ms exceeds threshold of ${check.threshold}ms`
                );
            }
        });

        // Resource analysis
        const largeResources = metrics.resources.filter(r => r.size > 500000); // 500KB
        if (largeResources.length > 0) {
            analysis.warnings.push(
                `Found ${largeResources.length} resources larger than 500KB`
            );
        }

        const slowResources = metrics.resources.filter(r => r.duration > 1000); // 1 second
        if (slowResources.length > 0) {
            analysis.warnings.push(
                `Found ${slowResources.length} resources taking more than 1 second to load`
            );
        }

        return analysis;
    }

    /**
     * Generate performance report
     * @param {string} reportName - Report name
     */
    async generateReport(reportName = 'performance-report') {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `${reportName}-${timestamp}.html`;
        const filePath = path.join(this.options.outputDir, fileName);

        const html = this.createHTMLReport();
        fs.writeFileSync(filePath, html);

        logger.info(`Performance report generated: ${filePath}`);
        return filePath;
    }

    /**
     * Create HTML report
     */
    createHTMLReport() {
        const latestMetrics = this.metrics[this.metrics.length - 1];
        const analysis = this.analyzePerformance(latestMetrics);
        
        // Calculate resource types for chart
        const resourceTypes = {};
        latestMetrics.resources.forEach(r => {
            resourceTypes[r.type] = (resourceTypes[r.type] || 0) + 1;
        });
        
        // Prepare template data
        const templateData = {
            url: latestMetrics.url,
            generatedDate: new Date().toLocaleString(),
            metrics: Object.entries(analysis.scores).map(([name, score]) => ({
                name,
                value: typeof score.value === 'number' ? score.value.toFixed(0) : score.value,
                threshold: score.threshold,
                status: score.passed ? 'good' : 'bad'
            })),
            resources: latestMetrics.resources
                .sort((a, b) => b.duration - a.duration)
                .slice(0, 20)
                .map(resource => ({
                    name: resource.name.split('/').pop(),
                    type: resource.type,
                    duration: resource.duration.toFixed(0),
                    size: (resource.size / 1024).toFixed(1)
                })),
            hasViolations: analysis.violations.length > 0,
            violations: analysis.violations,
            hasWarnings: analysis.warnings.length > 0,
            warnings: analysis.warnings,
            passed: analysis.passed,
            resourceTypesJson: JSON.stringify(resourceTypes)
        };
        
        return templateLoader.render('performance-report', templateData);
    }

    /**
     * Run Lighthouse audit
     * @param {Object} options - Lighthouse options
     */
    async runLighthouseAudit(options = {}) {
        try {
            const { lighthouse } = require('playwright-lighthouse');
            
            const results = await lighthouse(this.page, {
                port: 9222,
                output: 'html',
                logLevel: 'info',
                ...options
            });
            
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const reportPath = path.join(this.options.outputDir, `lighthouse-${timestamp}.html`);
            
            fs.writeFileSync(reportPath, results.report);
            logger.info(`Lighthouse report generated: ${reportPath}`);
            
            return {
                scores: {
                    performance: results.lhr.categories.performance.score * 100,
                    accessibility: results.lhr.categories.accessibility.score * 100,
                    bestPractices: results.lhr.categories['best-practices'].score * 100,
                    seo: results.lhr.categories.seo.score * 100,
                    pwa: results.lhr.categories.pwa?.score * 100
                },
                reportPath
            };
        } catch (error) {
            logger.warn('Lighthouse not available:', error.message);
            return null;
        }
    }

    /**
     * Create performance fixture
     */
    static async createFixture(page, options = {}) {
        const monitor = new PerformanceMonitor(page, options);
        await monitor.startMonitoring();
        
        return {
            collectMetrics: () => monitor.collectMetrics(),
            analyzePerformance: (metrics) => monitor.analyzePerformance(metrics || monitor.metrics[monitor.metrics.length - 1]),
            generateReport: (name) => monitor.generateReport(name),
            runLighthouse: (opts) => monitor.runLighthouseAudit(opts)
        };
    }
}

module.exports = {
    PerformanceMonitor
};