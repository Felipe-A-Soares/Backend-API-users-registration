import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('./Login.env', import.meta.url)) });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is not set in Login.env');
}

export const mongoClient = new MongoClient(connectionString);
await mongoClient.connect();

export const database = mongoClient.db('Registers_users_API');
console.log(`Connected to MongoDB database "${database.databaseName}"`);
