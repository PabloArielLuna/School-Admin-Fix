const { ApiError, sendAccountVerificationEmail } = require("../../utils");
const { findAllStudents, findStudentDetail, findStudentToSetStatus, addOrUpdateStudent } = require("./students-repository");
const { findUserById } = require("../../shared/repository");

// Esta función es redundante si findStudentDetail ya comprueba el usuario.
// La dejo por si la usas, pero la quité de getStudentDetail para ahorrar una consulta a la BD.
const checkStudentId = async (id) => {
    const isStudentFound = await findUserById(id);
    if (!isStudentFound) {
        throw new ApiError(404, "Student not found");
    }
}

const getAllStudents = async (payload) => {
    // CAMBIO: Quitado el 'if (students.length <= 0)'.
    // Una lista vacía no es un error 404. Es un éxito (Status 200) con 0 resultados.
    // El frontend debe manejar el mensaje "No se encontraron estudiantes".
    const students = await findAllStudents(payload);
    return students;
}

const getStudentDetail = async (id) => {
    // CAMBIO: Simplificado. Solo llamamos a findStudentDetail.
    // Si no encuentra nada, lanzamos el 404. Esto ahorra una consulta a la BD.
    const student = await findStudentDetail(id);
    if (!student) {
        throw new ApiError(404, "Student not found");
    }

    return student;
}

const addNewStudent = async (payload) => {
    const ADD_STUDENT_AND_EMAIL_SEND_SUCCESS = "Student added and verification email sent successfully.";
    const ADD_STUDENT_AND_BUT_EMAIL_SEND_FAIL = "Student added, but failed to send verification email.";
    
    try {
        const result = await addOrUpdateStudent(payload);
        if (!result.status) {
            // Esto es para errores controlados devueltos por el repositorio
            throw new ApiError(500, result.message);
        }

        try {
            await sendAccountVerificationEmail({ userId: result.userId, userEmail: payload.email });
            return { message: ADD_STUDENT_AND_EMAIL_SEND_SUCCESS };
        } catch (emailError) {
            // CAMBIO: Es bueno loguear el error de email también
            console.error("### ERROR AL ENVIAR EMAIL ###", emailError);
            return { message: ADD_STUDENT_AND_BUT_EMAIL_SEND_FAIL }
        }
    } catch (error) {
        // ---
        // CAMBIO PRINCIPAL (AQUÍ ESTABA TU ERROR):
        // Ahora mostramos el error real de la base de datos en la consola
        // y lo pasamos al ApiError para que el frontend pueda verlo (si quieres).
        // ---
        console.error("### ERROR REAL DE LA BD (addStudent) ###", error);
        throw new ApiError(500, error.message || "Unable to add student");
    }
}

const updateStudent = async (payload) => {
    // CAMBIO: Añadido try...catch. Sin esto, cualquier error de la BD
    // (ej. email duplicado) rompería el servidor.
    try {
        const result = await addOrUpdateStudent(payload);
        if (!result.status) {
            throw new ApiError(500, result.message);
        }
        return { message: result.message };
    } catch (error) {
        console.error("### ERROR REAL DE LA BD (updateStudent) ###", error);
        throw new ApiError(500, error.message || "Unable to update student");
    }
}

const setStudentStatus = async ({ userId, reviewerId, status }) => {
    // CAMBIO: Añadido try...catch.
    try {
        await checkStudentId(userId); // Está bien chequear si existe primero.

        const affectedRow = await findStudentToSetStatus({ userId, reviewerId, status });
        if (affectedRow <= 0) {
            throw new ApiError(500, "Unable to change student status");
        }

        return { message: "Student status changed successfully" };
    } catch (error) {
        console.error("### ERROR REAL DE LA BD (setStudentStatus) ###", error);
        throw new ApiError(error.statusCode || 500, error.message || "Unable to set student status");
    }
}

module.exports = {
    getAllStudents,
    getStudentDetail,
    addNewStudent,
    setStudentStatus,
    updateStudent,
};