# 🐳 Docker Setup and Usage Guide

This guide covers how to run the Playwright Test Automation Framework using Docker and Docker Compose.

## Quick Start with Docker

### Prerequisites

- Docker Desktop 4.0+ or Docker Engine 20.10+
- Docker Compose 2.0+
- 4GB+ available RAM for optimal performance

### Basic Setup

1. **Clone the repository and navigate to it:**
```bash
git clone <your-repository-url>
cd playwright-test-automation-template-framework
```

2. **Set up environment variables:**
```bash
cp docker.env.example .env
# Edit .env file with your actual credentials
```

3. **Build and run tests:**
```bash
# Build the Docker image
npm run docker:build

# Run all tests
npm run docker:test
```

## 🚀 Available Docker Commands

### Building and Basic Operations

```bash
# Build the Docker image
npm run docker:build

# Run tests with volume mapping
npm run docker:run

# Run interactive shell in container
npm run docker:shell

# View container logs
npm run docker:logs

# Clean up containers and volumes
npm run docker:clean
```

### Environment-Specific Testing

```bash
# Run tests in different environments
npm run docker:test:dev        # Development environment
npm run docker:test:staging    # Staging environment  
npm run docker:test:prod       # Production environment
```

### Test Type Execution

```bash
# Run specific test types
npm run docker:smoke          # Smoke tests only
npm run docker:regression     # Regression tests only
npm run docker:api           # API tests only
npm run docker:visual        # Visual tests only
npm run docker:a11y          # Accessibility tests only
```

### Report Generation and Viewing

```bash
# Start Allure report server
npm run docker:allure

# Start complete reporting stack (Allure + Nginx)
npm run docker:reports
```

## 📊 Viewing Test Reports

### Allure Reports
After running `npm run docker:allure`, access reports at:
- **Allure Dashboard**: http://localhost:5050

### Custom Reports via Nginx
After running `npm run docker:reports`, access reports at:
- **Report Server**: http://localhost:8080
- **Playwright HTML Reports**: http://localhost:8080/reports/playwright/
- **Custom Reports**: http://localhost:8080/reports/custom/
- **Test Metrics API**: http://localhost:8080/api/metrics
- **Test Insights API**: http://localhost:8080/api/insights

## 🔧 Advanced Configuration

### Environment Variables

Key environment variables you can set in your `.env` file:

```bash
# Test execution environment
ENV=dev|staging|prod

# Browser selection
BROWSER=chromium|firefox|webkit

# Parallel execution workers
WORKERS=4

# Test credentials
THE_INTERNET_USERNAME=your_username
THE_INTERNET_PASSWORD=your_password

# Distributed testing
SHARD=1
TOTAL_SHARDS=4

# Reporting
SLACK_WEBHOOK=https://hooks.slack.com/services/...
```

### Custom Docker Compose Configuration

You can override the default configuration by creating a `docker-compose.override.yml` file:

```yaml
version: '3.8'
services:
  playwright-tests:
    environment:
      - DEBUG=pw:api
      - CUSTOM_ENV_VAR=value
    volumes:
      - ./custom-configs:/app/custom-configs:ro
```

### Distributed Testing with Sharding

Run tests across multiple containers for faster execution:

```bash
# Terminal 1 - Shard 1 of 4
SHARD=1 TOTAL_SHARDS=4 npm run docker:test

# Terminal 2 - Shard 2 of 4  
SHARD=2 TOTAL_SHARDS=4 npm run docker:test

# Terminal 3 - Shard 3 of 4
SHARD=3 TOTAL_SHARDS=4 npm run docker:test

# Terminal 4 - Shard 4 of 4
SHARD=4 TOTAL_SHARDS=4 npm run docker:test
```

## 🏭 Production Deployment

### CI/CD Integration

Example GitHub Actions workflow:

```yaml
name: Playwright Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Playwright Tests
        run: |
          cp docker.env.example .env
          echo "THE_INTERNET_USERNAME=${{ secrets.TEST_USERNAME }}" >> .env
          echo "THE_INTERNET_PASSWORD=${{ secrets.TEST_PASSWORD }}" >> .env
          npm run docker:test
      - name: Upload test results
        uses: actions/upload-artifact@v4
        if: always()
        with:
          name: test-results
          path: artifacts/
```

### Docker Swarm Deployment

Deploy across multiple nodes:

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml playwright-stack

# Scale services
docker service scale playwright-stack_playwright-tests=4
```

### Kubernetes Deployment

Example Kubernetes Job for test execution:

```yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: playwright-tests
spec:
  template:
    spec:
      containers:
      - name: playwright
        image: playwright-framework:latest
        env:
        - name: ENV
          value: "prod"
        - name: WORKERS
          value: "2"
        volumeMounts:
        - name: test-results
          mountPath: /app/artifacts
      volumes:
      - name: test-results
        persistentVolumeClaim:
          claimName: test-results-pvc
      restartPolicy: Never
```

## 🔍 Troubleshooting

### Common Issues

**Container exits immediately:**
```bash
# Check container logs
docker-compose logs playwright-tests

# Run with interactive shell to debug
npm run docker:shell
```

**Permission issues with volumes:**
```bash
# Fix permissions on host
sudo chown -R $(id -u):$(id -g) artifacts/ allure-results/

# Or run with user mapping
docker-compose run --user $(id -u):$(id -g) playwright-tests npm test
```

**Out of memory errors:**
```bash
# Increase Docker memory limit in Docker Desktop
# Or reduce parallel workers
WORKERS=2 npm run docker:test
```

**Browser launch failures:**
```bash
# Ensure using official Playwright image
# Check if running in headless mode (should be true in container)
# Verify container has sufficient memory
```

### Performance Optimization

1. **Use multi-stage builds** for smaller production images
2. **Cache npm modules** in Docker layers
3. **Limit parallel workers** based on available resources
4. **Use volume mounts** for test artifacts to persist results

### Security Considerations

1. **Never commit** real credentials to repository
2. **Use secrets management** in CI/CD pipelines
3. **Run containers** with non-root user (already configured)
4. **Scan images** for vulnerabilities regularly

## 📈 Monitoring and Observability

### Container Health Checks

The container includes built-in health checks:

```bash
# Check container health
docker-compose ps

# Manual health check
docker exec playwright-framework node -e "console.log('Container is healthy')"
```

### Resource Monitoring

```bash
# Monitor resource usage
docker stats

# Monitor specific container
docker stats playwright-framework
```

### Log Management

```bash
# Follow logs from all services
docker-compose logs -f

# View logs from specific service
docker-compose logs playwright-tests

# Export logs to file
docker-compose logs > test-execution.log
```

## 🆘 Support

For Docker-specific issues:
1. Check the [troubleshooting section](#troubleshooting)
2. Review container logs with `npm run docker:logs`
3. Test with interactive shell using `npm run docker:shell`
4. Ensure your Docker setup meets the [prerequisites](#prerequisites)

For framework-specific issues, refer to the main [README.md](./README.md) documentation.
