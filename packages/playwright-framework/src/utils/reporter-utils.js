const fs = require('fs');
const path = require('path');
const { logger } = require('./logger');

/**
 * Enhanced reporting utilities for Playwright tests
 */
class ReporterUtils {
    constructor() {
        this.metricsFile = path.join(process.cwd(), 'artifacts', 'test-metrics.json');
        this.metrics = this.loadMetrics();
    }

    /**
     * Load existing metrics or create new
     */
    loadMetrics() {
        try {
            if (fs.existsSync(this.metricsFile)) {
                return JSON.parse(fs.readFileSync(this.metricsFile, 'utf-8'));
            }
        } catch (error) {
            logger.warn('Failed to load metrics:', error.message);
        }
        
        return {
            runs: [],
            summary: {
                totalRuns: 0,
                totalPassed: 0,
                totalFailed: 0,
                totalSkipped: 0,
                averageDuration: 0
            }
        };
    }

    /**
     * Save metrics to file
     */
    saveMetrics() {
        const dir = path.dirname(this.metricsFile);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        
        fs.writeFileSync(this.metricsFile, JSON.stringify(this.metrics, null, 2));
    }

    /**
     * Add test run metrics
     */
    addTestRun(testInfo) {
        const run = {
            id: testInfo.testId,
            title: testInfo.title,
            file: testInfo.file,
            status: testInfo.status,
            duration: testInfo.duration,
            timestamp: new Date().toISOString(),
            environment: process.env.ENV || 'dev',
            browser: testInfo.project.name,
            retry: testInfo.retry,
            errors: testInfo.errors?.map(e => e.message) || []
        };
        
        this.metrics.runs.push(run);
        this.updateSummary();
        this.saveMetrics();
        
        return run;
    }

    /**
     * Update summary statistics
     */
    updateSummary() {
        const runs = this.metrics.runs;
        const summary = {
            totalRuns: runs.length,
            totalPassed: runs.filter(r => r.status === 'passed').length,
            totalFailed: runs.filter(r => r.status === 'failed').length,
            totalSkipped: runs.filter(r => r.status === 'skipped').length,
            averageDuration: runs.reduce((sum, r) => sum + r.duration, 0) / runs.length || 0,
            failureRate: (runs.filter(r => r.status === 'failed').length / runs.length * 100).toFixed(2) + '%',
            successRate: (runs.filter(r => r.status === 'passed').length / runs.length * 100).toFixed(2) + '%'
        };
        
        this.metrics.summary = summary;
    }

    /**
     * Get flaky tests (failed then passed on retry)
     */
    getFlakyTests() {
        const testGroups = {};
        
        this.metrics.runs.forEach(run => {
            const key = `${run.file}:${run.title}`;
            if (!testGroups[key]) {
                testGroups[key] = [];
            }
            testGroups[key].push(run);
        });
        
        const flakyTests = [];
        Object.entries(testGroups).forEach(([key, runs]) => {
            const hasFailure = runs.some(r => r.status === 'failed');
            const hasSuccess = runs.some(r => r.status === 'passed');
            
            if (hasFailure && hasSuccess) {
                flakyTests.push({
                    test: key,
                    failureCount: runs.filter(r => r.status === 'failed').length,
                    successCount: runs.filter(r => r.status === 'passed').length,
                    flakyRate: (runs.filter(r => r.status === 'failed').length / runs.length * 100).toFixed(2) + '%'
                });
            }
        });
        
        return flakyTests;
    }

    /**
     * Generate test insights
     */
    generateInsights() {
        const insights = {
            summary: this.metrics.summary,
            trends: this.getTestTrends(),
            slowestTests: this.getSlowestTests(10),
            flakyTests: this.getFlakyTests(),
            failurePatterns: this.getFailurePatterns(),
            recommendations: this.getRecommendations()
        };
        
        return insights;
    }

