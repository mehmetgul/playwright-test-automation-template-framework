/**
 * User Journeys: Complete User Journey
 * 
 * Business Capability: End-to-end user experience across multiple test scenarios
 * Pages Used: HomePage, LoginPage, DynamicControlsPage, AddRemoveElementsPage
 * User Journey: Home → Navigation → Authentication → Dynamic Controls → Element Management → Performance
 * 
 * Test Case: Comprehensive user journey testing multiple framework features
 */

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { LoginPage } = require('../../../src/pageObjects/theInternet/LoginPage');
const { DynamicControlsPage } = require('../../../src/pageObjects/theInternet/DynamicControlsPage');
const { DropdownPage } = require('../../../src/pageObjects/theInternet/DropdownPage');
const { AddRemoveElementsPage } = require('../../../src/pageObjects/theInternet/AddRemoveElementsPage');

test.describe('@smoke @journeys Complete User Journey Tests', () => {
    let homePage;
    let loginPage;
    let dynamicControlsPage;
    let addRemovePage;
    let dropdownPage;

    test.beforeEach(async ({ page, config, logger }) => {
        // Initialize all page objects
        homePage = new HomePage(page, config);
        loginPage = new LoginPage(page, config);
        dynamicControlsPage = new DynamicControlsPage(page, config);
        addRemovePage = new AddRemoveElementsPage(page, config);
        dropdownPage = new DropdownPage(page, config);
        
        logger.info('Starting complete user journey test');
        await homePage.navigateToHome();
        
        // Verify homepage is loaded
        const homeVerification = await homePage.verifyHomePageLoaded();
        expect(homeVerification.isLoaded, 'Homepage should load successfully').toBe(true);
        
        logger.info(`Homepage loaded: ${homeVerification.title}`);
    });

    test('@smoke @regression Complete Framework Feature Journey', async ({ logger, allure, performance, testData }) => {
        allure.epic('User Journeys');
        allure.feature('Complete Journey');
        allure.story('End-to-End Framework Testing');
        allure.severity('critical');

        await allure.step('Phase 1: Homepage Exploration and Navigation', async () => {
            // Get all available test links
            const availableLinks = await homePage.getAllAvailableLinks();
            expect(availableLinks.length).toBeGreaterThan(20); // Should have many test scenarios
            
            allure.parameter('Available Test Scenarios', availableLinks.length);
            
            // Log some interesting test scenarios
            const interestingScenarios = availableLinks.filter(link => 
                link.text.includes('Authentication') || 
                link.text.includes('Dynamic') || 
                link.text.includes('Add/Remove')
            );
            
            logger.info(`Found ${availableLinks.length} test scenarios, including ${interestingScenarios.length} target scenarios`);
            
            // Take homepage screenshot
            const homepageScreenshot = await homePage.page.screenshot();
            allure.attachment('Homepage Overview', homepageScreenshot, 'image/png');
        });

        await allure.step('Phase 2: Authentication Flow', async () => {
            // Navigate to login page
            await homePage.navigateToFormAuthentication();
            const loginPageLoaded = await loginPage.verifyLoginPageLoaded();
            expect(loginPageLoaded, 'Login page should load').toBe(true);
            
            // Test invalid login first
            const invalidResult = await loginPage.loginWithInvalidCredentials(testuser, wrongpass);
            expect(invalidResult.success, 'Invalid login should fail').toBe(false);
            expect(invalidResult.message).toContain('invalid');
            
            // Clear and perform valid login
            await loginPage.clearLoginForm();
            const validResult = await loginPage.loginWithValidCredentials();
            expect(validResult.success, 'Valid login should succeed').toBe(true);
            expect(validResult.message).toContain('logged into a secure area');
            
            allure.parameter('Authentication Status', 'Success');
            logger.info('Authentication flow completed successfully');
            
            // Take authenticated screenshot
            const authenticatedScreenshot = await loginPage.page.screenshot();
            allure.attachment('Authenticated State', authenticatedScreenshot, 'image/png');
            
            // Logout to continue journey
            await loginPage.logout();
        });

        await allure.step('Phase 3: Form Controls Interaction', async () => {
            // Test Dropdown functionality
            await homePage.navigateToHome();
            await homePage.navigateToDropdown();
            
            const dropdownLoaded = await dropdownPage.verifyPageLoaded();
            expect(dropdownLoaded, 'Dropdown page should load').toBe(true);
            
            // Test dropdown operations
            const options = await dropdownPage.getAllOptions();
            expect(options.length).toBeGreaterThan(1);
            
            await dropdownPage.selectOption('Option 1');
            let selected = await dropdownPage.getSelectedOption();
            expect(selected).toBe('Option 1');
            
            await dropdownPage.selectOption('Option 2');
            selected = await dropdownPage.getSelectedOption();
            expect(selected).toBe('Option 2');
            
            // Test Dynamic Controls input (working part)
            await homePage.navigateToHome();
            await homePage.navigateToDynamicControls();
            
            const dcPageLoaded = await dynamicControlsPage.verifyPageLoaded();
            expect(dcPageLoaded, 'Dynamic Controls page should load').toBe(true);
            
            // Test input operations only
            const enableResult = await dynamicControlsPage.enableInput();
            expect(enableResult.enabled, 'Input should be enableable').toBe(true);
            
            if (testData) {
                const dynamicText = testData.factory.user.generate().firstName + ' Dynamic Test';
                await dynamicControlsPage.typeInInput(dynamicText);
                
                const inputValue = await dynamicControlsPage.getInputValue();
                expect(inputValue, 'Input should accept dynamic test data').toBe(dynamicText);
                
                allure.parameter('Dynamic Test Data', dynamicText);
            } else {
                await dynamicControlsPage.typeInInput('Journey Test Input');
            }
            
            const disableResult = await dynamicControlsPage.disableInput();
            expect(disableResult.disabled, 'Input should be disableable').toBe(true);
            
            allure.parameter('Form Controls Status', 'All operations successful');
            logger.info('Form controls interaction completed successfully');
        });

        await allure.step('Phase 4: Element Management', async () => {
            // Navigate to Add/Remove Elements
            await homePage.navigateToHome();
            await homePage.navigateToAddRemoveElements();
            
            const arePageLoaded = await addRemovePage.verifyPageLoaded();
            expect(arePageLoaded, 'Add/Remove Elements page should load').toBe(true);
            
            // Perform element management operations
            const elementsToAdd = 3;
            const addResults = await addRemovePage.addMultipleElements(elementsToAdd);
            
            addResults.forEach((result, index) => {
                expect(result.added, `Element ${index + 1} should be added`).toBe(true);
            });
            
            const elementCount = await addRemovePage.getDeleteButtonsCount();
            expect(elementCount, `Should have ${elementsToAdd} elements`).toBe(elementsToAdd);
            
            // Test element removal
            const removeAllResult = await addRemovePage.removeAllElements();
            expect(removeAllResult.allRemoved, 'All elements should be removable').toBe(true);
            expect(removeAllResult.finalCount, 'Should end with no elements').toBe(0);
            
            allure.parameter('Elements Added', elementsToAdd);
            allure.parameter('Elements Removed', elementsToAdd);
            allure.parameter('Element Management Status', 'Success');
            
            logger.info(`Element management completed: added and removed ${elementsToAdd} elements`);
        });

        await allure.step('Phase 5: Performance Analysis', async () => {
            if (performance) {
                // Collect performance metrics for the journey
                const metrics = await performance.collectMetrics();
                
                expect(metrics.webVitals.LCP).toBeLessThan(5000); // Reasonable for test site
                
                allure.parameter('Journey LCP', `${metrics.webVitals.LCP}ms`);
                allure.parameter('Journey FCP', `${metrics.webVitals.FCP}ms`);
                allure.parameter('Journey CLS', metrics.webVitals.CLS);
                
                // Generate comprehensive performance report
                await performance.generateReport('complete-user-journey-performance');
                
                logger.info(`Performance metrics collected: LCP=${metrics.webVitals.LCP}ms, FCP=${metrics.webVitals.FCP}ms`);
            } else {
                logger.info('Performance monitoring not enabled for this journey');
                allure.parameter('Performance Monitoring', 'Disabled');
            }
        });

        await allure.step('Phase 6: Journey Completion and Verification', async () => {
            // Return to homepage to complete the journey
            await homePage.navigateToHome();
            const finalVerification = await homePage.verifyHomePageLoaded();
            expect(finalVerification.isLoaded, 'Should successfully return to homepage').toBe(true);
            
            // Take final screenshot
            const journeyCompleteScreenshot = await homePage.page.screenshot();
            allure.attachment('Journey Complete - Back to Homepage', journeyCompleteScreenshot, 'image/png');
            
            allure.parameter('Journey Status', 'Complete');
            allure.parameter('Total Phases', 6);
            allure.parameter('Final Location', 'Homepage');
            
            logger.info('Complete user journey finished successfully - all phases completed');
        });
    });

    test('@regression Multi-Feature Integration Test', async ({ logger, allure }) => {
        allure.epic('User Journeys');
        allure.feature('Multi-Feature Integration');
        allure.story('Feature Interaction Testing');
        allure.severity('normal');

        await allure.step('Test feature combinations and interactions', async () => {
            // Test 1: Authentication state persistence across navigation
            await homePage.navigateToFormAuthentication();
            const loginResult = await loginPage.loginWithValidCredentials();
            expect(loginResult.success).toBe(true);
            
            // Navigate to other pages while authenticated
            await homePage.navigateToHome();
            await homePage.navigateToDynamicControls();
            
            // Verify we can still access features (page loads successfully)
            const dcLoaded = await dynamicControlsPage.verifyPageLoaded();
            expect(dcLoaded, 'Should access dynamic controls while authenticated').toBe(true);
            
            // Test dynamic controls functionality while authenticated
            const enableResult = await dynamicControlsPage.enableInput();
            expect(enableResult.enabled, 'Features should work while authenticated').toBe(true);
            
            await dynamicControlsPage.typeInInput('Authenticated session test');
            const inputValue = await dynamicControlsPage.getInputValue();
            expect(inputValue).toBe('Authenticated session test');
            
            // Navigate to element management while authenticated
            await homePage.navigateToHome();
            await homePage.navigateToAddRemoveElements();
            
            const areLoaded = await addRemovePage.verifyPageLoaded();
            expect(areLoaded, 'Should access element management while authenticated').toBe(true);
            
            // Test element operations while authenticated
            const addResult = await addRemovePage.addAndVerifyElement();
            expect(addResult.elementAdded, 'Element operations should work while authenticated').toBe(true);
            
            // Clean up
            await addRemovePage.removeAndVerifyElement();
            
            allure.parameter('Integration Test', 'Authentication + Dynamic Controls + Element Management');
            logger.info('Multi-feature integration test completed successfully');
        });
    });

    test('@performance End-to-End Performance Journey', async ({ logger, allure, performance }) => {
        allure.epic('User Journeys');
        allure.feature('Performance Journey');
        allure.story('End-to-End Performance Testing');
        allure.severity('normal');

        if (performance) {
            const journeySteps = [];

            await allure.step('Measure navigation performance', async () => {
                const startTime = Date.now();
                
                // Navigate through multiple pages and measure each step
                await homePage.navigateToFormAuthentication();
                const loginNavTime = Date.now() - startTime;
                journeySteps.push({ step: 'Login Navigation', duration: loginNavTime });
                
                const authStartTime = Date.now();
                await loginPage.loginWithValidCredentials();
                const authTime = Date.now() - authStartTime;
                journeySteps.push({ step: 'Authentication', duration: authTime });
                
                const dcNavStartTime = Date.now();
                await homePage.navigateToHome();
                await homePage.navigateToDynamicControls();
                const dcNavTime = Date.now() - dcNavStartTime;
                journeySteps.push({ step: 'Dynamic Controls Navigation', duration: dcNavTime });
                
                const dcOpStartTime = Date.now();
                await dynamicControlsPage.enableInput();
                await dynamicControlsPage.typeInInput('Performance test');
                const dcOpTime = Date.now() - dcOpStartTime;
                journeySteps.push({ step: 'Dynamic Controls Operations', duration: dcOpTime });
                
                // Log all step timings
                journeySteps.forEach(step => {
                    allure.parameter(`${step.step} Duration (ms)`, step.duration);
                    logger.info(`${step.step}: ${step.duration}ms`);
                });
                
                const totalJourneyTime = journeySteps.reduce((sum, step) => sum + step.duration, 0);
                allure.parameter('Total Journey Time (ms)', totalJourneyTime);
                
                // Performance assertions
                expect(totalJourneyTime).toBeLessThan(20000); // Total journey should complete within 20 seconds
                
                logger.info(`Complete performance journey completed in ${totalJourneyTime}ms`);
            });

            await allure.step('Generate comprehensive performance report', async () => {
                const metrics = await performance.collectMetrics();
                
                // Create performance summary
                const performanceSummary = {
                    webVitals: metrics.webVitals,
                    journeySteps: journeySteps,
                    totalSteps: journeySteps.length,
                    averageStepTime: journeySteps.reduce((sum, step) => sum + step.duration, 0) / journeySteps.length
                };
                
                allure.parameter('Performance Summary', JSON.stringify(performanceSummary, null, 2));
                
                // Generate detailed performance report
                await performance.generateReport('end-to-end-performance-journey');
                
                logger.info('Comprehensive performance analysis completed');
            });
        } else {
            await allure.step('Performance monitoring disabled - run basic journey', async () => {
                // Run a basic version without performance monitoring
                await homePage.navigateToFormAuthentication();
                await loginPage.loginWithValidCredentials();
                await homePage.navigateToHome();
                await homePage.navigateToDynamicControls();
                await dynamicControlsPage.enableInput();
                
                logger.info('Basic performance journey completed (monitoring disabled)');
                allure.parameter('Performance Monitoring', 'Disabled - Basic journey completed');
            });
        }
    });
});