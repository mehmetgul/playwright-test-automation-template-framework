#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

/**
 * Diagnostic script to check Allure setup
 * Run this to verify if allure-playwright is properly configured
 */

console.log('🔍 Checking Allure Setup...\n');

// Check if allure-playwright is installed
try {
    require('allure-playwright');
    console.log('✅ allure-playwright package found');
} catch (error) {
    console.log('❌ allure-playwright package NOT found');
    console.log('   Run: npm install allure-playwright');
    process.exit(1);
}

// Check playwright config
const configPath = path.join(process.cwd(), 'playwright.config.js');
if (fs.existsSync(configPath)) {
    console.log('✅ playwright.config.js found');
    
    try {
        const config = require(configPath);
        const reporters = config.reporter || [];
        
        const hasAllure = reporters.some(reporter => {
            return Array.isArray(reporter) && reporter[0] === 'allure-playwright';
        });
        
        if (hasAllure) {
            console.log('✅ allure-playwright reporter configured');
        } else {
            console.log('❌ allure-playwright reporter NOT found in config');
        }
        
    } catch (error) {
        console.log('❌ Error loading playwright config:', error.message);
    }
} else {
    console.log('❌ playwright.config.js NOT found');
}

// Check allure config
const allureConfigPath = path.join(process.cwd(), 'config', 'allure.config.js');
if (fs.existsSync(allureConfigPath)) {
    console.log('✅ allure config found');
} else {
    console.log('❌ allure config NOT found');
}

// Check allure-results directory
const allureResultsDir = path.join(process.cwd(), 'allure-results');
if (fs.existsSync(allureResultsDir)) {
    const files = fs.readdirSync(allureResultsDir);
    console.log(`✅ allure-results directory exists (${files.length} files)`);
    
    if (files.length > 0) {
        console.log('   Files found:');
        files.slice(0, 5).forEach(file => {
            console.log(`   - ${file}`);
        });
        if (files.length > 5) {
            console.log(`   ... and ${files.length - 5} more`);
        }
    }
} else {
    console.log('⚠️  allure-results directory does not exist');
}

// Check if running in VSCode
const isVSCode = process.env.TERM_PROGRAM === 'vscode' || 
                 process.env.VSCODE_PID !== undefined ||
                 process.argv.some(arg => arg.includes('vscode'));

if (isVSCode) {
    console.log('📝 Running in VSCode detected');
    console.log('   Make sure to run tests with environment variables:');
    console.log('   ENV=dev npx playwright test');
} else {
    console.log('🖥️  Running in terminal');
}

// Environment check
console.log('\n🌍 Environment Variables:');
console.log(`   ENV: ${process.env.ENV || 'not set'}`);
console.log(`   CI: ${process.env.CI || 'not set'}`);
console.log(`   NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);

console.log('\n📋 Recommendations:');
console.log('1. Run tests via npm scripts: npm test');
console.log('2. Or use ENV=dev npx playwright test for direct runs');
console.log('3. Generate reports: npm run allure:generate');
console.log('4. Open reports: npm run allure:open');

console.log('\n✨ Diagnosis complete!');