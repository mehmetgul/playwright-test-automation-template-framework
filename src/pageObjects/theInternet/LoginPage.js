const { BasePage } = require('../common/BasePage');
const { getTheInternetCredentials } = require('../../utils/credentials');

/**
 * LoginPage for form authentication scenario
 * Tests login functionality with username/password
 */
class LoginPage extends BasePage {
    constructor(page, config) {
        super(page);
        this.config = config;
        
        this.selectors = {
            pageTitle: 'h2',
            subHeading: 'h4.subheader',
            usernameInput: '#username',
            passwordInput: '#password',
            loginButton: 'button[type="submit"]',
            logoutButton: 'a[href="/logout"]',
            flashMessage: '#flash',
            flashMessageText: '#flash',
            successMessage: '.flash.success',
            errorMessage: '.flash.error'
        };
    }

    async verifyLoginPageLoaded() {
        await this.ui.waitForElement(this.selectors.pageTitle);
        const title = await this.ui.getElementText(this.selectors.pageTitle);
        return title.includes('Login Page');
    }

    async getPageTitle() {
        return await this.ui.getElementText(this.selectors.pageTitle);
    }

    async getSubHeading() {
        return await this.ui.getElementText(this.selectors.subHeading);
    }

    async enterUsername(username) {
        await this.ui.fillInput(this.selectors.usernameInput, username);
    }

    async enterPassword(password) {
        await this.ui.fillInput(this.selectors.passwordInput, password);
    }

    async clickLoginButton() {
        await this.ui.clickElement(this.selectors.loginButton);
        await this.ui.waitForPageLoad();
    }

    async clickLogoutButton() {
        await this.ui.clickElement(this.selectors.logoutButton);
        await this.ui.waitForPageLoad();
    }

    async getFlashMessage() {
        if (await this.ui.elementExists(this.selectors.flashMessage)) {
            return await this.ui.getElementText(this.selectors.flashMessage);
        }
        return null;
    }

    async isSuccessMessageDisplayed() {
        return await this.ui.elementExists(this.selectors.successMessage);
    }

    async isErrorMessageDisplayed() {
        return await this.ui.elementExists(this.selectors.errorMessage);
    }

    async login(username, password) {
        await this.enterUsername(username);
        await this.enterPassword(password);
        await this.clickLoginButton();
        
        // Wait for either success or error message
        await this.page.waitForSelector(this.selectors.flashMessage, { timeout: 5000 });
        
        return {
            success: await this.isSuccessMessageDisplayed(),
            message: await this.getFlashMessage()
        };
    }

    async loginWithValidCredentials() {
        const credentials = getTheInternetCredentials();
        return await this.login(credentials.username, credentials.password);
    }

    async loginWithInvalidCredentials(username , password) {
        return await this.login(username, password);
    }

    async isLoggedIn() {
        return await this.ui.elementExists(this.selectors.logoutButton);
    }

    async logout() {
        if (await this.isLoggedIn()) {
            await this.clickLogoutButton();
            return {
                success: await this.verifyLoginPageLoaded(),
                message: await this.getFlashMessage()
            };
        }
        return { success: false, message: 'User was not logged in' };
    }

    async clearLoginForm() {
        await this.page.fill(this.selectors.usernameInput, '');
        await this.page.fill(this.selectors.passwordInput, '');
    }
}

module.exports = { LoginPage };