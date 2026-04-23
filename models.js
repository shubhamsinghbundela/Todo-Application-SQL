const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    "",
});

module.exports = {
    pool: pool
}