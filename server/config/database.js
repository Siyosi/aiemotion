const mysql = require('mysql2/promise');
require('dotenv').config();

// 数据库连接配置
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'aiemotion',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  authPlugins: {
    mysql_native_password: () => () => Buffer.alloc(0)
  }
};

console.log('数据库配置:', {
  host: dbConfig.host,
  user: dbConfig.user,
  database: dbConfig.database,
  port: dbConfig.port
});

// 创建连接池
const pool = mysql.createPool(dbConfig);

// 测试数据库连接
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('数据库连接成功');
    
    // 测试查询
    const [rows] = await connection.execute('SELECT 1 as test');
    console.log('数据库查询测试成功:', rows);
    
    connection.release();
    return true;
  } catch (error) {
    console.error('数据库连接失败:', error.message);
    console.error('错误详情:', {
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      sqlMessage: error.sqlMessage
    });
    return false;
  }
}

// 执行查询的辅助函数
async function executeQuery(sql, params = []) {
  try {
    console.log('执行SQL查询:', sql, '参数:', params);
    const [rows] = await pool.execute(sql, params);
    console.log('查询结果行数:', rows.length);
    return rows;
  } catch (error) {
    console.error('查询执行失败:', error.message);
    console.error('SQL:', sql);
    console.error('参数:', params);
    console.error('错误详情:', {
      code: error.code,
      errno: error.errno,
      sqlState: error.sqlState,
      sqlMessage: error.sqlMessage
    });
    throw error;
  }
}

// 执行事务的辅助函数
async function executeTransaction(queries) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    
    const results = [];
    for (const query of queries) {
      const [result] = await connection.execute(query.sql, query.params || []);
      results.push(result);
    }
    
    await connection.commit();
    return results;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  execute: pool.execute.bind(pool),
  getConnection: pool.getConnection.bind(pool),
  testConnection,
  executeQuery,
  executeTransaction
};
