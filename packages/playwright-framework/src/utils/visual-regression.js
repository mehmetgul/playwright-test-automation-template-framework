const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');
const pixelmatch = require('pixelmatch');
const { logger } = require('./logger');
const { ValidationError } = require('./errors');

/**
 * Visual regression testing utility
 */
class VisualRegression {
    constructor(options = {}) {
        this.baselineDir = options.baselineDir || 'visual-regression/baseline';
        this.actualDir = options.actualDir || 'visual-regression/actual';
        this.diffDir = options.diffDir || 'visual-regression/diff';
        this.threshold = options.threshold || 0.1; // 0.1% difference threshold
        this.includeAA = options.includeAA !== false; // Include anti-aliasing
        
        // Ensure directories exist
        this.ensureDirectories();
    }

    /**
     * Ensure visual regression directories exist
     */
    ensureDirectories() {
        [this.baselineDir, this.actualDir, this.diffDir].forEach(dir => {
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
        });
    }

    /**
     * Get file path for screenshot
     * @param {string} name - Screenshot name
     * @param {string} type - Type of screenshot (baseline, actual, diff)
     */
    getFilePath(name, type) {
        const dirs = {
            baseline: this.baselineDir,
            actual: this.actualDir,
            diff: this.diffDir
        };
        
        return path.join(dirs[type], `${name}.png`);
    }

    /**
     * Take and compare screenshot
     * @param {Page} page - Playwright page
     * @param {string} name - Screenshot name
     * @param {Object} options - Screenshot options
     */
    async compareScreenshot(page, name, options = {}) {
        const {
            fullPage = true,
            clip = null,
            mask = [],
            animations = 'disabled',
            updateBaseline = false,
            threshold = this.threshold,
            failOnMissing = true
        } = options;

        // Disable animations for consistent screenshots
        if (animations === 'disabled') {
            await page.addStyleTag({
                content: `
                    *, *::before, *::after {
                        animation-duration: 0s !important;
                        animation-delay: 0s !important;
                        transition-duration: 0s !important;
                        transition-delay: 0s !important;
                    }
                `
            });
        }

        const actualPath = this.getFilePath(name, 'actual');
        const baselinePath = this.getFilePath(name, 'baseline');
        const diffPath = this.getFilePath(name, 'diff');

        // Take screenshot
        await page.screenshot({
            path: actualPath,
            fullPage,
            clip,
            mask,
            animations
        });

        // Check if baseline exists
        if (!fs.existsSync(baselinePath)) {
            if (updateBaseline || !failOnMissing) {
                // Create baseline
                fs.copyFileSync(actualPath, baselinePath);
                logger.info(`Created baseline screenshot: ${name}`);
                return { matched: true, diff: 0, isNew: true };
            } else {
                throw new ValidationError(`Baseline screenshot not found: ${name}`);
            }
        }

        // Update baseline if requested
        if (updateBaseline) {
            fs.copyFileSync(actualPath, baselinePath);
            logger.info(`Updated baseline screenshot: ${name}`);
            return { matched: true, diff: 0, isUpdated: true };
        }

        // Compare screenshots
        const result = await this.compareImages(actualPath, baselinePath, diffPath, {
            threshold,
            includeAA: this.includeAA
        });

        return result;
    }

    /**
     * Compare two images
     * @param {string} actualPath - Path to actual image
     * @param {string} baselinePath - Path to baseline image
     * @param {string} diffPath - Path to save diff image
     * @param {Object} options - Comparison options
     */
    async compareImages(actualPath, baselinePath, diffPath, options = {}) {
        const { threshold = this.threshold, includeAA = this.includeAA } = options;

        return new Promise((resolve, reject) => {
            const actual = fs.createReadStream(actualPath).pipe(new PNG());
            const baseline = fs.createReadStream(baselinePath).pipe(new PNG());

            let actualImage, baselineImage;

            actual.on('parsed', function() {
                actualImage = this;
                if (baselineImage) compare();
            });

            baseline.on('parsed', function() {
                baselineImage = this;
                if (actualImage) compare();
            });

            function compare() {
                const { width: actualWidth, height: actualHeight } = actualImage;
                const { width: baselineWidth, height: baselineHeight } = baselineImage;

                // Check dimensions
                if (actualWidth !== baselineWidth || actualHeight !== baselineHeight) {
                    const error = new ValidationError(
                        `Image dimensions do not match. Actual: ${actualWidth}x${actualHeight}, Baseline: ${baselineWidth}x${baselineHeight}`
                    );
                    reject(error);
                    return;
                }

                // Create diff image
                const diff = new PNG({ width: actualWidth, height: actualHeight });

                // Compare pixels
                const numDiffPixels = pixelmatch(
                    baselineImage.data,
                    actualImage.data,
                    diff.data,
                    actualWidth,
                    actualHeight,
                    {
                        threshold,
                        includeAA,
                        alpha: 0.1,
                        aaColor: [255, 255, 0],
                        diffColor: [255, 0, 0],
                        diffColorAlt: [0, 255, 0]
                    }
                );

                // Calculate diff percentage
                const totalPixels = actualWidth * actualHeight;
                const diffPercentage = (numDiffPixels / totalPixels) * 100;

                // Save diff image if there are differences
                if (numDiffPixels > 0) {
                    diff.pack().pipe(fs.createWriteStream(diffPath));
                }

                const matched = diffPercentage <= threshold;

                logger.info(`Visual comparison for "${path.basename(actualPath)}": ${matched ? 'PASSED' : 'FAILED'} (${diffPercentage.toFixed(2)}% difference)`);

                resolve({
                    matched,
                    diff: diffPercentage,
                    diffPixels: numDiffPixels,
                    totalPixels,
                    threshold,
                    diffPath: numDiffPixels > 0 ? diffPath : null
                });
            }
        });
    }

