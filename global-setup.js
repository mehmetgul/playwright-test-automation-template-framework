// Load environment variables from .env file
require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { featureLoader } = require('./packages/playwright-framework/src/utils/feature-loader');

/**
 * Global setup for Playwright tests
 */
async function globalSetup(config) {
    console.log('🚀 Starting Playwright Test Suite');
    console.log(`📍 Environment: ${process.env.ENV || 'dev'}`);
    console.log(`🌐 Base URL: ${config.projects[0].use.baseURL}`);
    console.log(`👥 Workers: ${config.workers}`);
    
    // Create necessary directories
    const directories = [
        'artifacts/playwright/screenshots',
        'artifacts/playwright/videos',
        'artifacts/playwright/traces',
        'artifacts/allure/allure-results',
        'artifacts/custom-reports',
        'artifacts/junit',
        'artifacts/json',
        'allure-results'  // Ensure allure-results exists for VSCode runs
    ];
    
    directories.forEach(dir => {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    });
    
    // Store test run metadata
    const metadata = {
        startTime: new Date().toISOString(),
        environment: process.env.ENV || 'dev',
        baseURL: config.projects[0].use.baseURL,
        totalTests: 0, // Will be updated during run
        config: {
            timeout: config.timeout,
            retries: config.retries,
            workers: config.workers
        }
    };
    
    fs.writeFileSync(
        path.join('artifacts', 'test-run-metadata.json'),
        JSON.stringify(metadata, null, 2)
    );
    
    // Set up environment info for Allure
    const allureEnvInfo = [
        `Environment=${process.env.ENV || 'dev'}`,
        `Browser=${process.env.BROWSER || 'chromium'}`,
        `Platform=${process.platform}`,
        `Node=${process.version}`,
        `BaseURL=${config.projects[0].use.baseURL}`
    ].join('\n');
    
    fs.writeFileSync(
        path.join('artifacts/allure/allure-results', 'environment.properties'),
        allureEnvInfo
    );
    
    console.log('✅ Global setup completed\n');
    
    // Log feature status once during global setup
    featureLoader.logFeatureStatus();
}

module.exports = globalSetup;