"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectToDatabase = connectToDatabase;
const mongodb_1 = require("mongodb");
const config_1 = require("./config");
let client;
let db;
async function connectToDatabase() {
    if (db)
        return db;
    const config = (0, config_1.getConfig)();
    if (!config.mongodb.uri) {
        throw new Error('MongoDB URI is not configured. Please set MONGODB_URI in your environment variables.');
    }
    client = new mongodb_1.MongoClient(config.mongodb.uri);
    await client.connect();
    db = client.db(); // uses DB from URI by default
    return db;
}
