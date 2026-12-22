require("dotenv").config();
const mysql = require("mysql2");
const express = require("express");
const bodyParser = require("body-parser");
const renderManage = require("./views/manage");
const app = express();
const encoder = bodyParser.urlencoded({ extended: true });

app.set('view engine', 'ejs');
app.use(express.static("public"));

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  ssl: {
      rejectUnauthorized: false
  }
});

connection.connect(function (error) {
  if (error) throw error;
  else console.log("Connected to UniversityDB successfully!");
});

const tables = [
  "classroom", "department", "course", "instructor", 
  "section", "teaches", "student", "takes", 
  "advisor", "time_slot", "prereq"
];

// Home Route - Dashboard
app.get("/", function (req, res) {
  res.render("dashboard", { tables: tables });
});

// Manage Table Route
app.get("/manage/:table", function (req, res) {
  const table = req.params.table;
  if (!tables.includes(table)) return res.status(404).send("Table not found");

  // Get columns for the table
  connection.query(`SHOW COLUMNS FROM ??`, [table], function(err, cols) {
    if (err) throw err;
    const columns = cols.map(c => c.Field);
    
    // Get all rows
    connection.query(`SELECT * FROM ??`, [table], function (err, result) {
      if (err) throw err;
      res.send(renderManage({ table: table, columns: columns, data: result, error: null }));
    });
  });
});

// Insert Data Route
app.post("/manage/:table", encoder, function (req, res) {
  const table = req.params.table;
  if (!tables.includes(table)) return res.status(404).send("Table not found");

  const data = req.body;
  const columns = Object.keys(data);
  const values = Object.values(data);
  
  // Create placeholders ?
  const placeholders = values.map(() => "?").join(",");

  const sql = `INSERT INTO ?? (${columns.join(',')}) VALUES (${placeholders})`;
  
  connection.query(sql, [table, ...values], function (err, result) {
    if (err) {
      console.log(err);
      // Fetch data again to render with error
      connection.query(`SHOW COLUMNS FROM ??`, [table], function(errCols, cols) {
        const colNames = cols.map(c => c.Field);
        connection.query(`SELECT * FROM ??`, [table], function (errRows, rows) {
          res.send(renderManage({ table: table, columns: colNames, data: rows, error: "Error inserting data. Check constraints." }));
        });
      });
    } else {
      res.redirect(`/manage/${table}`);
    }
  });
});

// Search Data Route
app.post("/search/:table", encoder, function (req, res) {
  const table = req.params.table;
  const search = req.body.search;
  if (!tables.includes(table)) return res.status(404).send("Table not found");

  connection.query(`SHOW COLUMNS FROM ??`, [table], function(err, cols) {
    if (err) throw err;
    const columns = cols.map(c => c.Field);
    
    // Construct search query
    let whereClause = columns.map(c => `${c} LIKE ?`).join(' OR ');
    let searchValues = columns.map(() => `%${search}%`);
    searchValues.unshift(table); // for ??

    connection.query(`SELECT * FROM ?? WHERE ${whereClause}`, searchValues, function (err, result) {
      if (err) throw err;
      res.send(renderManage({ table: table, columns: columns, data: result, error: null }));
    });
  });
});

// Custom SQL Query Route
app.get("/query", function (req, res) {
  res.render("query", { query: '', columns: [], data: [], error: null });
});

app.post("/query", encoder, function (req, res) {
  const sqlQuery = req.body.query;
  connection.query(sqlQuery, function (err, result, fields) {
    if (err) {
      res.render("query", { query: sqlQuery, columns: [], data: [], error: err.sqlMessage || "Error executing query" });
    } else {
      let columns = [];
      let data = [];
      if (Array.isArray(result) && result.length > 0) {
          // SELECT queries return an array of objects
          columns = Object.keys(result[0]);
          data = result;
      } else if (Array.isArray(result) && result.length === 0) {
          // Empty result set
          if (fields && fields.length > 0) {
              columns = fields.map(f => f.name);
          }
      } else {
          // INSERT, UPDATE, DELETE return an object
          columns = ['Message', 'Affected Rows', 'Changed Rows', 'Insert Id'];
          data = [{
              'Message': result.message || 'Success',
              'Affected Rows': result.affectedRows,
              'Changed Rows': result.changedRows || 0,
              'Insert Id': result.insertId
          }];
      }
      res.render("query", { query: sqlQuery, columns: columns, data: data, error: null });
    }
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
