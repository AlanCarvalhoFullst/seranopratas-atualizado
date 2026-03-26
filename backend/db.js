const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'serrano_user',          // mesmo usuário que você criou no MySQL
  password: 'Asc8CarvalhoSerrano12#@', // mesma senha que você usou no comando SQL
  database: 'serrano_pratas',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
