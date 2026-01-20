/**
 * UI Interactions: Add/Remove Elements Flow
 * 
 * Business Capability: Dynamic DOM manipulation and element lifecycle management
 * Pages Used: HomePage, AddRemoveElementsPage
 * User Journey: Home → Add/Remove Elements → Add Elements → Remove Elements → Verify State
 * 
 * Test Case: Testing dynamic element creation, deletion, and state management
 */

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { AddRemoveElementsPage } = require('../../../src/pageObjects/theInternet/AddRemoveElementsPage');

test.describe('@smoke @interactions Add/Remove Elements Tests', () => {
    let homePage;
    let addRemovePage;

    test.beforeEach(async ({ page, config, logger }) => {
        homePage = new HomePage(page, config);
        addRemovePage = new AddRemoveElementsPage(page, config);
        
        logger.info('Setting up Add/Remove Elements test');
        await homePage.navigateToHome();
        
        // Navigate to Add/Remove Elements page
        await homePage.navigateToAddRemoveElements();
        
        // Verify page loaded
        const pageLoaded = await addRemovePage.verifyPageLoaded();
        expect(pageLoaded, 'Add/Remove Elements page should load').toBe(true);
        
        logger.info('Add/Remove Elements page loaded successfully');
    });

    test('@smoke Single Element Add and Remove', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Elements');
        allure.story('Single Element Operations');
        allure.severity('critical');

        await allure.step('Verify initial state - no delete buttons', async () => {
            const initialCount = await addRemovePage.getDeleteButtonsCount();
            expect(initialCount, 'Should start with no delete buttons').toBe(0);
            
            const addButtonText = await addRemovePage.getAddButtonText();
            expect(addButtonText).toContain('Add Element');
            
            logger.info('Initial state verified - no elements present');
            allure.parameter('Initial Count', initialCount);
        });

        await allure.step('Add single element', async () => {
            const addResult = await addRemovePage.addAndVerifyElement();
            
            expect(addResult.elementAdded, 'Element should be added successfully').toBe(true);
            expect(addResult.afterCount, 'Should have 1 element after adding').toBe(1);
            expect(addResult.difference, 'Should increase count by 1').toBe(1);
            
            allure.parameter('Before Count', addResult.beforeCount);
            allure.parameter('After Count', addResult.afterCount);
            allure.parameter('Difference', addResult.difference);
            
            logger.info(`Element added successfully. Count: ${addResult.beforeCount} → ${addResult.afterCount}`);
        });

        await allure.step('Verify delete button properties', async () => {
            const deleteButtonsText = await addRemovePage.getDeleteButtonsText();
            expect(deleteButtonsText).toHaveLength(1);
            expect(deleteButtonsText[0]).toContain('Delete');
            
            logger.info(`Delete button created with text: "${deleteButtonsText[0]}"`);
        });

        await allure.step('Remove single element', async () => {
            const removeResult = await addRemovePage.removeAndVerifyElement();
            
            expect(removeResult.elementRemoved, 'Element should be removed successfully').toBe(true);
            expect(removeResult.afterCount, 'Should have 0 elements after removing').toBe(0);
            expect(removeResult.difference, 'Should decrease count by 1').toBe(1);
            
            allure.parameter('Before Count', removeResult.beforeCount);
            allure.parameter('After Count', removeResult.afterCount);
            allure.parameter('Difference', removeResult.difference);
            
            logger.info(`Element removed successfully. Count: ${removeResult.beforeCount} → ${removeResult.afterCount}`);
        });

        await allure.step('Verify final state - back to initial', async () => {
            const finalCount = await addRemovePage.getDeleteButtonsCount();
            expect(finalCount, 'Should return to initial state with no elements').toBe(0);
            
            logger.info('Successfully returned to initial state');
        });
    });

    test('@smoke Multiple Elements Add and Remove', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Elements');
        allure.story('Multiple Element Operations');
        allure.severity('critical');

        const numberOfElements = 5;

        await allure.step(`Add ${numberOfElements} elements sequentially`, async () => {
            const addResults = await addRemovePage.addMultipleElements(numberOfElements);
            
            // Verify each addition was successful
            addResults.forEach((result, index) => {
                expect(result.added, `Element ${index + 1} should be added successfully`).toBe(true);
                expect(result.afterCount, `After adding element ${index + 1}`).toBe(index + 1);
            });
            
            const finalCount = await addRemovePage.getDeleteButtonsCount();
            expect(finalCount, `Should have ${numberOfElements} elements`).toBe(numberOfElements);
            
            allure.parameter('Elements Added', numberOfElements);
            allure.parameter('Final Count', finalCount);
            
            logger.info(`Successfully added ${numberOfElements} elements`);
        });

        await allure.step('Verify all delete buttons are present and functional', async () => {
            const deleteButtonsText = await addRemovePage.getDeleteButtonsText();
            expect(deleteButtonsText).toHaveLength(numberOfElements);
            
            // All buttons should say "Delete"
            deleteButtonsText.forEach((text, index) => {
                expect(text, `Delete button ${index + 1} should have correct text`).toContain('Delete');
            });
            
            logger.info(`All ${numberOfElements} delete buttons verified`);
        });

        await allure.step(`Remove ${numberOfElements} elements sequentially`, async () => {
            const removeResults = await addRemovePage.removeMultipleElements(numberOfElements);
            
            // Verify each removal was successful
            removeResults.forEach((result, index) => {
                expect(result.removed, `Element ${index + 1} should be removed successfully`).toBe(true);
                expect(result.afterCount, `After removing element ${index + 1}`).toBe(numberOfElements - (index + 1));
            });
            
            const finalCount = await addRemovePage.getDeleteButtonsCount();
            expect(finalCount, 'Should have no elements remaining').toBe(0);
            
            allure.parameter('Elements Removed', numberOfElements);
            allure.parameter('Final Count', finalCount);
            
            logger.info(`Successfully removed all ${numberOfElements} elements`);
        });
    });

    test('@regression Add/Remove Cycles', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Elements');
        allure.story('Add/Remove Cycles');
        allure.severity('normal');

        const cycles = 3;

        await allure.step(`Perform ${cycles} add/remove cycles`, async () => {
            const cycleResults = await addRemovePage.performAddRemoveCycle(cycles);
            
            expect(cycleResults.allCyclesSuccessful, 'All cycles should be successful').toBe(true);
            expect(cycleResults.finalElementCount, 'Should end with no elements').toBe(0);
            
            // Verify each cycle individually
            cycleResults.results.forEach((result, index) => {
                expect(result.cycleSuccessful, `Cycle ${index + 1} should be successful`).toBe(true);
                expect(result.add.elementAdded, `Cycle ${index + 1} add should succeed`).toBe(true);
                expect(result.remove.elementRemoved, `Cycle ${index + 1} remove should succeed`).toBe(true);
            });
            
            allure.parameter('Total Cycles', cycles);
            allure.parameter('Successful Cycles', cycleResults.results.filter(r => r.cycleSuccessful).length);
            allure.parameter('Final Element Count', cycleResults.finalElementCount);
            
            logger.info(`Successfully completed ${cycles} add/remove cycles`);
        });
    });

    test('@regression Remove All Elements Function', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Elements');
        allure.story('Bulk Remove Operations');
        allure.severity('normal');

        const elementsToAdd = 7;

        await allure.step(`Add ${elementsToAdd} elements for bulk removal test`, async () => {
            await addRemovePage.addMultipleElements(elementsToAdd);
            
            const count = await addRemovePage.getDeleteButtonsCount();
            expect(count).toBe(elementsToAdd);
            
            logger.info(`Added ${elementsToAdd} elements for bulk removal test`);
        });

        await allure.step('Remove all elements at once', async () => {
            const removeAllResult = await addRemovePage.removeAllElements();
            
            expect(removeAllResult.allRemoved, 'All elements should be removed').toBe(true);
            expect(removeAllResult.initialCount, 'Initial count should match added elements').toBe(elementsToAdd);
            expect(removeAllResult.finalCount, 'Final count should be zero').toBe(0);
            
            // Verify each individual removal
            removeAllResult.results.forEach((result, index) => {
                expect(result.removed, `Remove operation ${index + 1} should succeed`).toBe(true);
            });
            
            allure.parameter('Initial Count', removeAllResult.initialCount);
            allure.parameter('Final Count', removeAllResult.finalCount);
            allure.parameter('Removal Operations', removeAllResult.results.length);
            
            logger.info(`Successfully removed all ${elementsToAdd} elements`);
        });
    });

    test('@regression Edge Cases - Remove Without Elements', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Elements');
        allure.story('Edge Case Handling');
        allure.severity('low');

        await allure.step('Attempt to remove element when none exist', async () => {
            const initialCount = await addRemovePage.getDeleteButtonsCount();
            expect(initialCount, 'Should start with no elements').toBe(0);
            
            const removeResult = await addRemovePage.removeAndVerifyElement();
            
            expect(removeResult.elementRemoved, 'Remove should fail when no elements exist').toBe(false);
            expect(removeResult.reason, 'Should provide reason for failure').toBe('No elements to remove');
            expect(removeResult.beforeCount, 'Before count should be 0').toBe(0);
            expect(removeResult.afterCount, 'After count should remain 0').toBe(0);
            
            allure.parameter('Remove Result', 'Failed as expected');
            allure.parameter('Reason', removeResult.reason);
            
            logger.info('Edge case handled correctly - cannot remove when no elements exist');
        });

        await allure.step('Add element after failed removal attempt', async () => {
            const addResult = await addRemovePage.addAndVerifyElement();
            
            expect(addResult.elementAdded, 'Should be able to add element after failed removal').toBe(true);
            expect(addResult.afterCount, 'Should have 1 element').toBe(1);
            
            logger.info('Successfully added element after failed removal attempt');
        });

        await allure.step('Clean up - remove the added element', async () => {
            const removeResult = await addRemovePage.removeAndVerifyElement();
            expect(removeResult.elementRemoved, 'Should successfully remove the element').toBe(true);
            
            logger.info('Cleanup completed successfully');
        });
    });

    test('@performance Element Operations Performance', async ({ logger, allure, performance }) => {
        allure.epic('UI Interactions');
        allure.feature('Dynamic Elements');
        allure.story('Performance Testing');
        allure.severity('low');

        if (performance) {
            await allure.step('Measure bulk element operations performance', async () => {
                const elementCount = 10;
                const startTime = Date.now();
                
                // Add multiple elements
                await addRemovePage.addMultipleElements(elementCount);
                
                const addEndTime = Date.now();
                const addDuration = addEndTime - startTime;
                
                // Remove all elements
                await addRemovePage.removeAllElements();
                
                const removeEndTime = Date.now();
                const removeDuration = removeEndTime - addEndTime;
                const totalDuration = removeEndTime - startTime;
                
                // Performance assertions
                expect(addDuration).toBeLessThan(5000); // Add operations should complete within 5 seconds
                expect(removeDuration).toBeLessThan(5000); // Remove operations should complete within 5 seconds
                expect(totalDuration).toBeLessThan(10000); // Total should complete within 10 seconds
                
                allure.parameter('Elements Processed', elementCount);
                allure.parameter('Add Duration (ms)', addDuration);
                allure.parameter('Remove Duration (ms)', removeDuration);
                allure.parameter('Total Duration (ms)', totalDuration);
                
                logger.info(`Performance test completed: ${elementCount} elements in ${totalDuration}ms`);
            });

            await allure.step('Collect performance metrics', async () => {
                const metrics = await performance.collectMetrics();
                allure.parameter('Page Load Time (LCP)', `${metrics.webVitals.LCP}ms`);
                
                // Generate performance report
                await performance.generateReport('add-remove-elements-performance');
            });
        } else {
            logger.info('Performance monitoring not enabled - skipping performance tests');
        }
    });
});