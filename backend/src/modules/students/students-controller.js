const asyncHandler = require("express-async-handler");
const {
    getAllStudents,
    addNewStudent,
    getStudentDetail,
    setStudentStatus,
    updateStudent,
} = require("./students-service");

// ✅ Get all students
const handleGetAllStudents = asyncHandler(async (req, res) => {
    const students = await getAllStudents();
    res.status(200).json(students);
});

// ✅ Add new student
const handleAddStudent = asyncHandler(async (req, res) => {
    const data = req.body;
    const newStudent = await addNewStudent(data);
    res.status(201).json(newStudent);
});

// ✅ Update student
const handleUpdateStudent = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    const updatedStudent = await updateStudent(id, data);
    res.status(200).json(updatedStudent);
});

// ✅ Get student detail
const handleGetStudentDetail = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const student = await getStudentDetail(id);
    if (!student) {
        res.status(404);
        throw new Error("Student not found");
    }
    res.status(200).json(student);
});

// ✅ Change student status (e.g., active/inactive)
const handleStudentStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const result = await setStudentStatus(id, status);
    res.status(200).json(result);
});

module.exports = {
    handleGetAllStudents,
    handleGetStudentDetail,
    handleAddStudent,
    handleStudentStatus,
    handleUpdateStudent,
};

