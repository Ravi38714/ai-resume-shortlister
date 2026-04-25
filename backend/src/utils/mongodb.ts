import { MongoClient, Db } from 'mongodb'
import { getConfig } from './config'

let client: MongoClient
let db: Db

export async function connectToDatabase() {
  if (db) return db
  
  const config = getConfig()
  
  if (!config.mongodb.uri) {
    throw new Error('MongoDB URI is not configured. Please set MONGODB_URI in your environment variables.')
  }
  
  client = new MongoClient(config.mongodb.uri)
  await client.connect()
  db = client.db() // uses DB from URI by default
  return db
}