    /**
     * Compare element screenshot
     * @param {Locator} element - Playwright locator
     * @param {string} name - Screenshot name
     * @param {Object} options - Screenshot options
     */
    async compareElement(element, name, options = {}) {
        const elementHandle = await element.elementHandle();
        const boundingBox = await elementHandle.boundingBox();
        
        if (!boundingBox) {
            throw new ValidationError('Element not visible or has no bounding box');
        }

        return this.compareScreenshot(element.page(), name, {
            ...options,
            fullPage: false,
            clip: boundingBox
        });
    }

    /**
     * Update all baselines
     * @param {Array<string>} names - List of screenshot names to update
     */
    async updateBaselines(names) {
        for (const name of names) {
            const actualPath = this.getFilePath(name, 'actual');
            const baselinePath = this.getFilePath(name, 'baseline');
            
            if (fs.existsSync(actualPath)) {
                fs.copyFileSync(actualPath, baselinePath);
                logger.info(`Updated baseline: ${name}`);
            } else {
                logger.warn(`Actual screenshot not found: ${name}`);
            }
        }
    }

    /**
     * Clean up visual regression directories
     * @param {Array<string>} types - Types to clean (baseline, actual, diff)
     */
    cleanup(types = ['actual', 'diff']) {
        const dirs = {
            baseline: this.baselineDir,
            actual: this.actualDir,
            diff: this.diffDir
        };

        types.forEach(type => {
            const dir = dirs[type];
            if (fs.existsSync(dir)) {
                fs.readdirSync(dir).forEach(file => {
                    if (file.endsWith('.png')) {
                        fs.unlinkSync(path.join(dir, file));
                    }
                });
                logger.info(`Cleaned ${type} directory`);
            }
        });
    }

    /**
     * Get visual regression report
     */
    generateReport() {
        const report = {
            timestamp: new Date().toISOString(),
            results: []
        };

        // Get all actual screenshots
        if (fs.existsSync(this.actualDir)) {
            const actualFiles = fs.readdirSync(this.actualDir)
                .filter(file => file.endsWith('.png'));

            actualFiles.forEach(file => {
                const name = path.basename(file, '.png');
                const baselineExists = fs.existsSync(this.getFilePath(name, 'baseline'));
                const diffExists = fs.existsSync(this.getFilePath(name, 'diff'));

                report.results.push({
                    name,
                    hasBaseline: baselineExists,
                    hasDiff: diffExists,
                    paths: {
                        actual: this.getFilePath(name, 'actual'),
                        baseline: baselineExists ? this.getFilePath(name, 'baseline') : null,
                        diff: diffExists ? this.getFilePath(name, 'diff') : null
                    }
                });
            });
        }

        return report;
    }
}

/**
 * Percy integration for visual testing
 */
class PercyHelper {
    constructor(page) {
        this.page = page;
        this.percy = null;
        
        try {
            const { percySnapshot } = require('@percy/playwright');
            this.percySnapshot = percySnapshot;
            this.isEnabled = !!process.env.PERCY_TOKEN;
        } catch (error) {
            logger.warn('Percy not available:', error.message);
            this.isEnabled = false;
        }
    }

    /**
     * Take Percy snapshot
     * @param {string} name - Snapshot name
     * @param {Object} options - Percy options
     */
    async snapshot(name, options = {}) {
        if (!this.isEnabled) {
            logger.debug('Percy is not enabled. Skipping snapshot.');
            return;
        }

        try {
            await this.percySnapshot(this.page, name, options);
            logger.info(`Percy snapshot taken: ${name}`);
        } catch (error) {
            logger.error(`Percy snapshot failed: ${error.message}`);
            throw error;
        }
    }

    /**
     * Check if Percy is enabled
     */
    isPercyEnabled() {
        return this.isEnabled;
    }
}

/**
 * Visual testing fixture
 */
async function visualTestingFixture({ page }, use) {
    const visualRegression = new VisualRegression();
    const percy = new PercyHelper(page);
    
    await use({
        visualRegression,
        percy,
        compareScreenshot: (name, options) => visualRegression.compareScreenshot(page, name, options),
        compareElement: (element, name, options) => visualRegression.compareElement(element, name, options),
        percySnapshot: (name, options) => percy.snapshot(name, options)
    });
}

module.exports = {
    VisualRegression,
    PercyHelper,
    visualTestingFixture
};