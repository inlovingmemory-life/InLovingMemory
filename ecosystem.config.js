// PM2 process configuration for Hostinger VPS
// Usage:
//   npm run build
//   pm2 start ecosystem.config.js
//   pm2 save
//   pm2 startup   ← run the output command to auto-start on reboot

module.exports = {
  apps: [
    {
      name: "inlovingmemory",
      script: "server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
  ],
}
