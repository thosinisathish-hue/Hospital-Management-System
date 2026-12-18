const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dbPath = path.resolve(
  __dirname,
  '../../',
  process.env.DB_PATH || '../database/medicare.db'
);

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON;');

function queryAll(sql, params = []) {
  return db.prepare(sql).all(...params);
}

function queryGet(sql, params = []) {
  return db.prepare(sql).get(...params);
}

function executeRun(sql, params = []) {
  return db.prepare(sql).run(...params);
}

module.exports = {
  db,
  dbPath,
  queryAll,
  queryGet,
  executeRun,
};
