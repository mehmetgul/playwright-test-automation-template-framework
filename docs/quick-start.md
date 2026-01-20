# ⚡ Quick Start Guide

> Get up and running with your first test in under 5 minutes

## Prerequisites

Before you begin, ensure you have:

- **Node.js 16+** installed
- **npm 8+** or **yarn 1.22+**
- **Git** for version control
- A code editor (VS Code recommended)

## 1. Installation

### Clone and Install

```bash
# Clone the framework
git clone <your-repository-url>
cd api-explorer-test-automation

# Install dependencies
npm install
```

### Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your settings
# Add any required API keys or configuration
```

## 2. Configuration

### Enable Features

Create or update `playwright-features.config.js`:

```javascript
module.exports = {
    features: {
        // Core features (always enabled)
        enhancedApi: true,
        networkMocking: true,
        
        // Optional features (enable as needed)
        performance: true,      // Performance monitoring
        visualTesting: false,   // Screenshot comparison
        accessibility: false,  // WCAG compliance
        shadowDom: false       // Shadow DOM support
    }
};
```

### Environment Configuration

The framework uses environment-specific config files in `config/`:
- `config/dev.json` - Development environment
- `config/dit.json` - DIT environment  
- `config/prod.json` - Production environment

Example `config/dev.json`:
```json
{
    "baseURL": "https://your-app.dev.com",
    "timeout": 30000,
    "retries": 2
}
```

## 3. Your First Test

### Create a Simple Test

Create `tests/my-first-test.spec.js`:

```javascript
const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');

test.describe('My First Tests', () => {
    test('Navigate to homepage', async ({ page, config, logger }) => {
        // Log test start
        logger.info('Starting first test');
        
        // Navigate using config
        await page.goto(config.baseURL);
        
        // Basic assertion
        await expect(page).toHaveTitle(/.*/, { timeout: 10000 });
        
        // Log success
        logger.info('First test completed successfully');
    });
    
    test('Test with enhanced features', async ({ 
        page, 
        config, 
        logger, 
        allure,
        performance 
    }) => {
        // Set up Allure reporting
        allure.epic('Getting Started');
        allure.feature('First Tests');
        allure.story('Enhanced Test Example');
        allure.severity('normal');
        
        await allure.step('Navigate to application', async () => {
            await page.goto(config.baseURL);
            logger.info(`Navigated to ${config.baseURL}`);
        });
        
        await allure.step('Verify page loads correctly', async () => {
            // Wait for page to load
            await page.waitForLoadState('networkidle');
            
            // Take screenshot
            const screenshot = await page.screenshot();
            allure.attachment('Homepage Screenshot', screenshot, 'image/png');
            
            // Basic checks
            expect(await page.title()).toBeTruthy();
            logger.info('Page verification completed');
        });
        
        // Performance monitoring (if enabled)
        if (performance) {
            await allure.step('Check performance', async () => {
                const metrics = await performance.collectMetrics();
                allure.parameter('Load Time', `${metrics.webVitals.LCP}ms`);
                
                // Optional assertion
                expect(metrics.webVitals.LCP).toBeLessThan(5000);
                logger.info('Performance check completed');
            });
        }
    });
});
```

## 4. Run Your Tests

### Basic Test Execution

```bash
# Run all tests (includes cleanup)
npm test

# Run specific test file
npm test -- tests/my-first-test.spec.js

# Run with specific tag
npm test -- --grep "@smoke"

# Run in headed mode (visible browser)
npm test -- --headed
```

### Environment-Specific Runs

```bash
# Run against different environments
npm run test:dev      # Development environment
npm run test:staging  # Staging environment  
npm run test:prod     # Production environment
npm run test:all      # All environments

# Run specific browser
npm test -- --project=Chromium
npm test -- --project=Firefox
```

### Tag-Based Test Execution

```bash
# Smoke tests (critical functionality)
npm run smoke-test              # Default environment
npm run smoke-test:dev          # Development
npm run smoke-test:staging      # Staging
npm run smoke-test:prod         # Production

# Regression tests (comprehensive coverage)
npm run regression-test         # Default environment
npm run regression-test:dev     # Development

# Specialized test types
npm run api-test               # API tests only
npm run visual-test            # Visual regression tests
npm run a11y-test             # Accessibility tests

# Custom tag filtering
npm run test:tag "@yourTag"   # Run tests with specific tag
```

### Maintenance Commands

```bash
# Clean up before tests
npm run clean                  # Clean test artifacts
npm run clean:allure          # Clean Allure reports

# Code quality
npm run lint                   # Run ESLint
npm run lint:fix              # Auto-fix ESLint issues
```

## 5. View Results

### HTML Report

```bash
# Open Playwright HTML report
npx playwright show-report
```

### Allure Report (Recommended)

```bash
# Generate Allure report
npm run allure:generate

# Generate and open report
npm run allure:open

# Generate and serve report (auto-opens browser)
npm run allure:serve

# Check Allure setup
npm run allure:check
```

## 6. Next Steps

Congratulations! You now have a working test. Here's what to explore next:

### Learn the Framework
- 📖 [**Test Creation Guide**](./test-creation-guide.md) - Comprehensive test writing guide
- 🔧 [**API Reference**](./api/utilities.md) - Framework utilities
- 🧪 [**Fixtures Guide**](./api/fixtures.md) - Test fixtures documentation

### Advanced Features
- 📈 [**Performance Testing**](./performance.md) - Core Web Vitals monitoring
- 📊 [**Allure Reports**](./allure-reports.md) - Rich test reporting

### Best Practices
- ✅ [**Test Guidelines**](./universal-test-development-checklist.md) - Development checklist
- 🚫 [**Anti-Patterns**](./framework-anti-patterns.md) - Common mistakes to avoid

## Common Issues & Solutions

### Tests Not Running

```bash
# Check Node.js version
node --version  # Should be 16+

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check Playwright browsers
npx playwright install
```

### Environment Issues

```bash
# Verify environment config exists
ls config/
# Should contain dev.json, dit.json, etc.

# Check environment variable
echo $ENV
# Should show current environment (defaults to 'dit')
```

### Report Generation Issues

```bash
# Install Allure command line (if needed)
npm install -g allure-commandline

# Check results exist
ls allure-results/
# Should contain .json files after test run
```

### Feature Not Working

Check feature is enabled in `playwright-features.config.js`:

```javascript
// If performance fixture is null, enable it:
module.exports = {
    features: {
        performance: true  // Enable performance monitoring
    }
};
```

## Debugging Tips

### Use Debug Mode

```bash
# Run with Playwright inspector
PWDEBUG=1 npm test -- tests/my-first-test.spec.js

# Run in headed mode with slow motion
npm test -- --headed --browser=chromium
```

### Add Debugging to Tests

```javascript
test('Debug test', async ({ page }) => {
    await page.goto('https://example.com');
    
    // Pause for manual inspection
    await page.pause();
    
    // Or add console logs
    console.log('Current URL:', page.url());
    console.log('Page title:', await page.title());
});
```

## Getting Help

- 📚 **Documentation**: Check the comprehensive guides in `/docs`
- 🐛 **Issues**: Report problems via GitHub issues
- 💬 **Discussions**: Ask questions in team channels
- 📝 **Examples**: Review test examples in `/tests/examples`

---

**You're all set!** 🎉

Your framework is ready for serious test automation. Start building your test suite and explore the advanced features as you need them.