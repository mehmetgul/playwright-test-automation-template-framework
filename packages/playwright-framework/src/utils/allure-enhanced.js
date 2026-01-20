const { allure } = require('allure-playwright');

/**
 * Enhanced Allure reporting utilities
 * Unlock all Allure features for rich, visual reports
 */
class AllureEnhanced {
    /**
     * Add behavior-driven structure
     */
    static addBehavior(epic, feature, story) {
        if (allure) {
            if (epic) allure.epic(epic);
            if (feature) allure.feature(feature);
            if (story) allure.story(story);
        }
    }

    /**
     * Add detailed step with attachments
     */
    static async step(name, body, attachments = {}) {
        if (!allure) return body ? await body() : undefined;

        return allure.step(name, async () => {
            try {
                // Add step parameters
                if (attachments.parameters) {
                    Object.entries(attachments.parameters).forEach(([key, value]) => {
                        allure.parameter(String(key), String(value));
                    });
                }

                // Execute step
                const result = body ? await body() : undefined;

                // Add attachments
                if (attachments.screenshot) {
                    allure.attachment('Screenshot', attachments.screenshot, 'image/png');
                }
                if (attachments.html) {
                    allure.attachment('HTML', attachments.html, 'text/html');
                }
                if (attachments.json) {
                    allure.attachment('JSON Data', JSON.stringify(attachments.json, null, 2), 'application/json');
                }
                if (attachments.text) {
                    allure.attachment('Text', attachments.text, 'text/plain');
                }

                return result;
            } catch (error) {
                // Attach error details
                allure.attachment('Error Details', error.stack || error.message, 'text/plain');
                throw error;
            }
        });
    }

    /**
     * Add test owner information
     */
    static setOwner(owner, contact) {
        if (allure) {
            allure.owner(owner);
            if (contact) {
                allure.parameter('Contact', contact);
            }
        }
    }

    /**
     * Add test severity
     */
    static setSeverity(severity) {
        const validSeverities = ['blocker', 'critical', 'normal', 'minor', 'trivial'];
        if (allure && validSeverities.includes(severity)) {
            allure.severity(severity);
        }
    }

    /**
     * Add multiple tags
     */
    static addTags(...tags) {
        if (allure) {
            tags.forEach(tag => allure.tag(String(tag)));
        }
    }

    /**
     * Add test layer information
     */
    static setLayer(layer) {
        const validLayers = ['unit', 'integration', 'e2e', 'api', 'ui'];
        if (allure && validLayers.includes(layer)) {
            allure.label('layer', layer);
        }
    }

    /**
     * Add environment context
     */
    static addEnvironmentContext(context) {
        if (allure) {
            allure.parameter('Environment', context.environment || process.env.ENV);
            allure.parameter('Browser', context.browser);
            allure.parameter('Version', context.version);
            allure.parameter('Platform', context.platform || process.platform);
            if (context.device) {
                allure.parameter('Device', context.device);
            }
        }
    }

    /**
     * Add test documentation links
     */
    static addLinks(links = {}) {
        if (allure) {
            if (links.issue) {
                allure.issue(links.issue, `${process.env.ISSUE_URL || 'https://jira.company.com/browse/'}${links.issue}`);
            }
            if (links.tms) {
                allure.tms(links.tms, `${process.env.TMS_URL || 'https://testlink.company.com/'}${links.tms}`);
            }
            if (links.documentation) {
                allure.link(links.documentation, 'Documentation');
            }
        }
    }

    /**
     * Add test timing information
     */
    static addTimingInfo(timings) {
        if (allure) {
            if (timings.setup) allure.parameter('Setup Time', `${timings.setup}ms`);
            if (timings.execution) allure.parameter('Execution Time', `${timings.execution}ms`);
            if (timings.teardown) allure.parameter('Teardown Time', `${timings.teardown}ms`);
            if (timings.total) allure.parameter('Total Time', `${timings.total}ms`);
        }
    }

    /**
     * Create visual test comparison
     */
    static async addVisualComparison(name, expected, actual, diff) {
        if (allure) {
            await this.step(`Visual Comparison: ${name}`, async () => {
                allure.attachment(`${name} - Expected`, expected, 'image/png');
                allure.attachment(`${name} - Actual`, actual, 'image/png');
                if (diff) {
                    allure.attachment(`${name} - Diff`, diff, 'image/png');
                }
            });
        }
    }

    /**
     * Add API request/response details
     */
    static addApiDetails(request, response) {
        if (allure) {
            const requestDetails = {
                method: request.method,
                url: request.url,
                headers: request.headers,
                body: request.body
            };

            const responseDetails = {
                status: response.status,
                statusText: response.statusText,
                headers: response.headers,
                body: response.body,
                duration: response.duration
            };

            allure.attachment('API Request', JSON.stringify(requestDetails, null, 2), 'application/json');
            allure.attachment('API Response', JSON.stringify(responseDetails, null, 2), 'application/json');
            allure.parameter('Response Time', `${response.duration}ms`);
            allure.parameter('Status Code', response.status);
        }
    }

