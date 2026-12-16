# 第21回 簡易ブログ

Express・EJS・PostgreSQL を使った記事一覧、投稿、キーワード検索の演習です。

## ローカルで動かす

PostgreSQL に `stage21_blog` データベースを用意し、`psql -d stage21_blog -f schema.sql` でテーブルを作ります。`npm ci` のあとに `node app.js` を実行し、`http://localhost:3000/` を開きます。

## Vercel で動かす

公開用の PostgreSQL で `schema.sql` を実行し、Vercel の Production 環境変数 `DATABASE_URL` に接続文字列を設定してデプロイします。

<!-- Verify the GitHub push triggers a Vercel preview. -->

<!-- Vercel preview branch verification. -->
