const fs = require('fs');
const path = require('path');
const { reporterUtils } = require('./packages/playwright-framework');

/**
 * Global teardown for Playwright tests
 */
async function globalTeardown(config) {
    console.log('\n🏁 Playwright Test Suite Completed');
    
    // Update test run metadata
    const metadataPath = path.join('artifacts', 'test-run-metadata.json');
    if (fs.existsSync(metadataPath)) {
        const metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf-8'));
        metadata.endTime = new Date().toISOString();
        metadata.duration = new Date(metadata.endTime) - new Date(metadata.startTime);
        
        fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
    }
    
    // Generate test insights if metrics are available
    try {
        const insights = reporterUtils.generateInsights();
        
        if (insights.recommendations.length > 0) {
            console.log('\n📊 Test Insights:');
            insights.recommendations.forEach(rec => {
                console.log(`  • ${rec}`);
            });
        }
        
        // Save insights summary
        fs.writeFileSync(
            path.join('artifacts', 'test-insights-summary.json'),
            JSON.stringify(insights, null, 2)
        );
    } catch (error) {
        console.log('Could not generate insights:', error.message);
    }
    
    // Ensure allure-results directory exists for report generation
    const allureResultsDir = 'allure-results';
    if (!fs.existsSync(allureResultsDir)) {
        console.log('📋 Creating allure-results directory for report generation...');
        fs.mkdirSync(allureResultsDir, { recursive: true });
        
        // Create a minimal environment file if no results exist
        const envFile = path.join(allureResultsDir, 'environment.properties');
        if (!fs.existsSync(envFile)) {
            const envContent = `# Test execution completed with no allure results
Environment=${process.env.ENV || 'dev'}
Browser=${process.env.BROWSER || 'chromium'}
Platform=${process.platform}
Node_Version=${process.version}
Test_Framework=Playwright
Execution_Date=${new Date().toISOString()}
Note=No test results were generated (likely due to early test failures)
`;
            fs.writeFileSync(envFile, envContent);
        }
    }
    
    // Generate report links
    console.log('\n📄 Reports Generated:');
    console.log('  • HTML Report: npx playwright show-report');
    console.log('  • Allure Report: npm run allure:open');
    
    if (fs.existsSync('artifacts/custom-reports/test-insights.html')) {
        console.log('  • Insights Report: artifacts/custom-reports/test-insights.html');
    }
    
    // Log file location
    const { getCurrentLogFile } = require('./packages/playwright-framework');
    const logFile = getCurrentLogFile();
    if (fs.existsSync(logFile)) {
        const logSize = fs.statSync(logFile).size;
        console.log(`\n📝 Test logs: ${logFile.replace(process.cwd(), '.')} (${(logSize / 1024).toFixed(1)}KB)`);
    }
    
    console.log('\n✨ All done!\n');
}

module.exports = globalTeardown;