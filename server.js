const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static("."));

const studentsFilePath = path.join(__dirname, "students.json");

async function readStudents() {
  try {
    const data = await fs.readFile(studentsFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    throw new Error("Failed to read students file");
  }
}

async function writeStudents(students) {
  try {
    await fs.writeFile(studentsFilePath, JSON.stringify(students, null, 2));
  } catch (error) {
    throw new Error("Failed to write students file");
  }
}

app.get("/students", async (req, res) => {
  try {
    const data = await readStudents();
    res.json(data.students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/students", async (req, res) => {
  try {
    const data = await readStudents();
    const newStudent = req.body;
    const newId =
      data.students.length > 0
        ? Math.max(...data.students.map((s) => s.id)) + 1
        : 1;
    newStudent.id = newId;
    if (typeof newStudent.skills === "string") {
      newStudent.skills = newStudent.skills.split(",").map((s) => s.trim());
    }
    data.students.push(newStudent);
    await writeStudents(data);
    res.status(201).json(newStudent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/students/:id", async (req, res) => {
  try {
    const data = await readStudents();
    const id = parseInt(req.params.id);
    const studentIndex = data.students.findIndex((s) => s.id === id);
    if (studentIndex === -1) {
      return res.status(404).json({ error: "Student not found" });
    }
    const updates = req.body;
    Object.keys(updates).forEach((key) => {
      if (key === "skills" && typeof updates.skills === "string") {
        data.students[studentIndex][key] = updates.skills
          .split(",")
          .map((s) => s.trim());
      } else {
        data.students[studentIndex][key] = updates[key];
      }
    });
    await writeStudents(data);
    res.json(data.students[studentIndex]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/students/:id", async (req, res) => {
  try {
    const data = await readStudents();
    const id = parseInt(req.params.id);
    const studentIndex = data.students.findIndex((s) => s.id === id);
    if (studentIndex === -1) {
      return res.status(404).json({ error: "Student not found" });
    }
    const deletedStudent = data.students.splice(studentIndex, 1)[0];
    await writeStudents(data);
    res.json(deletedStudent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
