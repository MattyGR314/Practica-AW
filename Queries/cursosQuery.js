async function listarCursos(db) {
    try {
        const sql = `
            SELECT c.id_curso AS id, c.nombre, c.descripcion,
                   d.nombre AS docente, a.nombre AS aula,
                   c.fecha_inicio AS fechaInicio, c.fecha_fin AS fechaFin,
                   c.horario, c.plazas AS maxPlazas, c.estado,
                   (SELECT COUNT(*)
                    FROM matriculas m
                    WHERE m.id_curso = c.id_curso AND m.estado = 'activa'
                   ) AS plazasOcupadas,
                   c.imagen AS img
            FROM cursos c
            INNER JOIN docentes d ON d.id_docente = c.id_docente
            INNER JOIN aulas a ON a.id_aula = c.id_aula
            ORDER BY c.id_curso
        `;
        const cursos = await db.query(sql);
        return cursos.map((curso) => ({
            ...curso,
            plazasOcupadas: Number(curso.plazasOcupadas)
        }));
    } catch (error) {
        console.error('Error listando cursos:', error);
        throw error;
    }
}

async function altaCurso(db, curso) {
    const sql = `
        INSERT INTO cursos
            (id_docente, id_aula, nombre, descripcion, fecha_inicio,
             fecha_fin, horario, plazas, imagen)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    return db.query(sql, [
        curso.id_docente,
        curso.id_aula,
        curso.nombre,
        curso.descripcion,
        curso.fecha_inicio,
        curso.fecha_fin,
        curso.horario,
        curso.plazas,
        curso.imagen
    ]);
}

async function obtenerCurso(db, idCurso) {
    const sql = `
        SELECT id_curso, id_docente, id_aula, nombre, descripcion,
               DATE_FORMAT(fecha_inicio, '%Y-%m-%d') AS fecha_inicio,
               DATE_FORMAT(fecha_fin, '%Y-%m-%d') AS fecha_fin,
               horario, plazas, estado, imagen
        FROM cursos
        WHERE id_curso = ?
    `;
    const rows = await db.query(sql, [idCurso]);
    return rows[0] || null;
}

async function editarCurso(db, idCurso, curso) {
    const sql = `
        UPDATE cursos
        SET id_docente = ?, id_aula = ?, nombre = ?, descripcion = ?,
            fecha_inicio = ?, fecha_fin = ?, horario = ?, plazas = ?,
            estado = ?, imagen = ?
        WHERE id_curso = ?
    `;
    return db.query(sql, [
        curso.id_docente,
        curso.id_aula,
        curso.nombre,
        curso.descripcion,
        curso.fecha_inicio,
        curso.fecha_fin,
        curso.horario,
        curso.plazas,
        curso.estado,
        curso.imagen,
        idCurso
    ]);
}

async function bajaCurso(db, idCurso) {
    return db.query(
        "UPDATE cursos SET estado = 'inactivo' WHERE id_curso = ? AND estado = 'activo'",
        [idCurso]
    );
}

async function obtenerDatosCurso(db, idCurso) {
    const sql = `
        SELECT c.id_curso,
        c.nombre,
        c.descripcion,
        d.nombre AS docente,
        a.nombre AS aula,
        c.imagen,
        c.fecha_inicio AS fecha_inicio,
        c.fecha_fin AS fecha_fin,
        c.horario,
        c.plazas,
        c.estado
        FROM cursos c
        JOIN docentes d ON d.id_docente = c.id_docente
        JOIN aulas a ON a.id_aula = c.id_aula
        WHERE c.id_curso = ?
    `;
    const rows = await db.query(sql, [idCurso]);
    return rows[0] || null;
}

async function contarCursosActivos(db) {
    try {
        const sql = 'SELECT COUNT(*) AS total FROM cursos WHERE estado = ?';
        const result = await db.query(sql, ['activo']);
        return result[0].total;
    } catch (error) {
        console.error('Error contando cursos activos:', error);
        throw error;
    }
}

async function listarCursosActivosPorDocente(db) {
    try {
        const sql = `
            SELECT id_docente, nombre
            FROM cursos
            WHERE estado = 'activo'
            ORDER BY id_docente, nombre, id_curso
        `;
        return await db.query(sql);
    } catch (error) {
        console.error('Error listando cursos activos por docente:', error);
        throw error;
    }
}

async function obtenerCursoPorDocente(db, idDocente) {
    try {
    const sql = "SELECT COUNT(*) AS total FROM cursos WHERE id_docente = ? AND estado = 'activo'";
    const result = await db.query(sql, [idDocente]);
    return result[0].total;
    } catch (error) {
        console.error('Error leyendo cursos por docente', error);
        throw error;
    }
}

async function obtenerCursoPorAula(db, idAula) {
    try {
        const sql = 'SELECT COUNT(*) AS total FROM cursos WHERE id_aula = ?';
        const result = await db.query(sql, [idAula]);
        return result[0].total;
    } catch (error) {
        console.error('Error leyendo cursos por aula:', error);
        throw error;
    }
}

module.exports = {
    listarCursos,
    altaCurso,
    obtenerCurso,
    editarCurso,
    bajaCurso,
    obtenerDatosCurso,
    contarCursosActivos,
    listarCursosActivosPorDocente,
    obtenerCursoPorDocente,
    obtenerCursoPorAula
};
