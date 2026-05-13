const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 8080;
const HOST = "0.0.0.0";

const frontendDistPath = path.join(__dirname, "..", "frontend", "dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Backend is running on OpenShift"
  });
});

app.get("/api/services", (req, res) => {
  res.json({
    services: [
      {
        id: 1,
        name: "Source-to-Image",
        category: "Build",
        description: "OpenShift clones the Git repository and builds the Node.js application into a runnable image."
      },
      {
        id: 2,
        name: "Deployment",
        category: "Runtime",
        description: "A Deployment manages application pods and keeps the desired number of replicas available."
      },
      {
        id: 3,
        name: "Service",
        category: "Networking",
        description: "A Service gives the running pods a stable internal network endpoint inside the cluster."
      },
      {
        id: 4,
        name: "Route",
        category: "External Access",
        description: "A Route exposes the application outside the cluster with an HTTP URL."
      },
      {
        id: 5,
        name: "Scaling",
        category: "Operations",
        description: "OpenShift can scale the deployment to more pods when the demo needs extra capacity."
      }
    ]
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({
    status: "error",
    message: "API route not found"
  });
});

app.use(express.static(frontendDistPath));

app.get("*", (req, res, next) => {
  if (fs.existsSync(frontendIndexPath)) {
    res.sendFile(frontendIndexPath);
    return;
  }

  if (req.path.startsWith("/api")) {
    next();
    return;
  }

  res.status(503).send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>OpenShift Demo</title>
      </head>
      <body>
        <h1>Frontend has not been built yet</h1>
        <p>Run <code>npm run build</code> at the project root, then start the server again.</p>
      </body>
    </html>
  `);
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(500).json({
    status: "error",
    message: "Internal server error"
  });
});

app.listen(PORT, HOST, () => {
  console.log(`OpenShift demo app is running at http://${HOST}:${PORT}`);
});
