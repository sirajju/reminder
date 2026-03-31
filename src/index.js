const app = require('./server');
const scheduler = require('./scheduler');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║   Smart Reminder Bot - API Server            ║
╠══════════════════════════════════════════════╣
║  Server:  http://localhost:${PORT}             ║
║  Health:  http://localhost:${PORT}/health      ║
╚══════════════════════════════════════════════╝
  `);
  
  scheduler.start();
});

process.on('SIGINT', () => {
  console.log('\nShutting down...');
  scheduler.stop();
  process.exit(0);
});
