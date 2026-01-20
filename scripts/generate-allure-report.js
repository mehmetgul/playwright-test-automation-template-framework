#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

/**
 * Safe Allure Report Generation Script
 * Handles cases where allure-results doesn't exist or is empty
 */

const allureResultsDir = 'allure-results';
const allureReportDir = 'artifacts/allure/allure-report';

console.log('🎯 Generating Allure Report...');

// Ensure directories exist
if (!fs.existsSync('artifacts/allure')) {
    fs.mkdirSync('artifacts/allure', { recursive: true });
}

// Check if allure-results exists and has content
if (!fs.existsSync(allureResultsDir)) {
    console.log('📋 allure-results directory does not exist. Creating empty structure...');
    fs.mkdirSync(allureResultsDir, { recursive: true });
} else {
    const files = fs.readdirSync(allureResultsDir);
    if (files.length === 0) {
        console.log('📋 allure-results directory is empty. Adding minimal data...');
    } else {
        console.log(`📋 Found ${files.length} files in allure-results`);
    }
}

// Ensure environment.properties exists
const envFile = path.join(allureResultsDir, 'environment.properties');
if (!fs.existsSync(envFile)) {
    console.log('📝 Creating environment.properties file...');
    const envContent = `# Test Environment Information
Environment=${process.env.ENV || 'dev'}
Browser=${process.env.BROWSER || 'chromium'}
Platform=${process.platform}
Node_Version=${process.version}
Test_Framework=Playwright
Generated_Date=${new Date().toISOString()}
Base_URL=${process.env.BASE_URL || 'N/A'}
`;
    fs.writeFileSync(envFile, envContent);
}

// Ensure categories.json exists for better error categorization
const categoriesFile = path.join(allureResultsDir, 'categories.json');
if (!fs.existsSync(categoriesFile)) {
    console.log('📝 Creating categories.json file...');
    const categories = [
        {
            "name": "Test defects",
            "matchedStatuses": ["broken"],
            "messageRegex": ".*AssertionError.*"
        },
        {
            "name": "Product defects", 
            "matchedStatuses": ["failed"],
            "messageRegex": ".*Expected.*"
        },
        {
            "name": "Flaky tests",
            "matchedStatuses": ["broken", "failed"],
            "messageRegex": ".*(timeout|TimeoutError).*"
        },
        {
            "name": "Infrastructure problems",
            "matchedStatuses": ["broken"],
            "messageRegex": ".*(ECONNREFUSED|ETIMEDOUT|ENOTFOUND).*"
        }
    ];
    fs.writeFileSync(categoriesFile, JSON.stringify(categories, null, 2));
}

// Generate the report
try {
    console.log('🔄 Running allure generate command...');
    
    const command = `npx allure generate ${allureResultsDir} --clean -o ${allureReportDir}`;
    console.log(`Command: ${command}`);
    
    execSync(command, { 
        stdio: 'inherit',
        cwd: process.cwd()
    });
    
    console.log('✅ Allure report generated successfully!');
    console.log(`📊 Report location: ${allureReportDir}`);
    console.log(`🌐 Open with: npx allure open ${allureReportDir}`);
    
} catch (error) {
    console.error('❌ Failed to generate Allure report:', error.message);
    
    // Try to create a basic HTML file as fallback
    const fallbackHtml = `
<!DOCTYPE html>
<html>
<head>
    <title>Allure Report - Generation Failed</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .error { color: #d32f2f; background: #ffebee; padding: 20px; border-radius: 4px; }
        .info { color: #1976d2; background: #e3f2fd; padding: 20px; border-radius: 4px; margin-top: 20px; }
    </style>
</head>
<body>
    <h1>Allure Report Generation Failed</h1>
    <div class="error">
        <h3>Error Details:</h3>
        <p>${error.message}</p>
    </div>
    <div class="info">
        <h3>Possible Causes:</h3>
        <ul>
            <li>Tests failed very early, before allure data could be generated</li>
            <li>Allure results directory was empty or corrupted</li>
            <li>Missing allure-playwright dependencies</li>
        </ul>
        <h3>Next Steps:</h3>
        <ul>
            <li>Run tests again to generate fresh results</li>
            <li>Check if tests are actually executing (not just failing to start)</li>
            <li>Verify allure-playwright is installed: <code>npm list allure-playwright</code></li>
        </ul>
    </div>
    <p><strong>Generated:</strong> ${new Date().toISOString()}</p>
</body>
</html>`;
    
    try {
        fs.mkdirSync(allureReportDir, { recursive: true });
        fs.writeFileSync(path.join(allureReportDir, 'index.html'), fallbackHtml);
        console.log(`📄 Created fallback report at: ${allureReportDir}/index.html`);
    } catch (fallbackError) {
        console.error('❌ Could not create fallback report:', fallbackError.message);
    }
    
    process.exit(1);
}