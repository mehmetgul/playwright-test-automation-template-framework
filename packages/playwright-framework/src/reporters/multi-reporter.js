const { Reporter } = require('@playwright/test/reporter');
const { reporterUtils } = require('../utils/reporter-utils');
const fs = require('fs');
const path = require('path');

/**
 * Custom multi-reporter that enhances built-in reporters
 * 1. Multiple Report Formats: Generates JSON, Markdown, and HTML insight reports
  2. Test Metrics Collection: Tracks test performance, flaky tests, and failure patterns
  3. Slack Notifications: Sends automated notifications to Slack channels on test failures
  4. Test Insights: Provides analytics on test suite health, including:
    - Success rates and duration trends
    - Flaky test detection
    - Slowest test identification
    - Failure pattern analysis
    - Performance recommendations

  Where it's used:

  - CI Environment: The reporter is configured in playwright.config.js:56 to run in CI environments
  - Configuration: Located at packages/playwright-framework/src/reporters/multi-reporter.js
  - Output: Generates reports in artifacts/custom-reports/ directory

  Features:
  - ✅ JSON report (test-report.json)
  - ✅ Markdown summary (test-report.md)
  - ✅ HTML insights dashboard (test-insights.html)
  - ✅ Slack integration for failure notifications
  - ✅ Flaky test detection and tracking
  - ✅ Performance metrics and recommendations

  The reporter helps teams monitor test suite health, identify problematic tests, and get automated notifications about test failures in CI/CD
  pipelines.

 */
class MultiReporter {
    constructor(options = {}) {
        this.options = {
            outputDir: options.outputDir || 'artifacts/custom-reports',
            includeMetrics: options.includeMetrics !== false,
            includeInsights: options.includeInsights !== false,
            slackWebhook: options.slackWebhook || process.env.SLACK_WEBHOOK,
            ...options
        };
        
        this.results = [];
        this.startTime = Date.now();
        
        // Ensure output directory exists
        if (!fs.existsSync(this.options.outputDir)) {
            fs.mkdirSync(this.options.outputDir, { recursive: true });
        }
    }

    onBegin(config, suite) {
        console.log(`Starting test run with ${suite.allTests().length} tests`);
    }

    onTestBegin(test) {
        if (this.options.verbose) {
            console.log(`  → Running: ${test.title}`);
        }
    }

    onTestEnd(test, result) {
        // Collect metrics
        if (this.options.includeMetrics) {
            reporterUtils.addTestRun({
                testId: test.id,
                title: test.title,
                file: test.location.file,
                status: result.status,
                duration: result.duration,
                retry: result.retry,
                errors: result.errors,
                project: test.parent.project()
            });
        }
        
        // Store results
        this.results.push({
            test: test.title,
            file: test.location.file,
            status: result.status,
            duration: result.duration,
            errors: result.errors
        });
    }

    async onEnd(result) {
        const duration = Date.now() - this.startTime;
        
        // Generate summary
        const summary = {
            status: result.status,
            duration: `${(duration / 1000).toFixed(2)}s`,
            totalTests: this.results.length,
            passed: this.results.filter(r => r.status === 'passed').length,
            failed: this.results.filter(r => r.status === 'failed').length,
            skipped: this.results.filter(r => r.status === 'skipped').length,
            flaky: this.results.filter(r => r.status === 'flaky').length
        };
        
        // Generate reports
        await this.generateJSONReport(summary);
        await this.generateMarkdownReport(summary);
        
        if (this.options.includeInsights) {
            await this.generateInsightsReport();
        }
        
        // Send notifications
        if (this.options.slackWebhook && result.status !== 'passed') {
            await this.sendSlackNotification(summary);
        }
        
        // Console summary
        this.printSummary(summary);
    }

    /**
     * Generate JSON report
     */
    async generateJSONReport(summary) {
        const report = {
            summary,
            timestamp: new Date().toISOString(),
            environment: process.env.ENV || 'dev',
            results: this.results,
            insights: this.options.includeInsights ? reporterUtils.generateInsights() : null
        };
        
        const reportPath = path.join(this.options.outputDir, 'test-report.json');
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    }

    /**
     * Generate Markdown report
     */
    async generateMarkdownReport(summary) {
        let markdown = `# Test Execution Report\n\n`;
        markdown += `**Date**: ${new Date().toLocaleString()}\n`;
        markdown += `**Environment**: ${process.env.ENV || 'dev'}\n`;
        markdown += `**Duration**: ${summary.duration}\n\n`;
        
        markdown += `## Summary\n\n`;
        markdown += `| Status | Count | Percentage |\n`;
        markdown += `|--------|-------|------------|\n`;
        markdown += `| ✅ Passed | ${summary.passed} | ${(summary.passed / summary.totalTests * 100).toFixed(1)}% |\n`;
        markdown += `| ❌ Failed | ${summary.failed} | ${(summary.failed / summary.totalTests * 100).toFixed(1)}% |\n`;
        markdown += `| ⏭️ Skipped | ${summary.skipped} | ${(summary.skipped / summary.totalTests * 100).toFixed(1)}% |\n`;
        
        if (summary.failed > 0) {
            markdown += `\n## Failed Tests\n\n`;
            this.results
                .filter(r => r.status === 'failed')
                .forEach(r => {
                    markdown += `### ❌ ${r.test}\n`;
                    markdown += `**File**: ${r.file}\n`;
                    markdown += `**Duration**: ${(r.duration / 1000).toFixed(2)}s\n`;
                    if (r.errors.length > 0) {
                        markdown += `**Error**: ${r.errors[0].message}\n`;
                    }
                    markdown += `\n`;
                });
        }
        
        const reportPath = path.join(this.options.outputDir, 'test-report.md');
        fs.writeFileSync(reportPath, markdown);
    }

