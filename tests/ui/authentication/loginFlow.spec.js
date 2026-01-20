/**
 * Authentication: Form Login Flow
 * 
 * Business Capability: User authentication and session management
 * Pages Used: HomePage, LoginPage
 * User Journey: Home → Login → Secure Area → Logout
 * 
 * Test Case: Comprehensive form authentication testing including positive and negative scenarios
 */

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { LoginPage } = require('../../../src/pageObjects/theInternet/LoginPage');
const { getTheInternetCredentials, getInvalidCredentials } = require('../../../src/utils/credentials');

test.describe('@smoke @authentication Login Flow Tests', () => {
    let homePage;
    let loginPage;

    test.beforeEach(async ({ page, config, logger }) => {
        homePage = new HomePage(page, config);
        loginPage = new LoginPage(page, config);
        
        logger.info('Navigating to The Internet homepage');
        await homePage.navigateToHome();
        
        // Verify homepage loaded
        const homeVerification = await homePage.verifyHomePageLoaded();
        expect(homeVerification.isLoaded, 'Homepage should load successfully').toBe(true);
        
        logger.info('Navigating to login page');
        await homePage.navigateToFormAuthentication();
        
        // Verify login page loaded
        const loginPageLoaded = await loginPage.verifyLoginPageLoaded();
        expect(loginPageLoaded, 'Login page should load successfully').toBe(true);
    });

    test('@smoke Valid Login - Complete Flow', async ({ logger, allure }) => {
        allure.epic('Authentication');
        allure.feature('Form Login');
        allure.story('Valid Credentials Login');
        allure.severity('critical');

        await allure.step('Verify login page elements', async () => {
            const pageTitle = await loginPage.getPageTitle();
            const subHeading = await loginPage.getSubHeading();
            
            expect(pageTitle).toContain('Login Page');
            expect(subHeading).toContain('This is where you can log into the secure area');
            
            logger.info('Login page verified with correct title and instructions');
        });

        await allure.step('Perform login with valid credentials', async () => {
            const loginResult = await loginPage.loginWithValidCredentials();
            
            expect(loginResult.success, 'Login should be successful').toBe(true);
            expect(loginResult.message).toContain('You logged into a secure area!');
            
            logger.info('Successfully logged in with valid credentials');
            allure.parameter('Username', 'tomsmith');
            allure.parameter('Login Status', 'Success');
        });

        await allure.step('Verify user is logged in', async () => {
            const isLoggedIn = await loginPage.isLoggedIn();
            expect(isLoggedIn, 'User should be logged in').toBe(true);
            
            // Take screenshot of secure area
            const screenshot = await loginPage.page.screenshot();
            allure.attachment('Secure Area Screenshot', screenshot, 'image/png');
            
            logger.info('User successfully authenticated and in secure area');
        });

        await allure.step('Perform logout', async () => {
            const logoutResult = await loginPage.logout();
            
            expect(logoutResult.success, 'Logout should be successful').toBe(true);
            expect(logoutResult.message).toContain('You logged out of the secure area!');
            
            logger.info('Successfully logged out');
        });

        await allure.step('Verify user is logged out', async () => {
            const isLoggedIn = await loginPage.isLoggedIn();
            expect(isLoggedIn, 'User should be logged out').toBe(false);
            
            const loginPageLoaded = await loginPage.verifyLoginPageLoaded();
            expect(loginPageLoaded, 'Should return to login page').toBe(true);
            
            logger.info('User successfully logged out and returned to login page');
        });
    });

    test('@regression Invalid Login - Wrong Credentials', async ({ logger, allure }) => {
        allure.epic('Authentication');
        allure.feature('Form Login');
        allure.story('Invalid Credentials');
        allure.severity('normal');

        // Get invalid credentials and mix with valid ones for comprehensive testing
        const baseInvalidCredentials = getInvalidCredentials();
        const validCreds = getTheInternetCredentials();
        const wrongCreds = getTheInternetWrongCredentials();
        
        const invalidCredentials = [
            ...baseInvalidCredentials,
            { username: validCreds.username, wrongCreds.password, description: 'Valid username, invalid password' },
            { username: 'wronguser', password: validCreds.password, description: 'Invalid username, valid password' },
            { username: validCreds.username, wrongCreds.password, description: 'Valid username, empty password' },
            { username: '', password: validCreds.password, description: 'Empty username, valid password' }
        ];

        for (const credential of invalidCredentials) {
            await allure.step(`Test login with: ${credential.description}`, async () => {
                logger.info(`Testing login with: ${credential.description}`);
                
                // Clear form first
                await loginPage.clearLoginForm();
                
                const loginResult = await loginPage.loginWithInvalidCredentials(
                    credential.username, 
                    credential.password
                );
                
                expect(loginResult.success, `Login should fail for: ${credential.description}`).toBe(false);
                expect(loginResult.message).toMatch(/Your (username|password) is invalid!/);
                
                // Verify still on login page
                const isLoggedIn = await loginPage.isLoggedIn();
                expect(isLoggedIn, 'User should not be logged in').toBe(false);
                
                allure.parameter('Test Case', credential.description);
                allure.parameter('Username', credential.username || '[empty]');
                allure.parameter('Password', credential.password || '[empty]');
                allure.parameter('Result', 'Failed as expected');
                
                logger.info(`Login correctly failed for: ${credential.description}`);
            });
        }
    });

    test('@regression Login Form Validation', async ({ logger, allure }) => {
        allure.epic('Authentication');
        allure.feature('Form Login');
        allure.story('Form Field Validation');
        allure.severity('normal');

        await allure.step('Test username field functionality', async () => {
            await loginPage.enterUsername('testuser');
            await loginPage.enterPassword('testpass');
            
            // Clear username and try to login
            await loginPage.clearLoginForm();
            await loginPage.enterPassword('testpass');
            
            const loginResult = await loginPage.login('', 'testpass');
            expect(loginResult.success).toBe(false);
            
            logger.info('Username field validation working correctly');
        });

        await allure.step('Test password field functionality', async () => {
            await loginPage.clearLoginForm();
            await loginPage.enterUsername('testuser');
            
            const loginResult = await loginPage.login('testuser', '');
            expect(loginResult.success).toBe(false);
            
            logger.info('Password field validation working correctly');
        });

        await allure.step('Verify form can be cleared and reused', async () => {
            await loginPage.clearLoginForm();
            
            // Enter valid credentials after clearing
            const loginResult = await loginPage.loginWithValidCredentials();
            expect(loginResult.success).toBe(true);
            
            // Logout for cleanup
            await loginPage.logout();
            
            logger.info('Form clearing and reuse functionality verified');
        });
    });

    test('@performance Login Performance', async ({ logger, allure, performance }) => {
        allure.epic('Authentication');
        allure.feature('Form Login');
        allure.story('Login Performance');
        allure.severity('normal');

        if (performance) {
            await allure.step('Measure login performance', async () => {
                const startTime = Date.now();
                
                const loginResult = await loginPage.loginWithValidCredentials();
                expect(loginResult.success).toBe(true);
                
                const endTime = Date.now();
                const loginDuration = endTime - startTime;
                
                // Performance assertions
                expect(loginDuration).toBeLessThan(5000); // Login should complete within 5 seconds
                
                allure.parameter('Login Duration (ms)', loginDuration);
                logger.info(`Login completed in ${loginDuration}ms`);
                
                // Collect performance metrics
                const metrics = await performance.collectMetrics();
                allure.parameter('Page Load Time (LCP)', `${metrics.webVitals.LCP}ms`);
                
                // Cleanup
                await loginPage.logout();
            });
        } else {
            await allure.step('Performance monitoring not enabled - running basic login test', async () => {
                const loginResult = await loginPage.loginWithValidCredentials();
                expect(loginResult.success).toBe(true);
                await loginPage.logout();
                logger.info('Basic login test completed (performance monitoring disabled)');
            });
        }
    });
});