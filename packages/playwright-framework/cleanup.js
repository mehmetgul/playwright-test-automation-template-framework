const fs = require('fs');
const path = require('path');

// Base path is the main project directory
const basePath = process.cwd();

const foldersToClean = [
  // Allure results
  'allure-results',
  'artifacts/allure/allure-results',
  'artifacts/allure/allure-report',
  
  // Playwright artifacts
  'artifacts/playwright/test-results',
  'artifacts/playwright/logs',
  'artifacts/playwright/screenshots',
  'artifacts/playwright/videos',
  'artifacts/playwright/traces',
  
  // Other test artifacts
  'artifacts/junit',
  'artifacts/json',
  'artifacts/custom-reports'
];

console.log('🧹 Cleaning up test artifacts...');

foldersToClean.forEach(folder => {
  const folderPath = path.join(basePath, folder);
  if (fs.existsSync(folderPath)) {
    try {
      // For logs, add test run separator instead of deleting
      if (folder.includes('logs')) {
        const logFile = path.join(folderPath, 'playwright-test.log');
        if (fs.existsSync(logFile)) {
          // Add separator to existing log
          const separator = `\n${'='.repeat(80)}\n${new Date().toISOString()} - NEW TEST RUN STARTED\n${'='.repeat(80)}\n`;
          fs.appendFileSync(logFile, separator);
        } else {
          // Create new log file with separator
          fs.writeFileSync(logFile, `${'='.repeat(80)}\n${new Date().toISOString()} - NEW TEST RUN STARTED\n${'='.repeat(80)}\n`);
        }
        
        // Clean up old timestamped logs
        const files = fs.readdirSync(folderPath);
        files.forEach(file => {
          if (file.startsWith('test-run-') && file.endsWith('.log')) {
            const filePath = path.join(folderPath, file);
            fs.unlinkSync(filePath);
          }
        });
        console.log(`✓ Cleaned log files in: ${folder}`);
      } else {
        // For other folders, remove everything
        fs.rmSync(folderPath, { recursive: true, force: true });
        console.log(`✓ Deleted folder: ${folder}`);
        
        // Recreate the folder structure
        fs.mkdirSync(folderPath, { recursive: true });
      }
    } catch (error) {
      console.log(`⚠️  Could not clean ${folder}: ${error.message}`);
    }
  }
});

// Clean up any stray files in the root that shouldn't be there
const rootFilesToClean = [
  'test-results',
  'playwright-report'
];

rootFilesToClean.forEach(file => {
  const filePath = path.join(basePath, file);
  if (fs.existsSync(filePath)) {
    fs.rmSync(filePath, { recursive: true, force: true });
    console.log(`✓ Deleted root artifact: ${file}`);
  }
});

console.log('✨ Cleanup complete!');