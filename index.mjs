import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({extended:true}));

const pool = mysql.createPool({
    host: "arfo8ynm6olw6vpn.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "pxadak8hsk41e995",
    password: "iip59xe6feav9gmc",
    database: "d18964m1uguw03f5",
    connectionLimit: 10,
    waitForConnections: true
});

app.get('/', async (req, res) => {
    let sqlAuthors = `SELECT authorId, firstName, lastName FROM authors ORDER BY lastName`;
    const [rowsAuthors] = await pool.query(sqlAuthors);
    let sqlCategories = `SELECT DISTINCT category FROM quotes ORDER BY category`;
    const [rowsCategories] = await pool.query(sqlCategories);

    res.render('home.ejs', { authors: rowsAuthors, categories: rowsCategories, error: null });
});

app.get('/searchByAuthor', async (req, res) => {
    let authorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote FROM authors NATURAL JOIN quotes WHERE authorId LIKE ?`;
    
    const [rows] = await pool.query(sql, authorId)
    console.log(rows);
    res.render('results.ejs', {rows});
});

app.get('/searchByKeyword', async (req, res) => {
    console.log(req);
    let keyword = req.query.keyword;
    if (keyword.length < 3) {
        let errorMessage = "Keyword must be longer than 2 characters";
        let sqlAuthors = `SELECT authorId, firstName, lastName FROM authors ORDER BY lastName`;
        const [rowsAuthors] = await pool.query(sqlAuthors);
        let sqlCategories = `SELECT DISTINCT category FROM quotes ORDER BY category`;
        const [rowsCategories] = await pool.query(sqlCategories);

        res.render('home.ejs', { authors: rowsAuthors, categories: rowsCategories, error: errorMessage });
        return;
    }

    let sql = `SELECT authorId, firstName, lastName, quote, likes FROM authors NATURAL JOIN quotes WHERE quote LIKE ?`;
    let sqlParams = [`%${keyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    console.log(rows);
    res.render('results.ejs', {rows});
});

app.get('/searchByCategory', async (req, res) => {
    let category = req.query.category;
    let sql = `SELECT authorId, firstName, lastName, quote FROM authors NATURAL JOIN quotes WHERE category = ?`;
    const [rows] = await pool.query(sql, [category]);
    console.log(rows);
    res.render('results.ejs', {rows});
});

app.get('/searchByLikes', async (req, res) => {
    let minLikes = req.query.minLikes;
    let maxLikes = req.query.maxLikes;

    let sql = `SELECT authorId, firstName, lastName, quote, likes FROM authors NATURAL JOIN quotes WHERE likes BETWEEN ? AND ? ORDER BY likes DESC`;
    let sqlParams = [minLikes, maxLikes];
    const [rows] = await pool.query(sql, sqlParams);
    console.log(rows);
    res.render('results.ejs', {rows});
});

app.get('/api/authors/:authorId', async (req, res) => {
    let authorId = req.params.authorId;
    let sql = `SELECT * FROM authors WHERE authorid = ?`
    const [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
});

app.get("/dbTest", async(req, res) => {
   try {
        const [rows] = await pool.query("SELECT CURDATE()");
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error!");
    }
});

app.listen(3000, ()=>{
    console.log("Express server running")
})