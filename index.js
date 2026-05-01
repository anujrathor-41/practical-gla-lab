

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 3000;

const visitorsFile = path.join(__dirname, 'visitors.log');
const backupFile = path.join(__dirname, 'backup.log');

const server = http.createServer((req, res) => {

    // Helper to send response
    const sendResponse = (status, data, contentType = 'text/plain') => {
        res.writeHead(status, { 'Content-Type': contentType });
        res.end(data);
    };

    // ROUTE 1: GET /updateUser
    if (req.method === 'GET' && req.url === '/updateUser') {
        const entry = `Visitor at ${new Date().toISOString()}\n`;

        fs.appendFile(visitorsFile, entry, (err) => {
            if (err) return sendResponse(500, 'Error writing to file');
            sendResponse(200, 'Visitor logged successfully');
        });
    }

    // ROUTE 2: GET /saveLog
    else if (req.method === 'GET' && req.url === '/saveLog') {
        fs.readFile(visitorsFile, 'utf8', (err, data) => {
            if (err) return sendResponse(500, 'Error reading file');
            sendResponse(200, data);
        });
    }

    // ROUTE 3: POST /backup
    else if (req.method === 'POST' && req.url === '/backup') {
        fs.copyFile(visitorsFile, backupFile, (err) => {
            if (err) return sendResponse(500, 'Error creating backup');
            sendResponse(200, 'Backup created successfully');
        });
    }

    // ROUTE 4: GET /clearLog
    else if (req.method === 'GET' && req.url === '/clearLog') {
        fs.writeFile(visitorsFile, '', (err) => {
            if (err) return sendResponse(500, 'Error clearing log');
            sendResponse(200, 'Log cleared successfully');
        });
    }

    // ROUTE 5: GET /serverInfo
    else if (req.method === 'GET' && req.url === '/serverInfo') {
        const info = {
            platform: os.platform(),
            architecture: os.arch(),
            cpuCores: os.cpus().length,
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            uptime: os.uptime(),
            hostname: os.hostname()
        };

        sendResponse(200, JSON.stringify(info, null, 2), 'application/json');
    }

    // 404 Route
    else {
        sendResponse(404, 'Route not found');
    }
});

// Start server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});