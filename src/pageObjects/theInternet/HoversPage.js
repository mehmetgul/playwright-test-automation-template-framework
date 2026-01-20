const { BasePage } = require('../common/BasePage');

/**
 * HoversPage for testing hover interactions
 * Tests mouse hover functionality and dynamic content display
 */
class HoversPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        
        this.selectors = {
            pageTitle: 'h3:has-text("Hovers")',
            userFigure: (index) => `.figure:nth-of-type(${index})`,
            userImage: (index) => `.figure:nth-of-type(${index}) img`,
            userCaption: (index) => `.figure:nth-of-type(${index}) .figcaption`,
            userName: (index) => `.figure:nth-of-type(${index}) .figcaption h5`,
            profileLink: (index) => `.figure:nth-of-type(${index}) .figcaption a`,
            pageContent: '.example'
        };
    }

    async verifyPageLoaded() {
        await this.ui.waitForElement(this.selectors.pageTitle);
        const title = await this.ui.getElementText(this.selectors.pageTitle);
        return title.includes('Hovers');
    }

    async hoverOverUser(userIndex) {
        const imageSelector = this.selectors.userImage(userIndex);
        await this.page.hover(imageSelector);
        // Small delay to ensure hover effect is applied
        await this.page.waitForTimeout(100);
    }

    async isUserProfileVisible(userIndex) {
        const captionSelector = this.selectors.userCaption(userIndex);
        try {
            const caption = await this.page.locator(captionSelector);
            return await caption.isVisible();
        } catch {
            return false;
        }
    }

    async getUserName(userIndex) {
        const nameSelector = this.selectors.userName(userIndex);
        if (await this.isUserProfileVisible(userIndex)) {
            const nameText = await this.ui.getElementText(nameSelector);
            return nameText.replace('name: ', '');
        }
        return null;
    }

    async getProfileLink(userIndex) {
        const linkSelector = this.selectors.profileLink(userIndex);
        if (await this.isUserProfileVisible(userIndex)) {
            return await this.page.locator(linkSelector).getAttribute('href');
        }
        return null;
    }

    async clickViewProfile(userIndex) {
        const linkSelector = this.selectors.profileLink(userIndex);
        if (await this.isUserProfileVisible(userIndex)) {
            await this.ui.clickElement(linkSelector);
            return true;
        }
        return false;
    }

    async getVisibleProfilesCount() {
        let count = 0;
        for (let i = 1; i <= 3; i++) {
            if (await this.isUserProfileVisible(i)) {
                count++;
            }
        }
        return count;
    }

    async moveToNeutralPosition() {
        // Move to page title to reset hover state
        await this.page.hover(this.selectors.pageTitle);
        await this.page.waitForTimeout(100);
    }

    async getAllUserImages() {
        const images = [];
        for (let i = 1; i <= 3; i++) {
            const imageSelector = this.selectors.userImage(i);
            const src = await this.page.locator(imageSelector).getAttribute('src');
            const alt = await this.page.locator(imageSelector).getAttribute('alt');
            images.push({ index: i, src, alt });
        }
        return images;
    }
}

module.exports = { HoversPage };