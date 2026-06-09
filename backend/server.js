const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Student Registration Backend Running");
});

app.get("/api/students", (req, res) => {
  db.query("SELECT * FROM students ORDER BY id DESC", (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }
    res.json(result);
  });
});

app.get("/api/students/check-register/:registerNumber", (req, res) => {
  const { registerNumber } = req.params;
  const { excludeId } = req.query;

  let sql = "SELECT id FROM students WHERE register_number = ?";
  const params = [registerNumber];

  if (excludeId) {
    sql += " AND id != ?";
    params.push(excludeId);
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }
    res.json({ exists: result.length > 0 });
  });
});

app.get("/api/students/:id", (req, res) => {
  const { id } = req.params;

  db.query("SELECT * FROM students WHERE id = ?", [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }
    if (result.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(result[0]);
  });
});

app.post("/api/students", (req, res) => {
  const {
    first_name,
    last_name,
    register_number,
    date_of_birth,
    branch,
    department,
    father_name,
    mother_name,
    email,
  } = req.body;

  const sql = `
    INSERT INTO students
    (first_name, last_name, register_number, date_of_birth, branch, department, father_name, mother_name, email)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      first_name,
      last_name,
      register_number,
      date_of_birth,
      branch,
      department,
      father_name,
      mother_name,
      email,
    ],
    (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ message: "Register number already exists" });
        }
        return res.status(500).json({ message: err.message });
      }

      res.status(201).json({
        success: true,
        message: "Student Added Successfully",
      });
    }
  );
});

app.put("/api/students/:id", (req, res) => {
  const { id } = req.params;
  const {
    first_name,
    last_name,
    register_number,
    date_of_birth,
    branch,
    department,
    father_name,
    mother_name,
    email,
  } = req.body;

  const sql = `
    UPDATE students
    SET first_name=?,
        last_name=?,
        register_number=?,
        date_of_birth=?,
        branch=?,
        department=?,
        father_name=?,
        mother_name=?,
        email=?
    WHERE id=?
  `;

  db.query(
    sql,
    [
      first_name,
      last_name,
      register_number,
      date_of_birth,
      branch,
      department,
      father_name,
      mother_name,
      email,
      id,
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Student not found" });
      }

      res.json({
        success: true,
        message: "Student Updated Successfully",
      });
    }
  );
});

app.delete("/api/students/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM students WHERE id = ?", [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({
      success: true,
      message: "Student Deleted Successfully",
    });
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
