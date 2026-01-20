const { test, expect, AllureEnhanced } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

test.describe('Performance Testing with Real Metrics', () => {
    test('@performance Collect real performance metrics', async ({ page, allure, performance }) => {
        // Set test metadata
        allure.setSeverity('normal');
        allure.addBehavior('Performance', 'Core Web Vitals', 'Homepage performance');
        allure.setOwner('Performance Team', 'perf@company.com');
        
        // Navigate to the page
        await allure.step('Navigate to homepage', async () => {
            await page.goto('/');
            // Wait for page to be fully loaded
            await page.waitForLoadState('networkidle');
        });
        
        // Collect REAL performance metrics automatically
        if (performance) {
            await allure.step('Collect performance metrics', async () => {
                // This collects actual metrics from the browser
                const metrics = await performance.collectMetrics();
                
                // Add the REAL metrics to Allure report
                allure.addPerformanceMetrics({
                    FCP: metrics.webVitals.FCP,    // First Contentful Paint (real)
                    LCP: metrics.webVitals.LCP,    // Largest Contentful Paint (real)
                    CLS: metrics.webVitals.CLS,    // Cumulative Layout Shift (real)
                    TBT: metrics.webVitals.TBT,    // Total Blocking Time (real)
                    TTI: metrics.webVitals.TTI,    // Time to Interactive (real)
                    FID: metrics.webVitals.FID     // First Input Delay (real)
                });
                
                // Analyze performance against thresholds
                const analysis = await performance.analyzePerformance(metrics);
                
                // Add analysis results as custom widget
                allure.addCustomWidget('Performance Analysis', 'table', {
                    headers: ['Metric', 'Actual', 'Threshold', 'Status'],
                    rows: Object.entries(analysis.scores).map(([name, score]) => [
                        name,
                        `${score.value}ms`,
                        `${score.threshold}ms`,
                        score.passed ? '✅ Pass' : '❌ Fail'
                    ])
                });
                
                // Add violations if any
                if (analysis.violations.length > 0) {
                    allure.attachment('Performance Violations', 
                        analysis.violations.join('\n'), 
                        'text/plain'
                    );
                }
                
                // Add resource loading details
                const slowResources = metrics.resources
                    .filter(r => r.duration > 500)
                    .sort((a, b) => b.duration - a.duration)
                    .slice(0, 10);
                
                if (slowResources.length > 0) {
                    allure.addCustomWidget('Slowest Resources', 'table', {
                        headers: ['Resource', 'Type', 'Duration', 'Size'],
                        rows: slowResources.map(r => [
                            r.name.split('/').pop(),
                            r.type,
                            `${r.duration.toFixed(0)}ms`,
                            `${(r.size / 1024).toFixed(1)}KB`
                        ])
                    });
                }
                
                // Assert performance thresholds
                expect(metrics.webVitals.LCP).toBeLessThan(2500); // Good LCP
                expect(metrics.webVitals.FCP).toBeLessThan(1800); // Good FCP
                expect(metrics.webVitals.CLS).toBeLessThan(0.1);  // Good CLS
                expect(metrics.webVitals.TBT).toBeLessThan(300);  // Good TBT
            });
            
            // Generate performance report
            await allure.step('Generate performance report', async () => {
                const reportPath = await performance.generateReport('homepage-performance');
                allure.attachment('Performance Report Path', reportPath, 'text/plain');
            });
        } else {
            // Performance monitoring is disabled
            console.log('Performance monitoring is disabled. Enable it in playwright-features.config.js');
        }
    });

    test('@performance Monitor user interaction performance', async ({ page, allure, performance }) => {
        allure.addBehavior('Performance', 'User Interactions', 'Search performance');
        
        await page.goto('/');
        
        if (performance) {
            // Collect initial metrics
            const initialMetrics = await performance.collectMetrics();
            
            // Perform user interaction
            await allure.step('Perform search interaction', async () => {
                const interactionStart = Date.now();
                
                await page.fill('#search', 'test query');
                await page.click('#search-button');
                await page.waitForSelector('.search-results');
                
                const interactionDuration = Date.now() - interactionStart;
                
                // Collect metrics after interaction
                const afterMetrics = await performance.collectMetrics();
                
                // Calculate interaction-specific metrics
                const interactionMetrics = {
                    searchDuration: interactionDuration,
                    layoutShiftDuringSearch: afterMetrics.webVitals.CLS - initialMetrics.webVitals.CLS,
                    additionalBlockingTime: afterMetrics.webVitals.TBT - initialMetrics.webVitals.TBT
                };
                
                // Add interaction metrics to Allure
                allure.addCustomWidget('Search Interaction Performance', 'metric', {
                    searchDuration: `${interactionDuration}ms`,
                    layoutShift: interactionMetrics.layoutShiftDuringSearch.toFixed(3),
                    blockingTime: `${interactionMetrics.additionalBlockingTime}ms`
                });
                
                // Add the actual Core Web Vitals
                allure.addPerformanceMetrics(afterMetrics.webVitals);
            });
        }
    });

    test('@performance @lighthouse Full Lighthouse audit', async ({ page, allure, performance }) => {
        allure.addBehavior('Performance', 'Lighthouse', 'Full audit');
        allure.setSeverity('critical');
        
        await page.goto('/');
        
        if (performance && process.env.RUN_LIGHTHOUSE === 'true') {
            await allure.step('Run Lighthouse audit', async () => {
                const lighthouseResults = await performance.runLighthouse({
                    categories: ['performance', 'accessibility', 'best-practices', 'seo']
                });
                
                if (lighthouseResults) {
                    // Add Lighthouse scores to Allure
                    allure.addCustomWidget('Lighthouse Scores', 'table', {
                        headers: ['Category', 'Score', 'Grade'],
                        rows: Object.entries(lighthouseResults.scores).map(([category, score]) => [
                            category,
                            `${score}/100`,
                            score >= 90 ? '🟢 Good' : score >= 50 ? '🟡 Needs Improvement' : '🔴 Poor'
                        ])
                    });
                    
                    // Add report path
                    allure.attachment('Lighthouse Report', lighthouseResults.reportPath, 'text/plain');
                    
                    // Assert minimum scores
                    expect(lighthouseResults.scores.performance).toBeGreaterThan(75);
                    expect(lighthouseResults.scores.accessibility).toBeGreaterThan(90);
                }
            });
        }
    });
});

