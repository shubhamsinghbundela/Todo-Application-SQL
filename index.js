const express = require("express");
const bcrypt = require("bcrypt");
const { Pool } = require("pg");
const jwt = require("jsonwebtoken")

const pool = new Pool({
  connectionString:
    "postgresql://neondb_owner:npg_lIy0LYWQVE8J@ep-ancient-smoke-aottlmda-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
});

const app = express();
app.use(express.json());

app.post("/signup", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const hashedPassword = await bcrypt.hash(password, 10);

  const userExist = await pool.query(
    "SELECT * FROM users WHERE username = $1",
    [username],
  );

  if (userExist.rows[0]) {
    return res.status(403).json({
      message: "User with this username already exists",
    });
  }

  const response = await pool.query(
    "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id, username, password",
    [username, hashedPassword],
  );

  res.status(200).json({
    userId: response.rows[0].id,
    message: "Signup Done",
  });
});

app.post("/signin", async (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  const userExist = await pool.query(
    "SELECT * FROM users WHERE username = $1",
    [username],
  );
  if (!userExist.rows[0]) {
    res.status(404).json({
      message: "User not found",
    });
    return;
  }

  const correctPassword = await bcrypt.compare(
    password,
    userExist.rows[0].password,
  );

  if (correctPassword) {
    const token = jwt.sign(
      {
        userId: userExist.rows[0].id,
      },
      "shubham123",
    );

    res.status(200).json({
      token,
    });
  }else {
    res.status(403).json({
        message: "password is invalid"
    })
  }
});

app.listen(3000, () => {
  console.log("Server is running on 3000");
});
