"use strict";
const path = require("path");
const winston = require("winston");
const fs = require("fs");

// Use the main project's artifacts directory
const logsFolder = path.join(process.cwd(), 'artifacts/playwright/logs');
const testRunLogFile = path.join(logsFolder, 'playwright-test.log');

// Ensure logs folder exists
const ensureFolderExists = (folderPath) => {
    if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
    }
};
ensureFolderExists(logsFolder);

// Clean up old log files and manage log size
const manageLogFiles = () => {
    // If log file exists and is larger than 10MB, rotate it
    if (fs.existsSync(testRunLogFile)) {
        const stats = fs.statSync(testRunLogFile);
        const fileSizeInMB = stats.size / (1024 * 1024);
        
        if (fileSizeInMB > 10) {
            const backupFile = path.join(logsFolder, 'playwright-test-backup.log');
            
            // Remove old backup if exists
            if (fs.existsSync(backupFile)) {
                fs.unlinkSync(backupFile);
            }
            
            // Move current log to backup
            fs.renameSync(testRunLogFile, backupFile);
        }
    }
};

// Clean up old timestamped log files on startup
const cleanupOldLogs = () => {
    if (fs.existsSync(logsFolder)) {
        const files = fs.readdirSync(logsFolder);
        files.forEach(file => {
            // Remove old timestamped log files (test-run-YYYY-MM-DD...)
            if (file.startsWith('test-run-') && file.endsWith('.log') && file !== 'playwright-test.log') {
                fs.unlinkSync(path.join(logsFolder, file));
            }
        });
    }
};

// Run cleanup and log management
cleanupOldLogs();
manageLogFiles();

// Custom format for better readability
const customFormat = winston.format.printf(({ level, message, timestamp, ...metadata }) => {
    let msg = `${timestamp} [${level.toUpperCase()}] ${message}`;
    if (Object.keys(metadata).length > 0) {
        msg += ` ${JSON.stringify(metadata)}`;
    }
    return msg;
});

// Don't add test run separator on module load - it will be added during cleanup
// This prevents multiple separators from different workers

// Create the logger
const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.errors({ stack: true }),
        winston.format.splat()
    ),
    transports: [
        // Console transport with colors
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                customFormat
            )
        }),
        // File transport with JSON format
        new winston.transports.File({ 
            filename: testRunLogFile,
            format: winston.format.json()
        }),
    ],
});

// Helper function to get current log file path
const getCurrentLogFile = () => testRunLogFile;

// Helper function to get logs folder
const getLogsFolder = () => logsFolder;

module.exports = { 
    logger,
    getCurrentLogFile,
    getLogsFolder
};