/**
 * UI Interactions: Hover Actions Flow
 * 
 * Business Capability: Mouse hover interactions and dynamic content display
 * Pages Used: HomePage, HoversPage
 * User Journey: Home → Hovers → Hover over elements → Verify dynamic content
 * 
 * Test Case: Testing hover actions and dynamic content verification
 */

const { test, expect } = require('@adp-marketplace/playwright-framework-fixtures');
const { HomePage } = require('../../../src/pageObjects/theInternet/HomePage');
const { HoversPage } = require('../../../src/pageObjects/theInternet/HoversPage');

test.describe('@smoke @interactions Hover Tests', () => {
    let homePage;
    let hoversPage;

    test.beforeEach(async ({ page, config, logger }) => {
        homePage = new HomePage(page, config);
        hoversPage = new HoversPage(page, config);
        
        logger.info('Setting up Hover test');
        await homePage.navigateToHome();
        
        // Navigate to Hovers page
        await homePage.navigateToHoverable();
        
        // Verify page loaded
        const pageLoaded = await hoversPage.verifyPageLoaded();
        expect(pageLoaded, 'Hovers page should load').toBe(true);
        
        logger.info('Hovers page loaded successfully');
    });

    test('@smoke Hover Over User Avatars', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Hover Actions');
        allure.story('User Profile Hover');
        allure.severity('critical');

        await allure.step('Verify initial state - no profiles visible', async () => {
            const visibleProfiles = await hoversPage.getVisibleProfilesCount();
            expect(visibleProfiles).toBe(0);
            
            logger.info('Initial state verified - no profiles visible');
        });

        await allure.step('Hover over first user', async () => {
            await hoversPage.hoverOverUser(1);
            
            const isProfileVisible = await hoversPage.isUserProfileVisible(1);
            expect(isProfileVisible).toBe(true);
            
            const userName = await hoversPage.getUserName(1);
            expect(userName).toBe('user1');
            
            const profileLink = await hoversPage.getProfileLink(1);
            expect(profileLink).toContain('/users/1');
            
            logger.info(`Hovered over user 1: ${userName}`);
            allure.parameter('User', userName);
            allure.parameter('Profile Link', profileLink);
        });

        await allure.step('Hover over second user', async () => {
            await hoversPage.hoverOverUser(2);
            
            const isProfileVisible = await hoversPage.isUserProfileVisible(2);
            expect(isProfileVisible).toBe(true);
            
            const userName = await hoversPage.getUserName(2);
            expect(userName).toBe('user2');
            
            logger.info(`Hovered over user 2: ${userName}`);
        });

        await allure.step('Hover over third user', async () => {
            await hoversPage.hoverOverUser(3);
            
            const isProfileVisible = await hoversPage.isUserProfileVisible(3);
            expect(isProfileVisible).toBe(true);
            
            const userName = await hoversPage.getUserName(3);
            expect(userName).toBe('user3');
            
            logger.info(`Hovered over user 3: ${userName}`);
        });
    });

    test('@regression Multiple Hover Interactions', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Hover Actions');
        allure.story('Sequential Hovers');
        allure.severity('normal');

        await allure.step('Perform sequential hovers', async () => {
            const sequence = [1, 3, 2, 1, 3];
            
            for (let i = 0; i < sequence.length; i++) {
                const userIndex = sequence[i];
                
                await allure.step(`Hover ${i + 1}: User ${userIndex}`, async () => {
                    await hoversPage.hoverOverUser(userIndex);
                    
                    const isVisible = await hoversPage.isUserProfileVisible(userIndex);
                    expect(isVisible).toBe(true);
                    
                    const userName = await hoversPage.getUserName(userIndex);
                    expect(userName).toBe(`user${userIndex}`);
                    
                    logger.info(`Sequence ${i + 1}: Hovered over ${userName}`);
                });
                
                // Move away to reset
                await hoversPage.moveToNeutralPosition();
            }
            
            allure.parameter('Hover Sequence', sequence.join(' → '));
        });
    });

    test('@regression Hover State Persistence', async ({ logger, allure }) => {
        allure.epic('UI Interactions');
        allure.feature('Hover Actions');
        allure.story('State Verification');
        allure.severity('normal');

        await allure.step('Test hover state persistence', async () => {
            // Hover over user 1
            await hoversPage.hoverOverUser(1);
            const isVisible = await hoversPage.isUserProfileVisible(1);
            expect(isVisible).toBe(true);
            
            // Move to neutral position
            await hoversPage.moveToNeutralPosition();
            await hoversPage.page.waitForTimeout(500);
            
            // Check if profile is hidden
            const isHidden = !(await hoversPage.isUserProfileVisible(1));
            expect(isHidden).toBe(true);
            
            logger.info('Hover state persistence verified');
        });

        await allure.step('Test simultaneous hover attempts', async () => {
            // Hover over user 1
            await hoversPage.hoverOverUser(1);
            
            // Immediately hover over user 2
            await hoversPage.hoverOverUser(2);
            
            // Only user 2 profile should be visible
            const user1Visible = await hoversPage.isUserProfileVisible(1);
            const user2Visible = await hoversPage.isUserProfileVisible(2);
            
            expect(user1Visible).toBe(false);
            expect(user2Visible).toBe(true);
            
            logger.info('Simultaneous hover behavior verified');
        });
    });

    test('@performance Hover Performance', async ({ logger, allure, performance }) => {
        allure.epic('UI Interactions');
        allure.feature('Hover Actions');
        allure.story('Performance Testing');
        allure.severity('low');

        if (performance) {
            await allure.step('Measure hover interaction performance', async () => {
                const startTime = Date.now();
                
                // Perform 15 hover operations
                for (let i = 0; i < 5; i++) {
                    await hoversPage.hoverOverUser(1);
                    await hoversPage.hoverOverUser(2);
                    await hoversPage.hoverOverUser(3);
                }
                
                const endTime = Date.now();
                const operationDuration = endTime - startTime;
                
                expect(operationDuration).toBeLessThan(10000); // Should complete within 10 seconds
                
                allure.parameter('15 Hovers Duration (ms)', operationDuration);
                logger.info(`Hover operations completed in ${operationDuration}ms`);
            });

            await allure.step('Collect performance metrics', async () => {
                const metrics = await performance.collectMetrics();
                allure.parameter('Page Load Time (LCP)', `${metrics.webVitals.LCP}ms`);
                
                // Generate performance report
                await performance.generateReport('hover-performance');
            });
        } else {
            logger.info('Performance monitoring not enabled - skipping performance tests');
        }
    });
});