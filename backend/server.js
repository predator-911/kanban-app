const http = require('http');
const app = require('./app');
const websocket = require('./utils/websocket');

const server = http.createServer(app);
websocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));