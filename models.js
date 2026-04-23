const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_lIy0LYWQVE8J@ep-ancient-smoke-aottlmda-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

module.exports = {
    pool: pool
}