    /**
     * Generate insights report
     */
    async generateInsightsReport() {
        const insights = reporterUtils.generateInsights();
        
        const html = `<!DOCTYPE html>
<html>
<head>
    <title>Test Insights Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
        h1, h2, h3 { color: #333; }
        .metric { display: inline-block; margin: 10px; padding: 20px; background: #f0f0f0; border-radius: 8px; }
        .metric-value { font-size: 24px; font-weight: bold; color: #2196F3; }
        .recommendation { padding: 10px; margin: 10px 0; background: #fff3cd; border-left: 4px solid #ffc107; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
        th { background: #f5f5f5; }
        .flaky { background: #ffebee; }
        .slow { background: #fff3e0; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Test Insights Report</h1>
        <p>Generated: ${new Date().toLocaleString()}</p>
        
        <h2>Summary Metrics</h2>
        <div class="metric">
            <div>Total Runs</div>
            <div class="metric-value">${insights.summary.totalRuns}</div>
        </div>
        <div class="metric">
            <div>Success Rate</div>
            <div class="metric-value">${insights.summary.successRate}</div>
        </div>
        <div class="metric">
            <div>Average Duration</div>
            <div class="metric-value">${(insights.summary.averageDuration / 1000).toFixed(2)}s</div>
        </div>
        
        <h2>Recommendations</h2>
        ${insights.recommendations.map(r => `<div class="recommendation">${r}</div>`).join('')}
        
        <h2>Flaky Tests</h2>
        ${insights.flakyTests.length > 0 ? `
        <table>
            <tr><th>Test</th><th>Flaky Rate</th><th>Failures</th><th>Successes</th></tr>
            ${insights.flakyTests.map(t => `
                <tr class="flaky">
                    <td>${t.test}</td>
                    <td>${t.flakyRate}</td>
                    <td>${t.failureCount}</td>
                    <td>${t.successCount}</td>
                </tr>
            `).join('')}
        </table>
        ` : '<p>No flaky tests detected!</p>'}
        
        <h2>Slowest Tests</h2>
        <table>
            <tr><th>Test</th><th>Duration</th><th>Status</th></tr>
            ${insights.slowestTests.map(t => `
                <tr class="${parseFloat(t.duration) > 30 ? 'slow' : ''}">
                    <td>${t.test}</td>
                    <td>${t.duration}</td>
                    <td>${t.status}</td>
                </tr>
            `).join('')}
        </table>
        
        <h2>Failure Patterns</h2>
        ${insights.failurePatterns.length > 0 ? `
        <table>
            <tr><th>Pattern</th><th>Count</th><th>Percentage</th></tr>
            ${insights.failurePatterns.map(p => `
                <tr>
                    <td>${p.pattern}</td>
                    <td>${p.count}</td>
                    <td>${p.percentage}</td>
                </tr>
            `).join('')}
        </table>
        ` : '<p>No failure patterns found.</p>'}
    </div>
</body>
</html>`;
        
        const reportPath = path.join(this.options.outputDir, 'test-insights.html');
        fs.writeFileSync(reportPath, html);
    }

    /**
     * Send Slack notification
     */
    async sendSlackNotification(summary) {
        if (!this.options.slackWebhook) return;
        
        const color = summary.failed > 0 ? '#ff0000' : '#00ff00';
        const emoji = summary.failed > 0 ? '❌' : '✅';
        
        const payload = {
            attachments: [{
                color,
                title: `${emoji} Test Run ${summary.status}`,
                fields: [
                    { title: 'Environment', value: process.env.ENV || 'dev', short: true },
                    { title: 'Duration', value: summary.duration, short: true },
                    { title: 'Total Tests', value: summary.totalTests, short: true },
                    { title: 'Passed', value: summary.passed, short: true },
                    { title: 'Failed', value: summary.failed, short: true },
                    { title: 'Skipped', value: summary.skipped, short: true }
                ],
                footer: 'Playwright Test Reporter',
                ts: Math.floor(Date.now() / 1000)
            }]
        };
        
        try {
            const response = await fetch(this.options.slackWebhook, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            if (!response.ok) {
                console.error('Failed to send Slack notification');
            }
        } catch (error) {
            console.error('Error sending Slack notification:', error.message);
        }
    }

    /**
     * Print summary to console
     */
    printSummary(summary) {
        console.log('\n' + '='.repeat(50));
        console.log('TEST EXECUTION SUMMARY');
        console.log('='.repeat(50));
        console.log(`Status: ${summary.status.toUpperCase()}`);
        console.log(`Duration: ${summary.duration}`);
        console.log(`Total Tests: ${summary.totalTests}`);
        console.log(`✅ Passed: ${summary.passed}`);
        console.log(`❌ Failed: ${summary.failed}`);
        console.log(`⏭️  Skipped: ${summary.skipped}`);
        console.log('='.repeat(50) + '\n');
    }
}

module.exports = MultiReporter;