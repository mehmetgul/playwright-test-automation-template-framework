# Use official Playwright image as base - includes browsers and dependencies
FROM mcr.microsoft.com/playwright:v1.50.0-jammy

# Set working directory
WORKDIR /app

# Create non-root user for security
RUN groupadd -r playwright && useradd -r -g playwright -G audio,video playwright \
    && mkdir -p /home/playwright/Downloads \
    && chown -R playwright:playwright /home/playwright \
    && chown -R playwright:playwright /app

# Copy package files first for better Docker layer caching
COPY package*.json ./
COPY packages/playwright-framework/package*.json ./packages/playwright-framework/
COPY packages/playwright-framework-fixtures/package*.json ./packages/playwright-framework-fixtures/

# Install dependencies as root, then switch to playwright user
RUN npm ci --only=production && npm cache clean --force

# Copy the rest of the application code
COPY . .

# Create necessary directories for test artifacts
RUN mkdir -p artifacts/playwright/screenshots \
    artifacts/playwright/videos \
    artifacts/playwright/traces \
    artifacts/allure/allure-results \
    artifacts/custom-reports \
    artifacts/junit \
    artifacts/json \
    allure-results \
    && chown -R playwright:playwright artifacts allure-results

# Switch to non-root user
USER playwright

# Set environment variables
ENV CI=true
ENV ENV=dev
ENV BROWSER=chromium

# Health check to ensure the container is ready
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "console.log('Container is healthy')" || exit 1

# Default command - can be overridden
CMD ["npm", "test"]

# Expose port for Allure reports (if running serve mode)
EXPOSE 4040

# Labels for better maintainability
LABEL maintainer="Playwright Test Automation Team"
LABEL version="1.0.0"
LABEL description="Playwright Test Automation Framework with Docker support"
LABEL org.opencontainers.image.source="https://github.com/your-org/playwright-framework"
