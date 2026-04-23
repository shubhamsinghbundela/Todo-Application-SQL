const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { pool } = require("./models.js");
const { authMiddleware } = require("./middleware.js");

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
  } else {
    res.status(403).json({
      message: "password is invalid",
    });
  }
});

app.post("/todo", authMiddleware, async (req, res) => {
  const title = req.body.title;
  console.log(title);
  const newTodo = await pool.query(
    "INSERT INTO todo (title,user_id) VALUES ($1, $2) RETURNING id",
    [title, req.userId],
  );
  console.log(newTodo);
  res.status(200).json({
    id: newTodo.rows[0].id,
    message: "todo get created",
  });
});

app.get("/todo", authMiddleware, async (req, res) => {
  const allTodos = await pool.query("SELECT * FROM todo WHERE user_id = $1", [
    req.userId,
  ]);
  res.status(200).json({
    todos: allTodos.rows,
  });
});

app.listen(3000, () => {
  console.log("Server is running on 3000");
});
