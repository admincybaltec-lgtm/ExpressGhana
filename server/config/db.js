const path = require('path');
const { Database } = require('sqlite3');
const { Pool } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;

let pool = null;
let sqlite = null;
let usePostgres = false;

if (DATABASE_URL) {
  pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: process.env.DB_SSL === 'true'
      ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' }
      : false,
  });
  pool.on('error', (err) => {
    console.error('[DATABASE] Unexpected error on idle PostgreSQL client:', err.message);
  });
  usePostgres = true;
} else {
  const dbPath = path.join(__dirname, '..', 'database.sqlite');
  sqlite = new Database(dbPath, (err) => {
    if (err) {
      console.error('Error opening SQLite database:', err.message);
    } else {
      console.log('Connected to SQLite database at', dbPath);
      sqlite.run('PRAGMA foreign_keys = ON');
    }
  });
}

const isInsert = (sql) => /^\s*INSERT\s/i.test(sql);
const hasReturning = (sql) => /RETURNING\s/i.test(sql);

const normalizePostgresQuery = (sql) => {
  let parameterIndex = 0;
  let quote = null;
  let normalized = '';

  for (let i = 0; i < sql.length; i += 1) {
    const character = sql[i];
    if (quote) {
      normalized += character;
      if (character === quote) {
        if (sql[i + 1] === quote) {
          normalized += sql[i + 1];
          i += 1;
        } else {
          quote = null;
        }
      }
    } else if (character === "'" || character === '"') {
      quote = character;
      normalized += character;
    } else if (character === '?') {
      parameterIndex += 1;
      normalized += `$${parameterIndex}`;
    } else {
      normalized += character;
    }
  }

  return normalized.replace(/^\s*BEGIN\s+IMMEDIATE\s+TRANSACTION\s*;?\s*$/i, 'BEGIN');
};

const postgresAll = async (executor, sql, params) => {
  const result = await executor.query(normalizePostgresQuery(sql), params);
  return result.rows;
};

const postgresGet = async (executor, sql, params) => {
  const rows = await postgresAll(executor, sql, params);
  return rows[0] || null;
};

const postgresRun = async (executor, sql, params) => {
  let statement = normalizePostgresQuery(sql.trim().replace(/;\s*$/, ''));
  if (isInsert(sql) && !hasReturning(sql)) {
    statement = `${statement} RETURNING id`;
  }
  const result = await executor.query(statement, params);
  return {
    lastID: isInsert(sql) ? (result.rows[0] && result.rows[0].id) : undefined,
    changes: result.rowCount,
  };
};

const all = (sql, params = []) => {
  if (usePostgres) {
    return postgresAll(pool, sql, params);
  }
  return new Promise((resolve, reject) => {
    sqlite.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
};

const get = (sql, params = []) => {
  if (usePostgres) {
    return postgresGet(pool, sql, params);
  }
  return new Promise((resolve, reject) => {
    sqlite.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
  });
};

const run = (sql, params = []) => {
  if (usePostgres) {
    return postgresRun(pool, sql, params);
  }
  return new Promise((resolve, reject) => {
    sqlite.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
};

const transaction = async (callback) => {
  if (usePostgres) {
    const connection = await pool.connect();
    try {
      await connection.query('BEGIN');
      const result = await callback({
        all: (sql, params = []) => postgresAll(connection, sql, params),
        get: (sql, params = []) => postgresGet(connection, sql, params),
        run: (sql, params = []) => postgresRun(connection, sql, params),
      });
      await connection.query('COMMIT');
      return result;
    } catch (err) {
      try {
        await connection.query('ROLLBACK');
      } catch (rollbackErr) {
        console.error('Failed to roll back database transaction:', rollbackErr.message);
      }
      throw err;
    } finally {
      connection.release();
    }
  }

  await run('BEGIN IMMEDIATE TRANSACTION');
  try {
    const result = await callback({ all, get, run });
    await run('COMMIT');
    return result;
  } catch (err) {
    try {
      await run('ROLLBACK');
    } catch (rollbackErr) {
      console.error('Failed to roll back database transaction:', rollbackErr.message);
    }
    throw err;
  }
};

const close = async () => {
  if (usePostgres && pool) {
    await pool.end();
  } else if (sqlite) {
    return new Promise((resolve) => sqlite.close(resolve));
  }
};

module.exports = { all, get, run, transaction, close, usePostgres, client: usePostgres ? pool : sqlite };