// Helper test showing how to track specific performance markers
test('Track custom performance markers', async ({ page, allure }) => {
    await page.goto('/');
    
    // Inject custom performance marks
    await page.evaluate(() => {
        // Mark when critical content is loaded
        performance.mark('critical-content-start');
        
        // Simulate some work
        setTimeout(() => {
            performance.mark('critical-content-end');
            performance.measure('critical-content-load', 'critical-content-start', 'critical-content-end');
        }, 100);
    });
    
    // Wait and collect custom metrics
    await page.waitForTimeout(200);
    
    const customMetrics = await page.evaluate(() => {
        const measures = performance.getEntriesByType('measure');
        const marks = performance.getEntriesByType('mark');
        
        return {
            measures: measures.map(m => ({ name: m.name, duration: m.duration })),
            marks: marks.map(m => ({ name: m.name, startTime: m.startTime })),
            // Get real navigation timing
            navigationTiming: {
                domContentLoaded: performance.timing.domContentLoadedEventEnd - performance.timing.navigationStart,
                loadComplete: performance.timing.loadEventEnd - performance.timing.navigationStart
            }
        };
    });
    
    // Add custom metrics to Allure
    allure.addCustomWidget('Custom Performance Markers', 'table', {
        headers: ['Metric', 'Value'],
        rows: [
            ['DOM Content Loaded', `${customMetrics.navigationTiming.domContentLoaded}ms`],
            ['Page Load Complete', `${customMetrics.navigationTiming.loadComplete}ms`],
            ...customMetrics.measures.map(m => [m.name, `${m.duration.toFixed(2)}ms`])
        ]
    });
});