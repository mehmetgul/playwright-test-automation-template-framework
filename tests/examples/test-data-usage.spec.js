const { test, expect } = require('../../packages/playwright-framework/src/fixtures/custom-fixtures');

test.describe('Test Data Usage Examples', () => {
    test('Using static test data from files', async ({ page, testData }) => {
        // Method 1: Direct access to test data loader
        const endpoints = testData.static.api.endpoints;
        console.log('User endpoint:', endpoints.users.base);
        
        // Method 2: Using helper methods
        const adminEndpoint = testData.getEndpoint('users', 'admin');
        console.log('Admin endpoint:', adminEndpoint);
        
        // Get user persona
        const adminPersona = testData.getPersona('admin');
        console.log('Admin permissions:', adminPersona.permissions);
        
        // Get constants
        const longTimeout = testData.getConstant('timeouts.long');
        console.log('Long timeout:', longTimeout);
        
        // Use in actual test
        await page.goto(testData.getEndpoint('auth', 'login'));
        await page.waitForTimeout(testData.getConstant('timeouts.short'));
    });

    test('Using dynamic test data with factory', async ({ page, testData }) => {
        // Generate random user
        const randomUser = testData.factory.user.generate();
        testData.generated.users.push(randomUser); // Track for cleanup
        
        console.log('Generated user:', randomUser.email);
        
        // Build user with specific attributes
        const adminUser = testData.factory.user.build({
            role: 'admin',
            email: 'admin@test.com'
        });
        
        // Combine static and dynamic data
        const persona = testData.getPersona('admin');
        const userWithPersona = {
            ...adminUser,
            permissions: persona.permissions,
            defaultDashboard: persona.defaultDashboard
        };
        
        console.log('Admin user with persona:', userWithPersona);
    });

    test('Using environment-specific data', async ({ testData }) => {
        // Get environment-specific configuration
        const envData = testData.static.environment;
        console.log('Current environment data:', envData);
        
        // Access API endpoints with environment awareness
        const baseUrl = envData.apiBaseUrl || process.env.API_BASE_URL;
        const userEndpoint = baseUrl + testData.getEndpoint('users', 'base');
        
        console.log('Full user API URL:', userEndpoint);
    });

    test('Complete example: User login test', async ({ page, api, testData }) => {
        // Get test data
        const loginEndpoint = testData.getEndpoint('auth', 'login');
        const adminPersona = testData.getPersona('admin');
        const timeout = testData.getConstant('timeouts.medium');
        
        // Generate test user
        const testUser = testData.factory.user.build({
            role: adminPersona.role,
            password: randomUser.password
        });
        
        // API login
        const loginResponse = await api.post(loginEndpoint, {
            email: testUser.email,
            password: testUser.password
        });
        
        expect(loginResponse.status).toBe(200);
        
        // UI verification
        await page.goto(adminPersona.defaultDashboard);
        
        // Verify menu items from persona
        for (const menuItem of adminPersona.menuItems) {
            await expect(page.locator(`nav >> text="${menuItem}"`))
                .toBeVisible({ timeout });
        }
    });

    test('Using validation constants', async ({ page, testData }) => {
        const validation = testData.static.common.validation;
        
        // Password validation
        await page.goto('/register');
        
        // Test minimum password length
        await page.fill('#password', 'a'.repeat(validation.minPasswordLength - 1));
        await page.click('button[type="submit"]');
        await expect(page.locator('.error')).toContainText('Password too short');
        
        // Test maximum password length
        await page.fill('#password', 'a'.repeat(validation.maxPasswordLength + 1));
        await page.click('button[type="submit"]');
        await expect(page.locator('.error')).toContainText('Password too long');
        
        // Email validation using regex
        const emailRegex = new RegExp(validation.emailRegex);
        const invalidEmail = 'not-an-email';
        expect(emailRegex.test(invalidEmail)).toBe(false);
        
        const validEmail = 'test@example.com';
        expect(emailRegex.test(validEmail)).toBe(true);
    });

    test('List all available test data files', async ({ testData }) => {
        // Useful for debugging - see what test data files are available
        const availableFiles = testData.static.listFiles();
        console.log('Available test data files:');
        availableFiles.forEach(file => console.log(`  - ${file}`));
    });
});