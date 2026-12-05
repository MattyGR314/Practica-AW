async function listarMatriculas(db) {
    try {
        const sql = `
            SELECT m.id_matricula AS id, u.nombre AS nombre,
                   c.nombre AS curso, m.fecha_matricula AS fechaMatricula,
                   m.estado
            FROM matriculas m
            INNER JOIN usuarios u ON u.id_usuario = m.id_usuario
            INNER JOIN cursos c ON c.id_curso = m.id_curso
            ORDER BY m.id_matricula
        `;
        return await db.query(sql);
    } catch (error) {
        console.error('Error listando matrículas:', error);
        throw error;
    }
}

async function obtenerMatricula(db, idMatricula) {
    const sql = `
        SELECT id_matricula, id_usuario, id_curso,
               DATE_FORMAT(fecha_matricula, '%Y-%m-%d') AS fecha_matricula,
               estado
        FROM matriculas
        WHERE id_matricula = ?
    `;
    const rows = await db.query(sql, [idMatricula]);
    return rows[0] || null;
}

function errorDeSolicitud(mensaje, statusCode) {
    const error = new Error(mensaje);
    error.statusCode = statusCode;
    return error;
}

async function altaMatricula(db, idUsuario, idCurso) {
    const connection = await db.getConnection();
    let transaccionIniciada = false;

    try {
        await connection.beginTransaction();
        transaccionIniciada = true;

        const cursos = await connection.query(
            'SELECT estado, plazas FROM cursos WHERE id_curso = ? FOR UPDATE',
            [idCurso]
        );
        if (cursos.length === 0) {
            throw errorDeSolicitud('El curso no existe.', 404);
        }
        if (cursos[0].estado !== 'activo') {
            throw errorDeSolicitud('No puedes matricularte en un curso inactivo.', 409);
        }

        const usuarios = await connection.query(
            'SELECT rol, activo FROM usuarios WHERE id_usuario = ? FOR UPDATE',
            [idUsuario]
        );
        if (usuarios.length === 0) {
            throw errorDeSolicitud('El usuario no existe.', 404);
        }
        if (usuarios[0].rol !== 'alumno' || Number(usuarios[0].activo) !== 1) {
            throw errorDeSolicitud('Solo los alumnos activos pueden matricularse.', 409);
        }

        const existentes = await connection.query(
            `SELECT id_matricula, estado
             FROM matriculas
             WHERE id_usuario = ? AND id_curso = ?
             FOR UPDATE`,
            [idUsuario, idCurso]
        );
        const matriculaExistente = existentes[0] || null;
        if (matriculaExistente && matriculaExistente.estado === 'activa') {
            throw errorDeSolicitud('Ya estás matriculado en este curso.', 409);
        }

        const recuentos = await connection.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
            [idCurso]
        );
        if (Number(recuentos[0].total) >= Number(cursos[0].plazas)) {
            throw errorDeSolicitud('No hay plazas disponibles para este curso.', 409);
        }

        let resultado;
        if (matriculaExistente) {
            await connection.query(
                `UPDATE matriculas
                 SET estado = 'activa', fecha_matricula = CURRENT_TIMESTAMP
                 WHERE id_matricula = ?`,
                [matriculaExistente.id_matricula]
            );
            resultado = { insertId: matriculaExistente.id_matricula, reactivada: true };
        } else {
            resultado = await connection.query(
                "INSERT INTO matriculas (id_usuario, id_curso, estado) VALUES (?, ?, 'activa')",
                [idUsuario, idCurso]
            );
        }

        await connection.commit();
        transaccionIniciada = false;
        return resultado;
    } catch (error) {
        if (transaccionIniciada) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Error revirtiendo la transacción de matrícula:', rollbackError);
            }
        }
        throw error;
    } finally {
        connection.release();
    }
}

async function bajaMatricula(db, idMatricula) {
    return db.query(
        "UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ? AND estado = 'activa'",
        [idMatricula]
    );
}

async function bajaMatriculaPorUsuario(db, idMatricula, idUsuario) {
    return db.query(
        "UPDATE matriculas SET estado = 'cancelada' WHERE id_matricula = ? AND id_usuario = ? AND estado = 'activa'",
        [idMatricula, idUsuario]
    );
}

async function contarMatriculasActivas(db) {
    try {
        const sql = 'SELECT COUNT(*) AS total FROM matriculas WHERE estado = ?';
        const result = await db.query(sql, ['activa']);
        return result[0].total;
    } catch (error) {
        console.error('Error contando matrículas activas:', error);
        throw error;
    }
}

async function editarMatricula(db, idMatricula, idUsuario, idCurso, fechaMatricula, estado) {
    return db.query(
        `UPDATE matriculas
         SET id_usuario = ?, id_curso = ?, fecha_matricula = ?, estado = ?
         WHERE id_matricula = ?`,
        [idUsuario, idCurso, fechaMatricula, estado, idMatricula]
    );
}

async function matriculaPorCursoNombre(db, usuario, curso) {
    try{
        const id_matricula = await db.query(
            `SELECT m.id_matricula
            FROM matriculas m WHERE m.id_usuario = ? AND m.id_curso = ?`, [usuario, curso]);
        return id_matricula.length > 0 ? id_matricula[0] : null;
    } catch (error) {
        console.error('Error obteniendo matrícula por nombre de curso:', error);
        throw error;
    }
}

async function contarMatriculasPorCurso(db, idCurso) {
    try {
        const sql = `
            SELECT COUNT(*) AS total
            FROM matriculas m
            WHERE m.id_curso = ? AND m.estado = 'activa'
        `;
        const result = await db.query(sql, [idCurso]);
        return result[0].total;
    } catch (error) {
        console.error('Error contando matrículas por curso:', error);
        throw error;
    }
}

async function listarMatriculasPorUsuario(db, idUsuario) {
    try {
        const sql = `
            SELECT m.id_matricula, m.estado,
                   DATE_FORMAT(m.fecha_matricula, '%d/%m/%Y') AS fecha_matricula,
                   c.nombre AS nombre_curso
            FROM matriculas m
            JOIN cursos c ON m.id_curso = c.id_curso
            WHERE m.id_usuario = ? AND m.estado = 'activa'
            ORDER BY m.fecha_matricula DESC
        `;
        const result = await db.query(sql, [idUsuario]);
        return result;
    } catch (error) {
        console.error('Error listando matrículas por usuario:', error);
        throw error;
    }
}

module.exports = {
    listarMatriculas,
    obtenerMatricula,
    altaMatricula,
    editarMatricula,
    bajaMatricula,
    bajaMatriculaPorUsuario,
    contarMatriculasActivas,
    matriculaPorCursoNombre,
    contarMatriculasPorCurso,
    listarMatriculasPorUsuario
};
