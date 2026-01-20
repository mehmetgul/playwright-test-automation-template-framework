const { injectAxe, checkA11y, getViolations, reportViolations } = require('@axe-core/playwright');
const { logger } = require('./logger');
const { ValidationError } = require('./errors');
const { templateLoader } = require('./template-loader');
const fs = require('fs');
const path = require('path');

/**
 * Accessibility testing utility using axe-core
 */
class AccessibilityTester {
    constructor(options = {}) {
        this.options = {
            runOnly: options.runOnly || ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
            reporter: options.reporter || 'v2',
            detailedReport: options.detailedReport !== false,
            outputDir: options.outputDir || 'artifacts/accessibility',
            ...options
        };
        
        // Ensure output directory exists
        if (!fs.existsSync(this.options.outputDir)) {
            fs.mkdirSync(this.options.outputDir, { recursive: true });
        }
    }

    /**
     * Inject axe-core into the page
     * @param {Page} page - Playwright page
     */
    async injectAxe(page) {
        await injectAxe(page);
        logger.info('Axe-core injected into page');
    }

    /**
     * Run accessibility checks on the entire page
     * @param {Page} page - Playwright page
     * @param {Object} options - Check options
     */
    async checkPage(page, options = {}) {
        const checkOptions = {
            ...this.options,
            ...options
        };

        try {
            // Inject axe if not already injected
            await this.injectAxe(page);
            
            // Run accessibility checks
            const results = await checkA11y(page, null, {
                axeOptions: {
                    runOnly: checkOptions.runOnly,
                    reporter: checkOptions.reporter
                }
            });
            
            return this.processResults(results, page.url());
        } catch (error) {
            logger.error('Accessibility check failed:', error);
            throw error;
        }
    }

    /**
     * Run accessibility checks on a specific element
     * @param {Page} page - Playwright page
     * @param {string} selector - Element selector
     * @param {Object} options - Check options
     */
    async checkElement(page, selector, options = {}) {
        const checkOptions = {
            ...this.options,
            ...options
        };

        try {
            // Inject axe if not already injected
            await this.injectAxe(page);
            
            // Run accessibility checks on element
            const results = await checkA11y(page, selector, {
                axeOptions: {
                    runOnly: checkOptions.runOnly,
                    reporter: checkOptions.reporter
                }
            });
            
            return this.processResults(results, `${page.url()} - Element: ${selector}`);
        } catch (error) {
            logger.error('Accessibility check failed:', error);
            throw error;
        }
    }

    /**
     * Get accessibility violations
     * @param {Page} page - Playwright page
     * @param {string} selector - Optional element selector
     */
    async getViolations(page, selector = null) {
        try {
            // Inject axe if not already injected
            await this.injectAxe(page);
            
            const violations = await getViolations(page, selector, {
                runOnly: this.options.runOnly
            });
            
            return violations;
        } catch (error) {
            logger.error('Failed to get violations:', error);
            throw error;
        }
    }

    /**
     * Process accessibility results
     * @param {Object} results - Axe results
     * @param {string} context - Context information
     */
    processResults(results, context) {
        const violations = results?.violations || [];
        const passes = results?.passes || [];
        const incomplete = results?.incomplete || [];
        const inapplicable = results?.inapplicable || [];
        
        const summary = {
            context,
            timestamp: new Date().toISOString(),
            violations: violations.length,
            passes: passes.length,
            incomplete: incomplete.length,
            inapplicable: inapplicable.length,
            violationDetails: violations.map(v => this.formatViolation(v))
        };
        
        // Log summary
        logger.info(`Accessibility check completed for ${context}`);
        logger.info(`Violations: ${summary.violations}, Passes: ${summary.passes}`);
        
        if (violations.length > 0) {
            logger.warn(`Found ${violations.length} accessibility violations`);
            violations.forEach(violation => {
                logger.warn(`- ${violation.id}: ${violation.description}`);
            });
        }
        
        return summary;
    }

    /**
     * Format a single violation for reporting
     * @param {Object} violation - Violation object
     */
    formatViolation(violation) {
        return {
            id: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            helpUrl: violation.helpUrl,
            tags: violation.tags,
            nodes: violation.nodes.map(node => ({
                html: node.html,
                target: node.target,
                impact: node.impact,
                failureSummary: node.failureSummary
            }))
        };
    }

    /**
     * Generate HTML report
     * @param {Array} results - Array of test results
     * @param {string} reportName - Report file name
     */
    async generateHTMLReport(results, reportName = 'accessibility-report') {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const fileName = `${reportName}-${timestamp}.html`;
        const filePath = path.join(this.options.outputDir, fileName);
        
        const html = this.createHTMLReport(results);
        fs.writeFileSync(filePath, html);
        
        logger.info(`Accessibility report generated: ${filePath}`);
        return filePath;
    }

