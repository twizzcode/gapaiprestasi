module.exports = {
  apps: [
    {
      name: "gapaiprestasi",
      script: "server.js",
      interpreter: "bun",
      env: {
        NODE_ENV: "production",
        PORT: "3004",
      },
    },
  ],
}
