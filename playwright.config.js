// Load environment variables from .env file
require('dotenv').config();

const { defineConfig } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// Get environment variable or default to 'dev'
const environment = process.env.ENV || 'dev';
const configPath = path.join(__dirname, `config/${environment}.json`);

// Load the configuration file
if (!fs.existsSync(configPath)) {
    throw new Error(`Configuration file not found for environment: ${environment}`);
}

const envConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

// Load Allure configuration
const allureConfig = require('./config/allure.config');

module.exports = defineConfig({
    testDir: './tests',
    timeout: 90 * 1000,
    retries: process.env.CI ? 2 : 0,
    
    use: {
        baseURL: envConfig.baseURL,
        headless: process.env.CI ? true : false,
        screenshot: 'only-on-failure',
        video: 'on-first-retry',
        trace: 'retain-on-failure',
        
        // Ignore HTTPS errors for dev environment
        ignoreHTTPSErrors: environment === 'dev' || environment === 'dit',
        
        // Custom context options
        contextOptions: {
            recordVideo: {
                dir: 'artifacts/videos',
                size: { width: 1280, height: 720 }
            }
        }
    },
    
    projects: [
        { name: 'Chromium', use: { browserName: 'chromium' } },
        { name: 'Firefox', use: { browserName: 'firefox' } },
        { name: 'WebKit', use: { browserName: 'webkit' } }
    ],
    
    // Enhanced reporter configuration
    reporter: process.env.CI ? [
        // CI reporters
        ['list'],
        ['allure-playwright', allureConfig.allureOptions],
        ['junit', { outputFile: 'artifacts/junit/results.xml' }],
        ['json', { outputFile: 'artifacts/json/results.json' }],
        [path.join(__dirname, 'packages/playwright-framework/src/reporters/multi-reporter.js'), {
            outputDir: 'artifacts/custom-reports',
            includeMetrics: true,
            includeInsights: true,
            slackWebhook: process.env.SLACK_WEBHOOK
        }]
    ] : [
        // Local development reporters (including VSCode runs)
        ['html', { 
            outputFolder: 'artifacts/playwright/html-report',
            open: 'never'
        }],
        ['list'],
        // Always include allure for local development and VSCode
        ['allure-playwright', {
            outputFolder: 'allure-results',
            disableWebdriverStepsReporting: false,
            disableWebdriverScreenshotsReporting: false
        }]
    ],
    
    outputDir: 'artifacts/playwright/test-results',
    
    // Global setup/teardown
    globalSetup: require.resolve('./global-setup.js'),
    globalTeardown: require.resolve('./global-teardown.js'),
    
    // Parallel execution
    workers: process.env.CI ? 4 : 6,
    fullyParallel: true,
    
    // Shard configuration for distributed testing
    shard: process.env.SHARD ? {
        total: parseInt(process.env.TOTAL_SHARDS) || 1,
        current: parseInt(process.env.SHARD) || 1
    } : null,
    
    // Metadata for reports
    metadata: {
        environment,
        browser: process.env.BROWSER || 'chromium',
        platform: process.platform,
        node: process.version,
        ...envConfig.metadata
    }
});