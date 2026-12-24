const express = require("express");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";

// Middleware to parse incoming JSON request bodies (before routes)
app.use(express.json());

// Handle malformed JSON bodies gracefully
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Invalid JSON payload" });
  }
  next(err);
});

// Define Mongoose schema and model (before routes)
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [1, "Age must be a positive number"],
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    branch: {
      type: String,
      required: [true, "Branch is required"],
      trim: true,
    },
  },
  {
    collection: "students",
  }
);

const Student = mongoose.model("Student", studentSchema);

// Root health check route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Student CRUD API is running",
    database: "studentDB",
    collection: "students",
  });
});

// CREATE - Add a new student
app.post("/students", async (req, res) => {
  try {
    const student = new Student(req.body);
    const savedStudent = await student.save();
    return res.status(201).json(savedStudent);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        error: "Validation failed",
        details: messages,
      });
    }
    return res.status(500).json({
      error: "Failed to create student",
      details: err.message,
    });
  }
});

// READ - Get all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find();
    return res.status(200).json(students);
  } catch (err) {
    return res.status(500).json({
      error: "Failed to fetch students",
      details: err.message,
    });
  }
});

// UPDATE - Update an existing student by MongoDB _id using $set
app.put("/students/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid student ID format" });
  }

  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ error: "Student not found" });
    }

    return res.status(200).json(updatedStudent);
  } catch (err) {
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        error: "Validation failed",
        details: messages,
      });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid student ID or field value" });
    }
    return res.status(500).json({
      error: "Failed to update student",
      details: err.message,
    });
  }
});

// DELETE - Delete a student by MongoDB _id
app.delete("/students/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid student ID format" });
  }

  try {
    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({ error: "Student not found" });
    }

    return res.status(200).json({
      message: "Student deleted successfully",
      student: deletedStudent,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ error: "Invalid student ID format" });
    }
    return res.status(500).json({
      error: "Failed to delete student",
      details: err.message,
    });
  }
});

// Connect to MongoDB first, then start the Express server
async function startServer() {
  try {
    await mongoose.connect(MONGO_URI, { dbName: "studentDB" });
    console.log("Connected to MongoDB (database: studentDB)");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

startServer();
