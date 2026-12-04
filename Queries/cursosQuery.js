async function listarCursos(db) {
    try {
        const sql = `
            SELECT c.id_curso AS id, c.nombre, c.descripcion,
                   d.nombre AS docente, a.nombre AS aula,
                   c.fecha_inicio AS fechaInicio, c.fecha_fin AS fechaFin,
                   c.horario, c.plazas AS maxPlazas, c.estado,
                   c.imagen AS img
            FROM cursos c
            INNER JOIN docentes d ON d.id_docente = c.id_docente
            INNER JOIN aulas a ON a.id_aula = c.id_aula
            ORDER BY c.id_curso
        `;
        return await db.query(sql);
    } catch (error) {
        console.error('Error listando cursos:', error);
        throw error;
    }
}

async function obtenerDatosAlta(db, idDocente, idAula) {
    const sql = `
        SELECT d.activo AS docenteActivo, a.estado AS estadoAula, a.capacidad
        FROM docentes d
        INNER JOIN aulas a ON a.id_aula = ?
        WHERE d.id_docente = ?
    `;
    const rows = await db.query(sql, [idAula, idDocente]);
    return rows[0] || null;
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

module.exports = { listarCursos, obtenerDatosAlta, altaCurso, bajaCurso, obtenerDatosCurso };
