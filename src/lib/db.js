import { Pool } from '@neondatabase/serverless';

let pool;

if (!pool) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not defined.');
  }
  pool = new Pool({
    connectionString,
  });
}

let dbInitialized = false;

// Function to initialize tables
async function initDb() {
  const createPontosTable = `
    CREATE TABLE IF NOT EXISTS pontos (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      lyrics TEXT NOT NULL,
      youtube_url VARCHAR(255),
      image_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const createCategoryCoversTable = `
    CREATE TABLE IF NOT EXISTS category_covers (
      category VARCHAR(100) PRIMARY KEY,
      image_url TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  try {
    const client = await pool.connect();
    try {
      await client.query(createPontosTable);
      await client.query(createCategoryCoversTable);
      console.log('Database tables verified/created successfully.');
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Error initializing database tables:', error);
    throw error;
  }
}

export async function query(text, params) {
  if (!dbInitialized) {
    await initDb();
    dbInitialized = true;
  }
  return pool.query(text, params);
}
