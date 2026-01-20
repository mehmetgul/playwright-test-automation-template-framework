/**
 * UI Interactions: Dynamic Controls Flow
 * 
 * Business Capability: Dynamic form element manipulation and state management
 * Pages Used: HomePage, DynamicControlsPage
 * User Journey: Home → Dynamic Controls → Checkbox Operations → Input Operations
 * 
 * Test Case: Testing dynamic addition/removal of form elements and state changes
 */

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { DynamicControlsPage } = require('../../../src/pageObjects/theInternet/DynamicControlsPage');

test.describe('@interactions Dynamic Controls Tests', () => {
    let homePage;
    let dynamicControlsPage;

    test.beforeEach(async ({ page, config, logger }) => {
        homePage = new HomePage(page, config);
        dynamicControlsPage = new DynamicControlsPage(page, config);
        
        logger.info('Setting up Dynamic Controls test');
        await homePage.navigateToHome();
        
        // Navigate to Dynamic Controls page
        await homePage.navigateToDynamicControls();
        
        // Verify page loaded
        const pageLoaded = await dynamicControlsPage.verifyPageLoaded();
        expect(pageLoaded, 'Dynamic Controls page should load').toBe(true);
        
        logger.info('Dynamic Controls page loaded successfully');
    });

    test.skip('@skip Checkbox Remove and Add Flow', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Controls');
        allure.story('Checkbox Dynamic Operations');
        allure.severity('critical');

        await allure.step('Verify initial checkbox state', async () => {
            const isPresent = await dynamicControlsPage.isCheckboxPresent();
            expect(isPresent, 'Checkbox should be present initially').toBe(true);
            
            const buttonText = await dynamicControlsPage.getRemoveAddButtonText();
            expect(buttonText).toContain('Remove');
            
            logger.info('Initial checkbox state verified - checkbox present');
            allure.parameter('Initial State', 'Checkbox Present');
        });

        await allure.step('Test checkbox interaction before removal', async () => {
            // Check the checkbox
            await dynamicControlsPage.checkCheckbox();
            const isChecked = await dynamicControlsPage.isCheckboxChecked();
            expect(isChecked, 'Checkbox should be checked').toBe(true);
            
            // Uncheck the checkbox
            await dynamicControlsPage.uncheckCheckbox();
            const isUnchecked = !(await dynamicControlsPage.isCheckboxChecked());
            expect(isUnchecked, 'Checkbox should be unchecked').toBe(true);
            
            logger.info('Checkbox interaction verified before removal');
        });

        await allure.step('Remove checkbox', async () => {
            const removeResult = await dynamicControlsPage.removeCheckbox();
            
            expect(removeResult.removed, 'Checkbox should be removed').toBe(true);
            expect(removeResult.message).toContain('gone');
            
            // Verify button text changed
            const buttonText = await dynamicControlsPage.getRemoveAddButtonText();
            expect(buttonText).toContain('Add');
            
            allure.parameter('Remove Result', 'Success');
            allure.parameter('Message', removeResult.message);
            logger.info(`Checkbox removed successfully: ${removeResult.message}`);
        });

        await allure.step('Verify checkbox is not present', async () => {
            const isPresent = await dynamicControlsPage.isCheckboxPresent();
            expect(isPresent, 'Checkbox should not be present after removal').toBe(false);
            
            logger.info('Confirmed checkbox is not present after removal');
        });

        await allure.step('Add checkbox back', async () => {
            const addResult = await dynamicControlsPage.addCheckbox();
            
            expect(addResult.added, 'Checkbox should be added back').toBe(true);
            expect(addResult.message).toContain('back');
            
            // Verify button text changed back
            const buttonText = await dynamicControlsPage.getRemoveAddButtonText();
            expect(buttonText).toContain('Remove');
            
            allure.parameter('Add Result', 'Success');
            allure.parameter('Message', addResult.message);
            logger.info(`Checkbox added back successfully: ${addResult.message}`);
        });

        await allure.step('Test checkbox functionality after adding back', async () => {
            // Test that the re-added checkbox works
            await dynamicControlsPage.checkCheckbox();
            const isChecked = await dynamicControlsPage.isCheckboxChecked();
            expect(isChecked, 'Re-added checkbox should be functional').toBe(true);
            
            logger.info('Re-added checkbox functionality verified');
        });
    });

    test('@smoke Input Enable and Disable Flow', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Controls');
        allure.story('Input Dynamic State Management');
        allure.severity('critical');

        await allure.step('Verify initial input state', async () => {
            const isEnabled = await dynamicControlsPage.isInputEnabled();
            expect(isEnabled, 'Input should be disabled initially').toBe(false);
            
            const buttonText = await dynamicControlsPage.getEnableDisableButtonText();
            expect(buttonText).toContain('Enable');
            
            logger.info('Initial input state verified - input disabled');
            allure.parameter('Initial State', 'Input Disabled');
        });

        await allure.step('Enable input', async () => {
            const enableResult = await dynamicControlsPage.enableInput();
            
            expect(enableResult.enabled, 'Input should be enabled').toBe(true);
            expect(enableResult.message).toContain('enabled');
            
            // Verify button text changed
            const buttonText = await dynamicControlsPage.getEnableDisableButtonText();
            expect(buttonText).toContain('Disable');
            
            allure.parameter('Enable Result', 'Success');
            allure.parameter('Message', enableResult.message);
            logger.info(`Input enabled successfully: ${enableResult.message}`);
        });

        await allure.step('Test input functionality when enabled', async () => {
            const testText = 'Hello, Dynamic Controls!';
            await dynamicControlsPage.typeInInput(testText);
            
            const inputValue = await dynamicControlsPage.getInputValue();
            expect(inputValue, 'Input should contain typed text').toBe(testText);
            
            allure.parameter('Test Text', testText);
            logger.info(`Input functionality verified with text: ${testText}`);
        });

        await allure.step('Disable input', async () => {
            const disableResult = await dynamicControlsPage.disableInput();
            
            expect(disableResult.disabled, 'Input should be disabled').toBe(true);
            expect(disableResult.message).toContain('disabled');
            
            // Verify button text changed back
            const buttonText = await dynamicControlsPage.getEnableDisableButtonText();
            expect(buttonText).toContain('Enable');
            
            allure.parameter('Disable Result', 'Success');
            allure.parameter('Message', disableResult.message);
            logger.info(`Input disabled successfully: ${disableResult.message}`);
        });

        await allure.step('Verify input is not functional when disabled', async () => {
            const isEnabled = await dynamicControlsPage.isInputEnabled();
            expect(isEnabled, 'Input should be disabled').toBe(false);
            
            // Input should retain its value even when disabled
            const inputValue = await dynamicControlsPage.getInputValue();
            expect(inputValue, 'Input should retain value when disabled').toBe('Hello, Dynamic Controls!');
            
            logger.info('Confirmed input is disabled but retains value');
        });
    });

    test('@smoke @regression Multiple Enable/Disable Cycles', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Controls');
        allure.story('Multiple State Change Cycles');
        allure.severity('normal');

        const cycles = 3;
        
        await allure.step(`Perform ${cycles} enable/disable cycles`, async () => {
            for (let i = 1; i <= cycles; i++) {
                await allure.step(`Cycle ${i}: Enable input`, async () => {
                    const enableResult = await dynamicControlsPage.enableInput();
                    expect(enableResult.enabled).toBe(true);
                    
                    // Type different text each cycle
                    const testText = `Cycle ${i} test text`;
                    await dynamicControlsPage.typeInInput(testText);
                    
                    const inputValue = await dynamicControlsPage.getInputValue();
                    expect(inputValue).toBe(testText);
                    
                    logger.info(`Cycle ${i}: Input enabled and text entered successfully`);
                });

                await allure.step(`Cycle ${i}: Disable input`, async () => {
                    const disableResult = await dynamicControlsPage.disableInput();
                    expect(disableResult.disabled).toBe(true);
                    
                    logger.info(`Cycle ${i}: Input disabled successfully`);
                });
            }
            
            allure.parameter('Total Cycles', cycles);
            logger.info(`Completed ${cycles} enable/disable cycles successfully`);
        });
    });

    test.skip('@skip Checkbox and Input Combined Operations', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Controls');
        allure.story('Combined Checkbox and Input Operations');
        allure.severity('normal');

        await allure.step('Perform combined operations sequence', async () => {
            // 1. Check checkbox and enable input
            await dynamicControlsPage.checkCheckbox();
            const enableResult = await dynamicControlsPage.enableInput();
            
            expect(await dynamicControlsPage.isCheckboxChecked()).toBe(true);
            expect(enableResult.enabled).toBe(true);
            
            // 2. Type in input while checkbox is checked
            await dynamicControlsPage.typeInInput('Checkbox checked, input enabled');
            const inputValue1 = await dynamicControlsPage.getInputValue();
            expect(inputValue1).toBe('Checkbox checked, input enabled');
            
            // 3. Remove checkbox while input is enabled
            const removeResult = await dynamicControlsPage.removeCheckbox();
            expect(removeResult.removed).toBe(true);
            
            // Input should still be enabled
            expect(await dynamicControlsPage.isInputEnabled()).toBe(true);
            
            // 4. Disable input while checkbox is removed
            const disableResult = await dynamicControlsPage.disableInput();
            expect(disableResult.disabled).toBe(true);
            
            // 5. Add checkbox back while input is disabled
            const addResult = await dynamicControlsPage.addCheckbox();
            expect(addResult.added).toBe(true);
            
            // Input should still be disabled
            expect(await dynamicControlsPage.isInputEnabled()).toBe(false);
            
            logger.info('Combined operations sequence completed successfully');
            allure.parameter('Operations', 'Check → Enable → Type → Remove → Disable → Add');
        });
    });

    test.skip('@skip Dynamic Controls Performance', async ({ logger, allure, performance }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Controls');
        allure.story('Performance Testing');
        allure.severity('low');

        if (performance) {
            await allure.step('Measure checkbox operation performance', async () => {
                const startTime = Date.now();
                
                // Remove and add checkbox
                await dynamicControlsPage.removeCheckbox();
                await dynamicControlsPage.addCheckbox();
                
                const endTime = Date.now();
                const operationDuration = endTime - startTime;
                
                expect(operationDuration).toBeLessThan(15000); // Should complete within 15 seconds
                
                allure.parameter('Checkbox Operation Duration (ms)', operationDuration);
                logger.info(`Checkbox operations completed in ${operationDuration}ms`);
            });

            await allure.step('Measure input operation performance', async () => {
                const startTime = Date.now();
                
                // Enable and disable input
                await dynamicControlsPage.enableInput();
                await dynamicControlsPage.disableInput();
                
                const endTime = Date.now();
                const operationDuration = endTime - startTime;
                
                expect(operationDuration).toBeLessThan(15000); // Should complete within 15 seconds
                
                allure.parameter('Input Operation Duration (ms)', operationDuration);
                logger.info(`Input operations completed in ${operationDuration}ms`);
            });

            await allure.step('Collect performance metrics', async () => {
                const metrics = await performance.collectMetrics();
                allure.parameter('Page Load Time (LCP)', `${metrics.webVitals.LCP}ms`);
                
                // Generate performance report
                await performance.generateReport('dynamic-controls-performance');
            });
        } else {
            logger.info('Performance monitoring not enabled - skipping performance tests');
        }
    });
});