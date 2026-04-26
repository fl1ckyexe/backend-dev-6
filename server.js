const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

let students = [
  { id: 1, name: "Ященко Кирило", group: "ІА-33" },
  { id: 2, name: "Мороз Олена", group: "ІА-32" }
];

app.get("/", (req, res) => {
  res.send("Hello from Node.js server");
});

app.get("/students", (req, res) => {
  res.json(students);
});

app.post("/students", (req, res) => {
  const { id, name, group } = req.body;
  if (!id || !name || !group) {
    return res.status(400).json({ message: "Fields id, name and group are required" });
  }
  if (students.some(student => student.id === Number(id))) {
    return res.status(409).json({ message: "Student with this id already exists" });
  }
  const newStudent = { id: Number(id), name, group };
  students.push(newStudent);
  res.status(201).json(newStudent);
});

app.put("/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const student = students.find(item => item.id === id);
  if (!student) {
    return res.status(404).json({ message: "Student not found" });
  }
  student.name = req.body.name ?? student.name;
  student.group = req.body.group ?? student.group;
  res.json(student);
});

app.delete("/students/:id", (req, res) => {
  const id = Number(req.params.id);
  const initialLength = students.length;
  students = students.filter(item => item.id !== id);
  if (students.length === initialLength) {
    return res.status(404).json({ message: "Student not found" });
  }
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
