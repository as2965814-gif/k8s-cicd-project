"use strict";

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;
const ROOT = __dirname;

app.disable("x-powered-by");
app.use(express.static(ROOT, {
    index: false,
    maxAge: process.env.NODE_ENV === "production" ? "1h" : 0
}));

app.get("/health", (_req, res) => {
    res.status(200).json({
        status: "healthy",
        application: "AURELIA Luxury E-Commerce",
        timestamp: new Date().toISOString()
    });
});

app.get("/", (_req, res) => {
    res.sendFile(path.join(ROOT, "index.html"));
});

app.use((err, _req, res, _next) => {
    console.error("Application error:", err);
    res.status(500).send("The website encountered an internal error.");
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`AURELIA store is listening on port ${PORT}`);
});
