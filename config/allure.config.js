/**
 * Allure configuration for enhanced reporting
 */
module.exports = {
    // Allure reporter options
    allureOptions: {
        outputFolder: 'allure-results',
        disableWebdriverStepsReporting: false,
        disableWebdriverScreenshotsReporting: false,
        
        // Environment information
        environmentInfo: {
            Environment: String(process.env.ENV || 'dev'),
            Browser: String(process.env.BROWSER || 'chromium'),
            Platform: String(process.platform),
            'Node Version': String(process.version),
            'Test Framework': 'Playwright'
        },
        
        // Categories for test failures
        categories: [
            {
                name: 'Test defects',
                matchedStatuses: ['broken'],
                messageRegex: '.*AssertionError.*'
            },
            {
                name: 'Product defects',
                matchedStatuses: ['failed'],
                messageRegex: '.*Expected.*'
            },
            {
                name: 'Flaky tests',
                matchedStatuses: ['broken', 'failed'],
                messageRegex: '.*(timeout|TimeoutError).*'
            },
            {
                name: 'Infrastructure problems',
                matchedStatuses: ['broken'],
                messageRegex: '.*(ECONNREFUSED|ETIMEDOUT|ENOTFOUND).*'
            }
        ],
        
        // Links configuration
        links: [
            {
                type: 'issue',
                urlPattern: process.env.ISSUE_URL || 'https://jira.company.com/browse/%s',
                namePattern: 'Issue: %s'
            },
            {
                type: 'tms',
                urlPattern: process.env.TMS_URL || 'https://testlink.company.com/testcase/%s',
                namePattern: 'Test Case: %s'
            }
        ]
    },
    
    // Custom Allure settings for AllureEnhanced
    enhancedSettings: {
        // Enable rich descriptions with markdown
        enableMarkdownDescriptions: true,
        
        // Automatically categorize tests based on file path
        autoCategorize: true,
        
        // Include browser console logs
        captureConsoleLogs: true,
        
        // Include network activity
        captureNetworkActivity: true,
        
        // Performance thresholds for automatic status
        performanceThresholds: {
            FCP: { good: 1800, warning: 3000 },
            LCP: { good: 2500, warning: 4000 },
            CLS: { good: 0.1, warning: 0.25 },
            TBT: { good: 300, warning: 600 }
        },
        
        // Custom widgets configuration
        widgets: {
            performanceTrend: {
                type: 'trend',
                title: 'Performance Trend',
                metric: 'LCP'
            },
            testDistribution: {
                type: 'pie',
                title: 'Test Distribution by Type'
            }
        }
    }
};