module.exports = {
  apps: [
    {
      name: "ambatron",
      script: "./index.js",
      interpreter: "bun",
      cwd: __dirname,
      env: {
        SESSION_DIR: "session_auth"
      }
    }
  ]
};
