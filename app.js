const path = require("node:path");
const express = require("express");
const { Pool } = require("pg");

//expressfn
const app = express();

//pgcn
const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : { database: "stage21_blog" }
);

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: false }));

//pgst
app.get("/", async (req, res) => {
  const { rows } = await pool.query(`
    SELECT title, to_char(published_on, 'YYYY-MM-DD') AS published_on, content
    FROM posts
    ORDER BY id DESC
  `);

  //rows->posts => index.L53
  res.render("index", { posts: rows });
});

app.post("/", async (req, res) => {
  const { title, published_on, content } = req.body ?? {};

  if (
    typeof title !== "string" ||
    title.trim() === "" ||
    typeof published_on !== "string" ||
    typeof content !== "string" ||
    content.trim() === ""
  ) {
    return res.status(400).send("タイトル・投稿日・内容を入力してください。");
  }

  const date = new Date(`${published_on}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(published_on) ||
    published_on.startsWith("0000-") ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== published_on
  ) {
    return res.status(400).send("有効な投稿日を入力してください。");//kep-db
  }

  await pool.query(
    "INSERT INTO posts (title, published_on, content) VALUES ($1, $2, $3)",//redirect
    [title.trim(), published_on, content.trim()]
  );

  //search-string
  res.redirect(303, "/");
});

//kerword => SQL,DB
app.post("/search", async (req, res) => {
  const input = req.body?.keyword;
  if (typeof input !== "string" || input.trim() === "") {
    return res.status(400).send("検索キーワードを入力してください。");
  }

  const keyword = input.trim();
  const { rows } = await pool.query(
    `
      SELECT title, to_char(published_on, 'YYYY-MM-DD') AS published_on, content
      FROM posts
      WHERE strpos(title, $1) > 0 OR strpos(content, $1) > 0
      ORDER BY id DESC
    `,
    [keyword]
  );
  //res => search.ejs
  res.render("search", { keyword, posts: rows });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`http://localhost:${port}/ で起動しました`);
  });
}

module.exports = app;
