const { BasePage } = require('../common/BasePage');

/**
 * HomePage for the-internet.herokuapp.com
 * Provides navigation to various test scenarios
 */
class HomePage extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        
        // Page selectors
        this.selectors = {
            pageTitle: 'h1',
            welcomeText: 'h2',
            linksList: 'ul li a',
            
            // Test scenario links
            addRemoveElementsLink: 'a[href="/add_remove_elements/"]',
            basicAuthLink: 'a[href="/basic_auth"]',
            checkboxesLink: 'a[href="/checkboxes"]',
            dragAndDropLink: 'a[href="/drag_and_drop"]',
            dynamicControlsLink: 'a[href="/dynamic_controls"]',
            dynamicLoadingLink: 'a[href="/dynamic_loading"]',
            dropdownLink: 'a[href="/dropdown"]',
            formAuthenticationLink: 'a[href="/login"]',
            fileUploadLink: 'a[href="/upload"]',
            hovereableLink: 'a[href="/hovers"]',
            infiniteScrollLink: 'a[href="/infinite_scroll"]',
            inputsLink: 'a[href="/inputs"]',
            javascriptAlertsLink: 'a[href="/javascript_alerts"]',
            keyPressesLink: 'a[href="/key_presses"]',
            multipleWindowsLink: 'a[href="/windows"]',
            notificationMessageLink: 'a[href="/notification_message_rendered"]',
            slowResourcesLink: 'a[href="/slow"]',
            sortableDataTablesLink: 'a[href="/tables"]'
        };
    }

    async navigateToHome() {
        await this.navigation.navigateTo('/', { baseURL: this.config.baseURL });
        await this.ui.waitForPageLoad();
    }

    async getPageTitle() {
        return await this.ui.getElementText(this.selectors.pageTitle);
    }

    async getWelcomeText() {
        return await this.ui.getElementText(this.selectors.welcomeText);
    }

    async getAllAvailableLinks() {
        const links = await this.page.locator(this.selectors.linksList).all();
        const linkData = [];
        
        for (const link of links) {
            const text = await link.textContent();
            const href = await link.getAttribute('href');
            linkData.push({ text: text.trim(), href });
        }
        
        return linkData;
    }

    // Navigation methods to different test scenarios
    async navigateToAddRemoveElements() {
        await this.ui.clickElement(this.selectors.addRemoveElementsLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToBasicAuth() {
        await this.ui.clickElement(this.selectors.basicAuthLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToCheckboxes() {
        await this.ui.clickElement(this.selectors.checkboxesLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToDragAndDrop() {
        await this.ui.clickElement(this.selectors.dragAndDropLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToDynamicControls() {
        await this.ui.clickElement(this.selectors.dynamicControlsLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToDynamicLoading() {
        await this.ui.clickElement(this.selectors.dynamicLoadingLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToDropdown() {
        await this.ui.clickElement(this.selectors.dropdownLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToFormAuthentication() {
        await this.ui.clickElement(this.selectors.formAuthenticationLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToFileUpload() {
        await this.ui.clickElement(this.selectors.fileUploadLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToHoverable() {
        await this.ui.clickElement(this.selectors.hovereableLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToInfiniteScroll() {
        await this.ui.clickElement(this.selectors.infiniteScrollLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToInputs() {
        await this.ui.clickElement(this.selectors.inputsLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToJavaScriptAlerts() {
        await this.ui.clickElement(this.selectors.javascriptAlertsLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToKeyPresses() {
        await this.ui.clickElement(this.selectors.keyPressesLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToMultipleWindows() {
        await this.ui.clickElement(this.selectors.multipleWindowsLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToNotificationMessage() {
        await this.ui.clickElement(this.selectors.notificationMessageLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToSlowResources() {
        await this.ui.clickElement(this.selectors.slowResourcesLink);
        await this.ui.waitForPageLoad();
    }

    async navigateToSortableDataTables() {
        await this.ui.clickElement(this.selectors.sortableDataTablesLink);
        await this.ui.waitForPageLoad();
    }

    async verifyHomePageLoaded() {
        const title = await this.getPageTitle();
        const welcomeText = await this.getWelcomeText();
        
        return {
            isLoaded: title.includes('Welcome to the-internet') && welcomeText.includes('Available Examples'),
            title,
            welcomeText
        };
    }
}

module.exports = { HomePage };