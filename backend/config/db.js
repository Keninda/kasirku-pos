const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: false,
        trustServerCertificate: true,
        trustedConnection: true, // Windows Auth
        enableArithAbort: true
    }
};

const poolPromise = new sql.ConnectionPool(dbConfig)
    .connect()
    .then(pool => {
        console.log('✅ Terhubung ke SQL Server');
        return pool;
    })
    .catch(err => console.log('❌ Gagal koneksi database: ', err));

module.exports = { sql, poolPromise };