    /**
     * Get test execution trends
     */
    getTestTrends() {
        const last7Days = new Date();
        last7Days.setDate(last7Days.getDate() - 7);
        
        const recentRuns = this.metrics.runs.filter(r => 
            new Date(r.timestamp) > last7Days
        );
        
        const dailyStats = {};
        recentRuns.forEach(run => {
            const date = new Date(run.timestamp).toLocaleDateString();
            if (!dailyStats[date]) {
                dailyStats[date] = { passed: 0, failed: 0, total: 0 };
            }
            dailyStats[date].total++;
            if (run.status === 'passed') dailyStats[date].passed++;
            if (run.status === 'failed') dailyStats[date].failed++;
        });
        
        return dailyStats;
    }

    /**
     * Get slowest tests
     */
    getSlowestTests(limit = 10) {
        return [...this.metrics.runs]
            .sort((a, b) => b.duration - a.duration)
            .slice(0, limit)
            .map(run => ({
                test: `${run.file}:${run.title}`,
                duration: `${(run.duration / 1000).toFixed(2)}s`,
                status: run.status
            }));
    }

    /**
     * Analyze failure patterns
     */
    getFailurePatterns() {
        const failedRuns = this.metrics.runs.filter(r => r.status === 'failed');
        const patterns = {};
        
        failedRuns.forEach(run => {
            run.errors.forEach(error => {
                const pattern = this.categorizeError(error);
                patterns[pattern] = (patterns[pattern] || 0) + 1;
            });
        });
        
        return Object.entries(patterns)
            .sort(([, a], [, b]) => b - a)
            .map(([pattern, count]) => ({ pattern, count, percentage: (count / failedRuns.length * 100).toFixed(2) + '%' }));
    }

    /**
     * Categorize error messages
     */
    categorizeError(error) {
        if (error.includes('Timeout')) return 'Timeout Issues';
        if (error.includes('ECONNREFUSED') || error.includes('ERR_NETWORK')) return 'Network Issues';
        if (error.includes('AssertionError')) return 'Assertion Failures';
        if (error.includes('TypeError') || error.includes('ReferenceError')) return 'Code Errors';
        if (error.includes('Element not found')) return 'Element Not Found';
        return 'Other';
    }

    /**
     * Get recommendations based on metrics
     */
    getRecommendations() {
        const recommendations = [];
        const { summary } = this.metrics;
        
        if (parseFloat(summary.failureRate) > 10) {
            recommendations.push('High failure rate detected. Review test stability and environment setup.');
        }
        
        const flakyTests = this.getFlakyTests();
        if (flakyTests.length > 5) {
            recommendations.push(`${flakyTests.length} flaky tests detected. Consider adding retry logic or fixing race conditions.`);
        }
        
        const slowTests = this.getSlowestTests(5);
        if (slowTests.some(t => parseFloat(t.duration) > 30)) {
            recommendations.push('Some tests are taking over 30 seconds. Consider optimizing or splitting them.');
        }
        
        const patterns = this.getFailurePatterns();
        if (patterns.length > 0 && patterns[0].pattern === 'Timeout Issues') {
            recommendations.push('Timeout issues are the main cause of failures. Consider increasing timeouts or optimizing page load times.');
        }
        
        return recommendations;
    }

    /**
     * Create custom Allure attachment
     */
    static createAllureAttachment(name, content, type = 'application/json') {
        if (global.allure) {
            global.allure.attachment(name, JSON.stringify(content, null, 2), type);
        }
    }

    /**
     * Add test context to Allure
     */
    static addAllureContext(testInfo) {
        if (global.allure) {
            // Add environment info
            global.allure.parameter('Environment', process.env.ENV || 'dev');
            global.allure.parameter('Browser', testInfo.project.name);
            global.allure.parameter('Platform', process.platform);
            
            // Add test timing
            global.allure.parameter('Duration', `${(testInfo.duration / 1000).toFixed(2)}s`);
            global.allure.parameter('Retry', testInfo.retry);
            
            // Add tags
            const tags = testInfo.title.match(/@\w+/g) || [];
            tags.forEach(tag => global.allure.tag(tag));
            
            // Add severity
            if (testInfo.title.includes('@critical')) global.allure.severity('critical');
            else if (testInfo.title.includes('@major')) global.allure.severity('major');
            else if (testInfo.title.includes('@minor')) global.allure.severity('minor');
            else global.allure.severity('normal');
        }
    }
}

// Export singleton instance
const reporterUtils = new ReporterUtils();

module.exports = {
    ReporterUtils,
    reporterUtils
};