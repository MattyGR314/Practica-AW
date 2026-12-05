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
            throw errorDeSolicitud('El curso seleccionado no existe.', 404);
        }
        if (cursos[0].estado !== 'activo') {
            throw errorDeSolicitud('No se puede matricular en un curso inactivo.', 409);
        }

        const usuarios = await connection.query(
            'SELECT rol, activo FROM usuarios WHERE id_usuario = ? FOR UPDATE',
            [idUsuario]
        );
        if (usuarios.length === 0) {
            throw errorDeSolicitud('El usuario seleccionado no existe.', 404);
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
        if (existentes.length > 0 && existentes[0].estado === 'activa') {
            throw errorDeSolicitud('El alumno ya está matriculado en este curso.', 409);
        }

        const recuentos = await connection.query(
            "SELECT COUNT(*) AS total FROM matriculas WHERE id_curso = ? AND estado = 'activa'",
            [idCurso]
        );
        if (Number(recuentos[0].total) >= Number(cursos[0].plazas)) {
            throw errorDeSolicitud('El curso no tiene plazas disponibles.', 409);
        }

        let resultado;
        if (existentes.length > 0) {
            const idMatricula = existentes[0].id_matricula;
            await connection.query(
                `UPDATE matriculas
                 SET estado = 'activa', fecha_matricula = CURRENT_TIMESTAMP
                 WHERE id_matricula = ?`,
                [idMatricula]
            );
            resultado = { insertId: idMatricula, reactivada: true };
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
            throw errorDeSolicitud('El curso seleccionado no existe.', 404);
        }

        const usuarios = await connection.query(
            'SELECT rol, activo FROM usuarios WHERE id_usuario = ? FOR UPDATE',
            [idUsuario]
        );
        if (usuarios.length === 0) {
            throw errorDeSolicitud('El alumno seleccionado no existe.', 404);
        }
        if (usuarios[0].rol !== 'alumno') {
            throw errorDeSolicitud('Solo se puede matricular a un alumno.', 409);
        }

        const matriculas = await connection.query(
            'SELECT id_matricula FROM matriculas WHERE id_matricula = ? FOR UPDATE',
            [idMatricula]
        );
        if (matriculas.length === 0) {
            throw errorDeSolicitud('La matrícula no existe.', 404);
        }

        if (estado === 'activa') {
            if (Number(usuarios[0].activo) !== 1) {
                throw errorDeSolicitud('Solo los alumnos activos pueden tener una matrícula activa.', 409);
            }
            if (cursos[0].estado !== 'activo') {
                throw errorDeSolicitud('No se puede activar una matrícula de un curso inactivo.', 409);
            }

            const duplicadas = await connection.query(
                `SELECT id_matricula
                 FROM matriculas
                 WHERE id_usuario = ? AND id_curso = ?
                   AND estado = 'activa' AND id_matricula <> ?
                 FOR UPDATE`,
                [idUsuario, idCurso, idMatricula]
            );
            if (duplicadas.length > 0) {
                throw errorDeSolicitud('El alumno ya tiene una matrícula activa en ese curso.', 409);
            }

            const recuentos = await connection.query(
                `SELECT COUNT(*) AS total
                 FROM matriculas
                 WHERE id_curso = ? AND estado = 'activa' AND id_matricula <> ?`,
                [idCurso, idMatricula]
            );
            if (Number(recuentos[0].total) >= Number(cursos[0].plazas)) {
                throw errorDeSolicitud('El curso no tiene plazas disponibles.', 409);
            }
        }

        const resultado = await connection.query(
            `UPDATE matriculas
             SET id_usuario = ?, id_curso = ?, fecha_matricula = ?, estado = ?
             WHERE id_matricula = ?`,
            [idUsuario, idCurso, fechaMatricula, estado, idMatricula]
        );

        await connection.commit();
        transaccionIniciada = false;
        return resultado;
    } catch (error) {
        if (transaccionIniciada) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Error revirtiendo la edición de matrícula:', rollbackError);
            }
        }
        throw error;
    } finally {
        connection.release();
    }
}

module.exports = {
    listarMatriculas,
    obtenerMatricula,
    altaMatricula,
    editarMatricula,
    bajaMatricula,
    contarMatriculasActivas
};