    /**
     * Create HTML report content
     * @param {Array} results - Array of test results
     */
    createHTMLReport(results) {
        const totalViolations = results.reduce((sum, r) => sum + r.violations, 0);
        const totalPasses = results.reduce((sum, r) => sum + r.passes, 0);
        const totalIncomplete = results.reduce((sum, r) => sum + r.incomplete, 0);
        
        // Prepare data for template
        const templateData = {
            generatedDate: new Date().toLocaleString(),
            totalViolations,
            totalPasses,
            totalIncomplete,
            results: results.map(result => ({
                context: result.context,
                noViolations: result.violationDetails.length === 0,
                violationDetails: result.violationDetails.map(violation => ({
                    ...violation,
                    impactUpper: violation.impact.toUpperCase(),
                    nodeCount: violation.nodes.length,
                    nodes: violation.nodes.map(node => ({
                        ...node,
                        targetPath: node.target.join(' > '),
                        html: this.escapeHtml(node.html)
                    }))
                }))
            }))
        };
        
        return templateLoader.render('accessibility-report', templateData);
    }

    /**
     * Escape HTML for safe display
     * @param {string} html - HTML to escape
     */
    escapeHtml(html) {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    }

    /**
     * Assert no accessibility violations
     * @param {Array} violations - Violations array
     * @param {Object} options - Assert options
     */
    assertNoViolations(violations, options = {}) {
        const { allowedViolations = [], allowedImpacts = [] } = options;
        
        // Filter out allowed violations
        const filteredViolations = violations.filter(v => 
            !allowedViolations.includes(v.id) &&
            !allowedImpacts.includes(v.impact)
        );
        
        if (filteredViolations.length > 0) {
            const violationSummary = filteredViolations.map(v => 
                `- ${v.id} (${v.impact}): ${v.description}`
            ).join('\n');
            
            throw new ValidationError(
                `Found ${filteredViolations.length} accessibility violations:\n${violationSummary}`
            );
        }
    }

    /**
     * Create accessibility testing fixture
     * @param {Page} page - Playwright page
     */
    static async createFixture(page, options = {}) {
        const tester = new AccessibilityTester(options);
        await tester.injectAxe(page);
        
        return {
            checkPage: (opts) => tester.checkPage(page, opts),
            checkElement: (selector, opts) => tester.checkElement(page, selector, opts),
            getViolations: (selector) => tester.getViolations(page, selector),
            assertNoViolations: (violations, opts) => tester.assertNoViolations(violations, opts),
            generateReport: (results, name) => tester.generateHTMLReport(results, name)
        };
    }
}

/**
 * Accessibility testing rules configuration
 */
const A11yRules = {
    // WCAG 2.0 Level A
    WCAG2A: ['wcag2a'],
    // WCAG 2.0 Level AA
    WCAG2AA: ['wcag2a', 'wcag2aa'],
    // WCAG 2.1 Level A
    WCAG21A: ['wcag21a'],
    // WCAG 2.1 Level AA
    WCAG21AA: ['wcag21a', 'wcag21aa'],
    // Section 508
    SECTION508: ['section508'],
    // Best practices
    BEST_PRACTICES: ['best-practice'],
    // All rules
    ALL: null
};

/**
 * Common accessibility issues to check
 */
const CommonA11yChecks = {
    // Check for missing alt text
    checkAltText: async (page) => {
        const imagesWithoutAlt = await page.$$eval('img:not([alt])', imgs => imgs.length);
        return {
            passed: imagesWithoutAlt === 0,
            message: `Found ${imagesWithoutAlt} images without alt text`
        };
    },
    
    // Check for proper heading hierarchy
    checkHeadingHierarchy: async (page) => {
        const headings = await page.$$eval('h1, h2, h3, h4, h5, h6', elements => 
            elements.map(el => ({
                level: parseInt(el.tagName[1]),
                text: el.textContent.trim()
            }))
        );
        
        let isValid = true;
        let previousLevel = 0;
        
        for (const heading of headings) {
            if (heading.level - previousLevel > 1) {
                isValid = false;
                break;
            }
            previousLevel = heading.level;
        }
        
        return {
            passed: isValid,
            message: isValid ? 'Heading hierarchy is valid' : 'Invalid heading hierarchy detected'
        };
    },
    
    // Check for form labels
    checkFormLabels: async (page) => {
        const inputsWithoutLabels = await page.$$eval(
            'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea',
            elements => elements.filter(el => {
                const id = el.id;
                const hasAriaLabel = el.hasAttribute('aria-label');
                const hasAriaLabelledBy = el.hasAttribute('aria-labelledby');
                const hasLabel = id && document.querySelector(`label[for="${id}"]`);
                
                return !hasLabel && !hasAriaLabel && !hasAriaLabelledBy;
            }).length
        );
        
        return {
            passed: inputsWithoutLabels === 0,
            message: `Found ${inputsWithoutLabels} form inputs without labels`
        };
    }
};

module.exports = {
    AccessibilityTester,
    A11yRules,
    CommonA11yChecks
};