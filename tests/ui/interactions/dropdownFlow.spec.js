/**
 * UI Interactions: Dropdown Selection Flow
 * 
 * Business Capability: Form element interaction and state verification
 * Pages Used: HomePage, DropdownPage
 * User Journey: Home → Dropdown → Select Options → Verify Selection
 * 
 * Test Case: Testing dropdown selection and option verification
 */

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { DropdownPage } = require('../../../src/pageObjects/theInternet/DropdownPage');

test.describe('@smoke @interactions Dropdown Tests', () => {
    let homePage;
    let dropdownPage;

    test.beforeEach(async ({ page, config, logger }) => {
        homePage = new HomePage(page, config);
        dropdownPage = new DropdownPage(page, config);
        
        logger.info('Setting up Dropdown test');
        await homePage.navigateToHome();
        
        // Navigate to Dropdown page
        await homePage.navigateToDropdown();
        
        // Verify page loaded
        const pageLoaded = await dropdownPage.verifyPageLoaded();
        expect(pageLoaded, 'Dropdown page should load').toBe(true);
        
        logger.info('Dropdown page loaded successfully');
    });

    test('@smoke Dropdown Selection Flow', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dropdown Controls');
        allure.story('Dropdown Selection');
        allure.severity('critical');

        await allure.step('Verify initial dropdown state', async () => {
            const defaultOption = await dropdownPage.getSelectedOption();
            expect(defaultOption).toBe('Please select an option');
            
            const isEnabled = await dropdownPage.isDropdownEnabled();
            expect(isEnabled, 'Dropdown should be enabled').toBe(true);
            
            logger.info('Initial dropdown state verified');
            allure.parameter('Default Option', defaultOption);
        });

        await allure.step('Get all available options', async () => {
            const options = await dropdownPage.getAllOptions();
            expect(options.length).toBeGreaterThan(0);
            
            logger.info(`Found ${options.length} options in dropdown`);
            allure.parameter('Available Options', options.join(', '));
        });

        await allure.step('Select Option 1', async () => {
            await dropdownPage.selectOption('Option 1');
            const selectedOption = await dropdownPage.getSelectedOption();
            
            expect(selectedOption).toBe('Option 1');
            
            allure.parameter('Selected', 'Option 1');
            logger.info('Successfully selected Option 1');
        });

        await allure.step('Select Option 2', async () => {
            await dropdownPage.selectOption('Option 2');
            const selectedOption = await dropdownPage.getSelectedOption();
            
            expect(selectedOption).toBe('Option 2');
            
            allure.parameter('Selected', 'Option 2');
            logger.info('Successfully selected Option 2');
        });

        await allure.step('Select option by value', async () => {
            await dropdownPage.selectOptionByValue('1');
            const selectedOption = await dropdownPage.getSelectedOption();
            
            expect(selectedOption).toBe('Option 1');
            
            allure.parameter('Selected by Value', '1');
            logger.info('Successfully selected option by value');
        });
    });

    test('@regression Multiple Dropdown Selections', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dropdown Controls');
        allure.story('Multiple Selections');
        allure.severity('normal');

        const optionsToTest = ['Option 1', 'Option 2', 'Option 1'];
        
        await allure.step('Perform multiple selections', async () => {
            for (let i = 0; i < optionsToTest.length; i++) {
                await allure.step(`Selection ${i + 1}: ${optionsToTest[i]}`, async () => {
                    await dropdownPage.selectOption(optionsToTest[i]);
                    const selectedOption = await dropdownPage.getSelectedOption();
                    
                    expect(selectedOption).toBe(optionsToTest[i]);
                    
                    logger.info(`Cycle ${i + 1}: Selected ${optionsToTest[i]}`);
                });
            }
            
            allure.parameter('Total Selections', optionsToTest.length);
        });
    });

    test('@regression Dropdown State Verification', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dropdown Controls');
        allure.story('State Verification');
        allure.severity('normal');

        await allure.step('Verify dropdown properties', async () => {
            const isEnabled = await dropdownPage.isDropdownEnabled();
            expect(isEnabled).toBe(true);
            
            const isVisible = await dropdownPage.isDropdownVisible();
            expect(isVisible).toBe(true);
            
            const options = await dropdownPage.getAllOptions();
            expect(options).toContain('Option 1');
            expect(options).toContain('Option 2');
            
            logger.info('Dropdown properties verified successfully');
            allure.parameter('Enabled', isEnabled);
            allure.parameter('Visible', isVisible);
            allure.parameter('Options Count', options.length);
        });

        await allure.step('Test invalid selection handling', async () => {
            const currentSelection = await dropdownPage.getSelectedOption();
            
            // Try to select non-existent option
            const result = await dropdownPage.selectOption('Invalid Option');
            expect(result).toBe(false);
            
            // Verify selection hasn't changed
            const afterSelection = await dropdownPage.getSelectedOption();
            expect(afterSelection).toBe(currentSelection);
            
            logger.info('Invalid selection handled correctly');
        });
    });

    test('@performance Dropdown Performance', async ({ logger, allure, performance }) => {
        allure.epic('UI Interactions');
        allure.feature('Dropdown Controls');
        allure.story('Performance Testing');
        allure.severity('low');

        if (performance) {
            await allure.step('Measure dropdown selection performance', async () => {
                const startTime = Date.now();
                
                // Perform multiple selections
                for (let i = 0; i < 10; i++) {
                    const option = i % 2 === 0 ? 'Option 1' : 'Option 2';
                    await dropdownPage.selectOption(option);
                }
                
                const endTime = Date.now();
                const operationDuration = endTime - startTime;
                
                expect(operationDuration).toBeLessThan(5000); // Should complete within 5 seconds
                
                allure.parameter('10 Selections Duration (ms)', operationDuration);
                logger.info(`Dropdown operations completed in ${operationDuration}ms`);
            });

            await allure.step('Collect performance metrics', async () => {
                const metrics = await performance.collectMetrics();
                allure.parameter('Page Load Time (LCP)', `${metrics.webVitals.LCP}ms`);
                
                // Generate performance report
                await performance.generateReport('dropdown-performance');
            });
        } else {
            logger.info('Performance monitoring not enabled - skipping performance tests');
        }
    });
});