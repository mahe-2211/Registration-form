const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  port: 3307,
  multipleStatements: true,
});

const schemaPath = path.join(__dirname, "..", "schema.sql");
const schema = fs.readFileSync(schemaPath, "utf8");

connection.query(schema, (err) => {
  if (err) {
    console.error("Database setup failed:", err.message);
    process.exit(1);
  }

  console.log("Database 'student_db' and 'students' table created successfully.");
  connection.end();
});
