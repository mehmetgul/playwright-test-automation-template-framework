const { UIInteractions } = require('./ui-interactions');
const { logger } = require('./logger');

/**
 * Navigation utilities for handling common navigation patterns
 */
class NavigationUtils {
    constructor(page) {
        this.page = page;
        this.ui = new UIInteractions(page);
        this.timeout = 30000; // Default timeout
    }

    /**
     * Navigate to a URL with retry logic
     * @param {string} url - URL to navigate to (defaults to baseURL)
     * @param {Object} options - Navigation options
     */
    async navigateTo(url = '/', options = {}) {
        const { 
            timeout = this.timeout, 
            waitUntil = 'networkidle',
            retries = 3 
        } = options;
        
        let lastError;
        for (let i = 0; i < retries; i++) {
            try {
                logger.info(`Navigating to: ${url} (attempt ${i + 1}/${retries})`);
                await this.page.goto(url, { timeout, waitUntil });
                return;
            } catch (error) {
                lastError = error;
                logger.warn(`Navigation failed (attempt ${i + 1}/${retries}):`, error.message);
                if (i < retries - 1) {
                    await this.page.waitForTimeout(1000 * (i + 1)); // Exponential backoff
                }
            }
        }
        throw lastError;
    }

    /**
     * Navigate using menu items
     * @param {Array<string>} menuPath - Path of menu items to click
     * @param {Object} options - Navigation options
     */
    async navigateByMenu(menuPath, options = {}) {
        const { delay = 500 } = options;
        
        for (const menuItem of menuPath) {
            logger.info(`Clicking menu item: ${menuItem}`);
            await this.ui.clickElement(`text="${menuItem}"`);
            await this.page.waitForTimeout(delay);
        }
        
        await this.ui.waitForPageLoad();
    }

    /**
     * Navigate using breadcrumb
     * @param {string} breadcrumbItem - Breadcrumb item to click
     */
    async navigateByBreadcrumb(breadcrumbItem) {
        const selector = `nav[aria-label="breadcrumb"] >> text="${breadcrumbItem}"`;
        await this.ui.clickElement(selector);
        await this.ui.waitForPageLoad();
    }

    /**
     * Check if navigation item is active
     * @param {string} navItem - Navigation item text
     */
    async isNavItemActive(navItem) {
        const activeSelectors = [
            `nav >> .active >> text="${navItem}"`,
            `nav >> [aria-current="page"] >> text="${navItem}"`,
            `nav >> .selected >> text="${navItem}"`
        ];
        
        for (const selector of activeSelectors) {
            if (await this.ui.elementExists(selector, { timeout: 1000 })) {
                return true;
            }
        }
        return false;
    }

    /**
     * Get current breadcrumb path
     */
    async getBreadcrumbPath() {
        const breadcrumbs = await this.page.$$eval(
            'nav[aria-label="breadcrumb"] a, nav[aria-label="breadcrumb"] span',
            elements => elements.map(el => el.textContent.trim())
        );
        return breadcrumbs;
    }

    /**
     * Navigate to home page
     */
    async navigateToHome() {
        const homeSelectors = [
            'a[href="/"]',
            'a[aria-label="Home"]',
            '.logo',
            'text="Home"'
        ];
        
        for (const selector of homeSelectors) {
            if (await this.ui.elementExists(selector, { timeout: 1000 })) {
                await this.ui.clickElement(selector);
                await this.ui.waitForPageLoad();
                return;
            }
        }
        
        // Fallback to root URL
        await this.navigateTo('/');
    }

    /**
     * Open navigation drawer/menu
     */
    async openNavigationMenu() {
        const menuSelectors = [
            'button[aria-label*="menu"]',
            '.menu-toggle',
            '.hamburger',
            '[data-testid="menu-button"]'
        ];
        
        for (const selector of menuSelectors) {
            if (await this.ui.elementExists(selector, { timeout: 1000 })) {
                await this.ui.clickElement(selector);
                await this.page.waitForTimeout(300); // Wait for animation
                return;
            }
        }
        
        logger.warn('Navigation menu button not found');
    }

    /**
     * Close navigation drawer/menu
     */
    async closeNavigationMenu() {
        const closeSelectors = [
            'button[aria-label*="close"]',
            '.menu-close',
            '.overlay',
            '[data-testid="menu-close"]'
        ];
        
        for (const selector of closeSelectors) {
            if (await this.ui.elementExists(selector, { timeout: 1000 })) {
                await this.ui.clickElement(selector);
                await this.page.waitForTimeout(300); // Wait for animation
                return;
            }
        }
        
        // Try ESC key as fallback
        await this.ui.pressKey('Escape');
    }

    /**
     * Navigate using keyboard
     * @param {Array<string>} keys - Sequence of keys to press
     */
    async navigateByKeyboard(keys) {
        for (const key of keys) {
            await this.ui.pressKey(key);
            await this.page.waitForTimeout(100);
        }
    }

    /**
     * Get all navigation links
     * @param {string} navSelector - Navigation container selector
     */
    async getNavigationLinks(navSelector = 'nav') {
        return await this.page.$$eval(
            `${navSelector} a`,
            links => links.map(link => ({
                text: link.textContent.trim(),
                href: link.href,
                isActive: link.classList.contains('active') || 
                         link.getAttribute('aria-current') === 'page'
            }))
        );
    }

    /**
     * Navigate to previous/next item (for wizards, carousels, etc.)
     * @param {string} direction - 'next' or 'previous'
     */
    async navigateStep(direction = 'next') {
        const selectors = {
            next: ['button:has-text("Next")', '[aria-label="Next"]', '.next-button'],
            previous: ['button:has-text("Previous")', '[aria-label="Previous"]', '.prev-button']
        };
        
        const buttons = selectors[direction] || selectors.next;
        
        for (const selector of buttons) {
            if (await this.ui.elementExists(selector)) {
                await this.ui.clickElement(selector);
                await this.page.waitForTimeout(300); // Wait for transition
                return;
            }
        }
        
        logger.warn(`${direction} button not found`);
    }

    /**
     * Check if can navigate forward/backward
     */
    async canNavigate(direction = 'next') {
        const selectors = {
            next: ['button:has-text("Next")', '[aria-label="Next"]'],
            previous: ['button:has-text("Previous")', '[aria-label="Previous"]']
        };
        
        const buttons = selectors[direction] || selectors.next;
        
        for (const selector of buttons) {
            if (await this.ui.elementExists(selector)) {
                return await this.ui.isElementEnabled(selector);
            }
        }
        
        return false;
    }
}

module.exports = { NavigationUtils };