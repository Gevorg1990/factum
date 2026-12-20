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
    charset: 'utf8mb4', timezone: '+00:00', connectionLimit: 4, minimumIdle: 1,
    connectTimeout: 5000, acquireTimeout: 10000, idleTimeout: 60, logParam: false,
    initSql: ["SET NAMES utf8mb4 COLLATE utf8mb4_unicode_520_ci", "SET time_zone='+00:00', sql_mode='STRICT_ALL_TABLES,NO_ENGINE_SUBSTITUTION'"],
  }
}

// MariaDB reports the binary collation flag for both case-sensitive text and blobs.
// Only override the adapter metadata when the driver actually returned a JS string.
// Buffer/Uint8Array (e.g. a profile image) and typed JSON stay untouched.
function textColumns(connection, types) {
  const query = connection.queryRaw.bind(connection)
  connection.queryRaw = async statement => {
    const result = await query(statement)
    result.columnTypes = result.columnTypes.map((type, i) =>
      type === types.Bytes && result.rows.some(row => typeof row[i] === 'string') ? types.Text : type)
    return result
  }
  if (connection.startTransaction) {
    const start = connection.startTransaction.bind(connection)
    connection.startTransaction = async (...args) => textColumns(await start(...args), types)
  }
  return connection
}

function client(root) {
  const { PrismaMariaDb } = require('./local-deps/node_modules/@prisma/adapter-mariadb')
  const { PrismaClient } = require('./local-client')
  const { ColumnTypeEnum } = require('./local-deps/node_modules/@prisma/driver-adapter-utils')
  const adapter = new PrismaMariaDb(options(root))
  const connect = adapter.connect.bind(adapter)
  adapter.connect = async () => textColumns(await connect(), ColumnTypeEnum)
  return new PrismaClient({ adapter })
}

function connection(root) {
  const driver = require('./local-deps/node_modules/mariadb')
  return driver.createConnection({...options(root), autoJsonMap:false, dateStrings:true, jsonStrings:true})
}
module.exports = { options, client, connection, textColumns }
