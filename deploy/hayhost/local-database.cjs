'use strict'
const fs = require('node:fs')
const path = require('node:path')

function options(root) {
  const file = path.join(root, 'mariadb-private.json')
  if (fs.statSync(file).mode & 0o077) throw Error('Unsafe local database configuration')
  const { user, password, database, socketPath } = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (!/^[a-z0-9]+_cognitio$/.test(database) || user !== database.replace(/_cognitio$/, '_site') ||
      socketPath !== '/var/lib/mysql/mysql.sock' || typeof password !== 'string' || password.length < 24) {
    throw Error('Invalid local database configuration')
  }
  return {
    user, password, database, socketPath,
    charset: 'utf8mb4', timezone: '+00:00', connectionLimit: 4, minimumIdle: 0,
    connectTimeout: 5000, acquireTimeout: 10000, idleTimeout: 60, logParam: false,
    initSql: ["SET time_zone='+00:00', sql_mode='STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION'"],
  }
}

function client(root) {
  const { PrismaMariaDb } = require('./local-deps/node_modules/@prisma/adapter-mariadb')
  const { PrismaClient } = require('./local-client')
  return new PrismaClient({ adapter: new PrismaMariaDb(options(root)) })
}

function connection(root) {
  const driver = require('./local-deps/node_modules/mariadb')
  return driver.createConnection({...options(root), autoJsonMap:false, dateStrings:true, jsonStrings:true})
}
module.exports = { options, client, connection }