    /**
     * Add performance metrics
     */
    static addPerformanceMetrics(metrics) {
        if (allure) {
            allure.attachment('Performance Metrics', JSON.stringify(metrics, null, 2), 'application/json');
            
            // Add key metrics as parameters
            if (metrics.FCP) allure.parameter('First Contentful Paint', `${metrics.FCP}ms`);
            if (metrics.LCP) allure.parameter('Largest Contentful Paint', `${metrics.LCP}ms`);
            if (metrics.CLS) allure.parameter('Cumulative Layout Shift', metrics.CLS);
            if (metrics.TBT) allure.parameter('Total Blocking Time', `${metrics.TBT}ms`);
        }
    }

    /**
     * Create test history chart data
     */
    static addHistoryData(testName, results) {
        if (allure) {
            const historyData = {
                testName,
                executions: results.map(r => ({
                    date: r.date,
                    status: r.status,
                    duration: r.duration,
                    retries: r.retries
                }))
            };
            
            allure.attachment('Test History', JSON.stringify(historyData, null, 2), 'application/json');
        }
    }

    /**
     * Add custom widget data
     */
    static addCustomWidget(name, type, data) {
        if (allure) {
            const widgetData = {
                name,
                type, // 'chart', 'table', 'metric'
                data
            };
            
            allure.attachment(`Widget: ${name}`, JSON.stringify(widgetData, null, 2), 'application/json');
        }
    }

    /**
     * Create test suite hierarchy
     */
    static createSuiteHierarchy(path) {
        if (allure && path) {
            const parts = path.split('/');
            if (parts[0]) allure.parentSuite(parts[0]);
            if (parts[1]) allure.suite(parts[1]);
            if (parts[2]) allure.subSuite(parts[2]);
        }
    }

    /**
     * Add test categories for better organization
     */
    static categorizeTest(testInfo) {
        if (allure) {
            // Categorize by test type
            if (testInfo.title.includes('@api')) {
                allure.label('testType', 'api');
                allure.tag('API');
            } else if (testInfo.title.includes('@e2e')) {
                allure.label('testType', 'e2e');
                allure.tag('E2E');
            } else if (testInfo.title.includes('@unit')) {
                allure.label('testType', 'unit');
                allure.tag('Unit');
            }

            // Categorize by priority
            if (testInfo.title.includes('@critical')) {
                allure.label('priority', 'critical');
                this.setSeverity('critical');
            } else if (testInfo.title.includes('@high')) {
                allure.label('priority', 'high');
                this.setSeverity('normal');
            } else if (testInfo.title.includes('@low')) {
                allure.label('priority', 'low');
                this.setSeverity('minor');
            }

            // Add test category based on file path
            const category = testInfo.file.split('/').slice(-2, -1)[0];
            allure.label('package', category);
        }
    }

    /**
     * Enhanced test description with markdown
     */
    static setDescription(description) {
        if (allure) {
            // Support markdown in descriptions
            const enhancedDescription = `
${description}

### Test Information
- **Environment**: ${process.env.ENV || 'dev'}
- **Browser**: ${process.env.BROWSER || 'chromium'}
- **Timestamp**: ${new Date().toISOString()}

### Prerequisites
- User should be logged in
- Test data should be prepared

### Expected Results
- All assertions should pass
- No console errors
- Performance within thresholds
            `.trim();

            allure.description(enhancedDescription);
        }
    }

    /**
     * Add console logs as attachment
     */
    static attachConsoleLogs(logs) {
        if (allure && logs.length > 0) {
            const formattedLogs = logs.map(log => 
                `[${log.type}] ${new Date(log.timestamp).toISOString()} - ${log.text}`
            ).join('\n');
            
            allure.attachment('Console Logs', formattedLogs, 'text/plain');
        }
    }

    /**
     * Add network activity
     */
    static attachNetworkActivity(requests) {
        if (allure && requests.length > 0) {
            const networkSummary = requests.map(req => ({
                method: req.method,
                url: req.url,
                status: req.status,
                duration: req.duration,
                size: req.size
            }));
            
            allure.attachment('Network Activity', JSON.stringify(networkSummary, null, 2), 'application/json');
        }
    }

    /**
     * Create execution timeline
     */
    static createTimeline(events) {
        if (allure) {
            const timeline = events.map(event => ({
                time: event.timestamp,
                action: event.action,
                duration: event.duration,
                status: event.status
            }));
            
            allure.attachment('Execution Timeline', JSON.stringify(timeline, null, 2), 'application/json');
        }
    }

    /**
     * Simple attachment method for direct use
     */
    static attachment(name, content, type) {
        if (allure) {
            allure.attachment(name, content, type);
        }
    }
}

module.exports = { AllureEnhanced };