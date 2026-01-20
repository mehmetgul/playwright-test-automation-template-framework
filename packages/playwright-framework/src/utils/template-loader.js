const fs = require('fs');
const path = require('path');
const Mustache = require('mustache');
const { logger } = require('./logger');

/**
 * Template loader utility for managing HTML templates
 */
class TemplateLoader {
    constructor(options = {}) {
        this.templateDir = options.templateDir || path.join(__dirname, '../templates');
        this.cache = new Map();
        this.cacheEnabled = options.cacheEnabled !== false;
    }

    /**
     * Load template from file
     * @param {string} templateName - Template file name (without extension)
     * @returns {string} Template content
     */
    loadTemplate(templateName) {
        const cacheKey = `template_${templateName}`;
        
        // Check cache first
        if (this.cacheEnabled && this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }
        
        const templatePath = path.join(this.templateDir, `${templateName}.html`);
        
        if (!fs.existsSync(templatePath)) {
            throw new Error(`Template not found: ${templatePath}`);
        }
        
        const template = fs.readFileSync(templatePath, 'utf-8');
        
        // Cache the template
        if (this.cacheEnabled) {
            this.cache.set(cacheKey, template);
        }
        
        logger.debug(`Loaded template: ${templateName}`);
        return template;
    }

    /**
     * Render template with data
     * @param {string} templateName - Template file name
     * @param {Object} data - Data to render
     * @returns {string} Rendered HTML
     */
    render(templateName, data) {
        const template = this.loadTemplate(templateName);
        return Mustache.render(template, data);
    }

    /**
     * Clear template cache
     */
    clearCache() {
        this.cache.clear();
        logger.debug('Template cache cleared');
    }

    /**
     * Register custom partials
     * @param {Object} partials - Object with partial name as key and template as value
     */
    registerPartials(partials) {
        Object.entries(partials).forEach(([name, template]) => {
            Mustache.parse(template);
            this.cache.set(`partial_${name}`, template);
        });
    }

    /**
     * Create email template data formatter
     * @param {Object} data - Raw data
     * @returns {Object} Formatted data for email templates
     */
    static formatEmailData(data) {
        return {
            ...data,
            year: new Date().getFullYear(),
            formattedDate: new Date().toLocaleDateString(),
            formattedTime: new Date().toLocaleTimeString()
        };
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} html - HTML to escape
     * @returns {string} Escaped HTML
     */
    static escapeHtml(html) {
        const escapeMap = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
            '/': '&#x2F;'
        };
        
        return String(html).replace(/[&<>"'\/]/g, char => escapeMap[char]);
    }

    /**
     * Create inline CSS from external file
     * @param {string} cssFile - CSS file name
     * @returns {string} Inline CSS content
     */
    inlineCss(cssFile) {
        const cssPath = path.join(this.templateDir, 'css', cssFile);
        
        if (!fs.existsSync(cssPath)) {
            logger.warn(`CSS file not found: ${cssPath}`);
            return '';
        }
        
        return fs.readFileSync(cssPath, 'utf-8');
    }
}

// Singleton instance
const templateLoader = new TemplateLoader();

module.exports = {
    TemplateLoader,
    templateLoader
};