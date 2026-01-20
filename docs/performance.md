# 📈 Performance Testing Guide

> Comprehensive guide to monitoring Core Web Vitals and performance metrics with built-in tools

## Overview

The framework includes advanced performance monitoring capabilities that integrate seamlessly with your functional tests. Monitor Core Web Vitals, track resource loading, and generate detailed performance reports without separate tooling.

## Table of Contents

- [Quick Start](#quick-start)
- [Core Web Vitals](#core-web-vitals)
- [Performance Monitoring](#performance-monitoring)
- [Report Generation](#report-generation)
- [Lighthouse Integration](#lighthouse-integration)
- [Performance Budgets](#performance-budgets)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## Quick Start

### Enable Performance Monitoring

1. **Enable the feature** in `playwright-features.config.js`:
```javascript
module.exports = {
    features: {
        performance: true
    }
};
```

2. **Use in tests**:
```javascript
test('Performance test', async ({ page, performance }) => {
    if (performance) {
        // Navigate to page
        await page.goto('https://example.com');
        
        // Collect metrics
        const metrics = await performance.collectMetrics();
        
        // Assert on performance
        expect(metrics.webVitals.LCP).toBeLessThan(2500);
        expect(metrics.webVitals.FCP).toBeLessThan(1800);
        
        // Generate report
        await performance.generateReport('homepage-performance');
    }
});
```

## Core Web Vitals

The framework automatically monitors all Core Web Vitals metrics:

### Largest Contentful Paint (LCP)
Measures loading performance. Good LCP scores are 2.5 seconds or faster.

```javascript
const metrics = await performance.collectMetrics();
console.log('LCP:', metrics.webVitals.LCP + 'ms');

// Assert on LCP
expect(metrics.webVitals.LCP).toBeLessThan(2500);
```

### First Input Delay (FID)
Measures interactivity. Good FID scores are 100 milliseconds or faster.

```javascript
// FID requires user interaction
await page.click('#interactive-element');
const metrics = await performance.collectMetrics();
console.log('FID:', metrics.webVitals.FID + 'ms');

expect(metrics.webVitals.FID).toBeLessThan(100);
```

### Cumulative Layout Shift (CLS)
Measures visual stability. Good CLS scores are 0.1 or less.

```javascript
const metrics = await performance.collectMetrics();
console.log('CLS:', metrics.webVitals.CLS);

expect(metrics.webVitals.CLS).toBeLessThan(0.1);
```

### First Contentful Paint (FCP)
Measures when first content appears. Good FCP scores are 1.8 seconds or faster.

```javascript
const metrics = await performance.collectMetrics();
console.log('FCP:', metrics.webVitals.FCP + 'ms');

expect(metrics.webVitals.FCP).toBeLessThan(1800);
```

### Total Blocking Time (TBT)
Measures main thread blocking. Good TBT scores are 200 milliseconds or less.

```javascript
const metrics = await performance.collectMetrics();
console.log('TBT:', metrics.webVitals.TBT + 'ms');

expect(metrics.webVitals.TBT).toBeLessThan(200);
```

## Performance Monitoring

### Basic Usage

```javascript
test('Basic performance monitoring', async ({ page, performance }) => {
    if (performance) {
        // Performance monitoring starts automatically when fixture is created
        
        await page.goto('/dashboard');
        
        // Collect metrics after page interactions
        const metrics = await performance.collectMetrics();
        
        console.log('Performance metrics:', {
            LCP: metrics.webVitals.LCP,
            FCP: metrics.webVitals.FCP,
            CLS: metrics.webVitals.CLS,
            TBT: metrics.webVitals.TBT
        });
    }
});
```

### Advanced Monitoring

```javascript
test('Advanced performance monitoring', async ({ page, performance, allure }) => {
    if (performance) {
        await allure.step('Load homepage', async () => {
            await page.goto('/');
            
            // Collect initial metrics
            const initialMetrics = await performance.collectMetrics();
            allure.parameter('Initial LCP', `${initialMetrics.webVitals.LCP}ms`);
        });
        
        await allure.step('Navigate to product page', async () => {
            await page.click('a[href="/products/1"]');
            await page.waitForLoadState('networkidle');
            
            // Collect navigation metrics
            const navMetrics = await performance.collectMetrics();
            allure.parameter('Navigation LCP', `${navMetrics.webVitals.LCP}ms`);
        });
        
        await allure.step('Perform user interactions', async () => {
            // Trigger user interactions for FID measurement
            await page.click('#add-to-cart');
            await page.click('#quantity-selector');
            
            // Collect interaction metrics
            const interactionMetrics = await performance.collectMetrics();
            allure.parameter('FID after interactions', `${interactionMetrics.webVitals.FID}ms`);
        });
        
        // Final analysis
        const finalMetrics = await performance.collectMetrics();
        const analysis = await performance.analyzePerformance(finalMetrics);
        
        // Generate comprehensive report
        await performance.generateReport('product-page-journey');
        
        // Add performance widget to Allure
        allure.addCustomWidget('Core Web Vitals', 'chart', {
            type: 'bar',
            data: {
                labels: ['LCP', 'FCP', 'FID', 'CLS', 'TBT'],
                values: [
                    finalMetrics.webVitals.LCP,
                    finalMetrics.webVitals.FCP,
                    finalMetrics.webVitals.FID,
                    finalMetrics.webVitals.CLS * 1000, // Scale for visibility
                    finalMetrics.webVitals.TBT
                ]
            }
        });
        
        // Assert on performance budget
        expect(analysis.passed, 'Performance budget exceeded').toBe(true);
    }
});
```

### Resource Monitoring

```javascript
test('Resource performance analysis', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/resource-heavy-page');
        
        const metrics = await performance.collectMetrics();
        
        // Analyze resource loading
        const largeResources = metrics.resources.filter(r => r.size > 500000); // 500KB+
        const slowResources = metrics.resources.filter(r => r.duration > 2000); // 2s+
        
        console.log('Large resources:', largeResources.length);
        console.log('Slow resources:', slowResources.length);
        
        // Assert on resource efficiency
        expect(largeResources.length, 'Too many large resources').toBeLessThan(5);
        expect(slowResources.length, 'Too many slow resources').toBeLessThan(3);
        
        // Log top slowest resources
        const slowest = metrics.resources
            .sort((a, b) => b.duration - a.duration)
            .slice(0, 5);
            
        console.log('Slowest resources:', slowest.map(r => ({
            name: r.name.split('/').pop(),
            duration: r.duration,
            size: r.size
        })));
    }
});
```

## Report Generation

### HTML Performance Reports

The framework generates comprehensive HTML reports with visualizations:

```javascript
test('Generate performance report', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/checkout');
        
        // Perform checkout flow
        await page.fill('#email', 'test@example.com');
        await page.fill('#card-number', '4111111111111111');
        await page.click('#complete-order');
        await page.waitForSelector('.order-confirmation');
        
        // Generate detailed report
        const reportPath = await performance.generateReport('checkout-flow');
        console.log('Performance report generated:', reportPath);
        
        // The report includes:
        // - Core Web Vitals metrics
        // - Resource breakdown chart
        // - Timeline visualization
        // - Performance recommendations
        // - Pass/fail indicators
    }
});
```

### Custom Report Data

```javascript
test('Custom performance analysis', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/dashboard');
        
        const metrics = await performance.collectMetrics();
        const analysis = await performance.analyzePerformance(metrics);
        
        // Custom analysis
        const customReport = {
            url: page.url(),
            timestamp: new Date().toISOString(),
            webVitals: metrics.webVitals,
            resourceCount: metrics.resources.length,
            totalResourceSize: metrics.resources.reduce((sum, r) => sum + r.size, 0),
            analysis: {
                passed: analysis.passed,
                violations: analysis.violations,
                warnings: analysis.warnings,
                score: calculatePerformanceScore(metrics)
            }
        };
        
        // Save custom report
        const fs = require('fs');
        fs.writeFileSync(
            `./artifacts/performance/custom-${Date.now()}.json`,
            JSON.stringify(customReport, null, 2)
        );
        
        console.log('Custom performance analysis:', customReport.analysis);
    }
});

function calculatePerformanceScore(metrics) {
    // Custom scoring logic
    let score = 100;
    
    if (metrics.webVitals.LCP > 2500) score -= 20;
    if (metrics.webVitals.FCP > 1800) score -= 15;
    if (metrics.webVitals.CLS > 0.1) score -= 25;
    if (metrics.webVitals.TBT > 200) score -= 20;
    if (metrics.webVitals.FID > 100) score -= 20;
    
    return Math.max(0, score);
}
```

## Lighthouse Integration

### Running Lighthouse Audits

```javascript
test('Lighthouse performance audit', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/');
        
        // Run Lighthouse audit
        const lighthouse = await performance.runLighthouse({
            categories: ['performance', 'accessibility', 'best-practices', 'seo'],
            output: 'html',
            onlyCategories: ['performance'],
            throttling: {
                rttMs: 40,
                throughputKbps: 10240,
                cpuSlowdownMultiplier: 1
            }
        });
        
        if (lighthouse) {
            console.log('Lighthouse scores:', lighthouse.scores);
            console.log('Report saved to:', lighthouse.reportPath);
            
            // Assert on Lighthouse performance score
            expect(lighthouse.scores.performance).toBeGreaterThan(80);
        }
    }
});
```

### Lighthouse + Custom Metrics

```javascript
test('Combined performance analysis', async ({ page, performance, allure }) => {
    if (performance) {
        await page.goto('/product/123');
        
        // Collect custom metrics
        const customMetrics = await performance.collectMetrics();
        
        // Run Lighthouse
        const lighthouse = await performance.runLighthouse();
        
        if (lighthouse) {
            // Compare metrics
            const comparison = {
                'Custom LCP': customMetrics.webVitals.LCP,
                'Lighthouse LCP': lighthouse.audits?.['largest-contentful-paint']?.numericValue,
                'Custom FCP': customMetrics.webVitals.FCP,
                'Lighthouse FCP': lighthouse.audits?.['first-contentful-paint']?.numericValue
            };
            
            allure.addCustomWidget('Metrics Comparison', 'table', {
                headers: ['Metric', 'Custom', 'Lighthouse', 'Diff'],
                rows: Object.entries(comparison).map(([metric, value]) => {
                    const custom = metric.includes('Custom') ? value : comparison[metric.replace('Lighthouse', 'Custom')];
                    const lh = metric.includes('Lighthouse') ? value : comparison[metric.replace('Custom', 'Lighthouse')];
                    const diff = Math.abs(custom - lh);
                    return [metric, `${custom}ms`, `${lh}ms`, `${diff}ms`];
                })
            });
            
            console.log('Performance comparison:', comparison);
        }
    }
});
```

## Performance Budgets

### Setting Performance Budgets

```javascript
// Configure in test or global setup
const performanceBudgets = {
    thresholds: {
        firstContentfulPaint: 1500,        // 1.5s
        largestContentfulPaint: 2500,      // 2.5s
        totalBlockingTime: 300,            // 300ms
        cumulativeLayoutShift: 0.1,        // 0.1
        timeToInteractive: 3500,           // 3.5s
        resourceCount: 50,                 // Max 50 resources
        totalResourceSize: 2048000         // 2MB total
    }
};

test('Performance budget enforcement', async ({ page, performance }) => {
    if (performance) {
        // Override default thresholds
        performance.setThresholds(performanceBudgets.thresholds);
        
        await page.goto('/heavy-page');
        
        const metrics = await performance.collectMetrics();
        const analysis = await performance.analyzePerformance(metrics);
        
        // Check budget violations
        if (!analysis.passed) {
            console.error('Performance budget violations:');
            analysis.violations.forEach(violation => {
                console.error(`- ${violation}`);
            });
            
            // Optionally fail the test
            expect(analysis.passed, 'Performance budget exceeded').toBe(true);
        }
        
        // Log warnings
        if (analysis.warnings.length > 0) {
            console.warn('Performance warnings:');
            analysis.warnings.forEach(warning => {
                console.warn(`- ${warning}`);
            });
        }
    }
});
```

### Dynamic Budget Adjustments

```javascript
test('Adaptive performance budgets', async ({ page, performance }) => {
    if (performance) {
        // Different budgets for different page types
        const pageType = await detectPageType(page);
        
        const budgets = {
            homepage: {
                largestContentfulPaint: 2000,
                firstContentfulPaint: 1200
            },
            productPage: {
                largestContentfulPaint: 3000,
                firstContentfulPaint: 1500
            },
            checkoutPage: {
                largestContentfulPaint: 3500,
                firstContentfulPaint: 1800
            }
        };
        
        performance.setThresholds(budgets[pageType] || budgets.homepage);
        
        await page.goto('/products/premium-laptop');
        
        const metrics = await performance.collectMetrics();
        const analysis = await performance.analyzePerformance(metrics);
        
        console.log(`${pageType} performance:`, {
            passed: analysis.passed,
            violations: analysis.violations.length,
            warnings: analysis.warnings.length
        });
    }
});

async function detectPageType(page) {
    const url = page.url();
    if (url.includes('/products/')) return 'productPage';
    if (url.includes('/checkout')) return 'checkoutPage';
    return 'homepage';
}
```

## Best Practices

### 1. Strategic Performance Monitoring

```javascript
// ✅ Good - Monitor critical user journeys
test('@performance Critical checkout flow', async ({ page, performance }) => {
    if (performance) {
        // Monitor key steps in checkout process
        await page.goto('/cart');
        const cartMetrics = await performance.collectMetrics();
        
        await page.goto('/checkout');
        const checkoutMetrics = await performance.collectMetrics();
        
        await page.fill('#payment-form');
        await page.click('#complete-purchase');
        const purchaseMetrics = await performance.collectMetrics();
        
        // Assert on critical metrics only
        expect(purchaseMetrics.webVitals.LCP).toBeLessThan(3000);
    }
});

// ❌ Bad - Monitoring every page unnecessarily
test('Monitor all pages', async ({ page, performance }) => {
    const pages = ['/about', '/contact', '/terms', '/privacy'];
    for (const pageUrl of pages) {
        await page.goto(pageUrl);
        await performance.collectMetrics(); // Unnecessary for static pages
    }
});
```

### 2. Context-Aware Assertions

```javascript
// ✅ Good - Different expectations for different contexts
test('Context-aware performance', async ({ page, performance }) => {
    if (performance) {
        const isSlowNetwork = process.env.NETWORK_SPEED === 'slow';
        const isMobile = process.env.DEVICE_TYPE === 'mobile';
        
        await page.goto('/dashboard');
        const metrics = await performance.collectMetrics();
        
        // Adjust expectations based on context
        const lcpThreshold = isSlowNetwork ? 4000 : isMobile ? 3000 : 2500;
        expect(metrics.webVitals.LCP).toBeLessThan(lcpThreshold);
    }
});
```

### 3. Progressive Performance Testing

```javascript
// ✅ Good - Build performance awareness gradually
test('Progressive performance testing', async ({ page, performance, allure }) => {
    if (performance) {
        await page.goto('/products');
        
        const metrics = await performance.collectMetrics();
        
        // Always log metrics for awareness
        allure.parameter('LCP', `${metrics.webVitals.LCP}ms`);
        allure.parameter('FCP', `${metrics.webVitals.FCP}ms`);
        
        // Warn on performance issues
        if (metrics.webVitals.LCP > 3000) {
            console.warn(`LCP (${metrics.webVitals.LCP}ms) exceeds recommended 2.5s`);
        }
        
        // Only fail on egregious performance issues initially
        expect(metrics.webVitals.LCP).toBeLessThan(5000);
        
        // Generate report for analysis
        await performance.generateReport('products-page-performance');
    }
});
```

### 4. Performance Regression Detection

```javascript
// ✅ Good - Track performance over time
test('Performance regression detection', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/');
        
        const metrics = await performance.collectMetrics();
        
        // Load baseline metrics (from previous runs)
        const baseline = loadBaselineMetrics();
        
        if (baseline) {
            const lcpRegression = ((metrics.webVitals.LCP - baseline.LCP) / baseline.LCP) * 100;
            const fcpRegression = ((metrics.webVitals.FCP - baseline.FCP) / baseline.FCP) * 100;
            
            // Alert on significant regressions
            if (lcpRegression > 10) {
                console.warn(`LCP regression detected: +${lcpRegression.toFixed(1)}%`);
            }
            
            if (fcpRegression > 15) {
                console.warn(`FCP regression detected: +${fcpRegression.toFixed(1)}%`);
            }
            
            // Fail on major regressions
            expect(lcpRegression).toBeLessThan(25);
        }
        
        // Save current metrics as new baseline
        saveBaselineMetrics(metrics.webVitals);
    }
});

function loadBaselineMetrics() {
    try {
        const fs = require('fs');
        return JSON.parse(fs.readFileSync('./baseline-metrics.json', 'utf8'));
    } catch {
        return null;
    }
}

function saveBaselineMetrics(metrics) {
    const fs = require('fs');
    fs.writeFileSync('./baseline-metrics.json', JSON.stringify(metrics, null, 2));
}
```

### 5. Resource Optimization Insights

```javascript
// ✅ Good - Actionable performance insights
test('Resource optimization analysis', async ({ page, performance, allure }) => {
    if (performance) {
        await page.goto('/media-heavy-page');
        
        const metrics = await performance.collectMetrics();
        
        // Analyze resource efficiency
        const analysis = analyzeResourceEfficiency(metrics.resources);
        
        // Create actionable insights widget
        allure.addCustomWidget('Optimization Opportunities', 'table', {
            headers: ['Category', 'Count', 'Total Size', 'Recommendation'],
            rows: [
                ['Large Images', analysis.largeImages.count, `${analysis.largeImages.size}MB`, 'Consider WebP format'],
                ['Uncompressed JS', analysis.largeScripts.count, `${analysis.largeScripts.size}MB`, 'Enable gzip compression'],
                ['Unused CSS', analysis.largeCss.count, `${analysis.largeCss.size}MB`, 'Remove unused styles'],
                ['Third-party Scripts', analysis.thirdParty.count, `${analysis.thirdParty.size}MB`, 'Audit necessity']
            ]
        });
        
        console.log('Performance optimization opportunities:', analysis.recommendations);
    }
});

function analyzeResourceEfficiency(resources) {
    const largeImages = resources.filter(r => r.type === 'img' && r.size > 500000);
    const largeScripts = resources.filter(r => r.type === 'script' && r.size > 100000);
    const largeCss = resources.filter(r => r.type === 'stylesheet' && r.size > 50000);
    const thirdParty = resources.filter(r => !r.name.includes(location.hostname));
    
    return {
        largeImages: {
            count: largeImages.length,
            size: (largeImages.reduce((sum, r) => sum + r.size, 0) / 1024 / 1024).toFixed(1)
        },
        largeScripts: {
            count: largeScripts.length,
            size: (largeScripts.reduce((sum, r) => sum + r.size, 0) / 1024 / 1024).toFixed(1)
        },
        largeCss: {
            count: largeCss.length,
            size: (largeCss.reduce((sum, r) => sum + r.size, 0) / 1024 / 1024).toFixed(1)
        },
        thirdParty: {
            count: thirdParty.length,
            size: (thirdParty.reduce((sum, r) => sum + r.size, 0) / 1024 / 1024).toFixed(1)
        },
        recommendations: [
            largeImages.length > 3 && 'Optimize image sizes and formats',
            largeScripts.length > 2 && 'Enable script compression and bundling',
            largeCss.length > 1 && 'Remove unused CSS and minify',
            thirdParty.length > 5 && 'Audit third-party script necessity'
        ].filter(Boolean)
    };
}
```

## Troubleshooting

### Common Issues

#### 1. Performance Fixture Not Available
```javascript
// Check if performance monitoring is enabled
test('Debug performance availability', async ({ performance, featureLoader }) => {
    console.log('Performance enabled:', featureLoader.isEnabled('performance'));
    console.log('Performance fixture available:', !!performance);
    
    if (!performance) {
        console.log('Enable performance in playwright-features.config.js');
    }
});
```

#### 2. Inconsistent Metrics
```javascript
// Wait for page stability before collecting metrics
test('Stable performance metrics', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/dashboard');
        
        // Wait for page to stabilize
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(2000); // Additional stability wait
        
        const metrics = await performance.collectMetrics();
        console.log('Stable metrics collected:', metrics.webVitals);
    }
});
```

#### 3. Missing FID Measurements
```javascript
// FID requires user interaction
test('Measure First Input Delay', async ({ page, performance }) => {
    if (performance) {
        await page.goto('/interactive-page');
        
        // Perform user interaction to measure FID
        await page.click('#interactive-button');
        await page.waitForTimeout(100); // Allow FID measurement
        
        const metrics = await performance.collectMetrics();
        console.log('FID after interaction:', metrics.webVitals.FID);
    }
});
```

#### 4. Report Generation Failures
```javascript
// Ensure output directory exists
test('Debug report generation', async ({ page, performance }) => {
    if (performance) {
        const fs = require('fs');
        const outputDir = './artifacts/performance';
        
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
            console.log('Created performance output directory');
        }
        
        await page.goto('/test-page');
        const metrics = await performance.collectMetrics();
        
        try {
            const reportPath = await performance.generateReport('debug-test');
            console.log('Report generated successfully:', reportPath);
        } catch (error) {
            console.error('Report generation failed:', error.message);
        }
    }
});
```

---

**Next Steps:**
- [👁️ Visual Testing](./visual-testing.md) - Screenshot comparison testing
- [♿ Accessibility Testing](./accessibility.md) - WCAG compliance monitoring
- [🎭 Network Mocking](./network-mocking.md) - Request interception and mocking