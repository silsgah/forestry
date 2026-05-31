// ============================================================
// FC Ghana DMS — Database Connection (SQLite + Drizzle)
// ============================================================
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

let DB_PATH = path.join(process.cwd(), 'data', 'forestry.db');

// Check if running on Vercel or in a serverless environment where we need to write to /tmp
if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
  const tempDbPath = path.join('/tmp', 'forestry.db');
  
  // Create /tmp if it does not exist (precautionary)
  const tempDir = path.dirname(tempDbPath);
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }

  // Only copy if it doesn't exist in /tmp yet (or we can always copy on cold start)
  if (!fs.existsSync(tempDbPath)) {
    try {
      const sourceDbPath = DB_PATH;
      if (fs.existsSync(sourceDbPath)) {
        fs.copyFileSync(sourceDbPath, tempDbPath);
        
        // Also try to copy WAL/SHM files if they exist
        const shmSource = sourceDbPath + '-shm';
        const shmDest = tempDbPath + '-shm';
        if (fs.existsSync(shmSource)) {
          fs.copyFileSync(shmSource, shmDest);
        }
        
        const walSource = sourceDbPath + '-wal';
        const walDest = tempDbPath + '-wal';
        if (fs.existsSync(walSource)) {
          fs.copyFileSync(walSource, walDest);
        }
      }
    } catch (err) {
      console.error('Failed to copy database to /tmp:', err);
    }
  }
  DB_PATH = tempDbPath;
} else {
  // Ensure the data directory exists locally
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

const sqlite = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');

export const db = drizzle(sqlite, { schema });
export default db;
