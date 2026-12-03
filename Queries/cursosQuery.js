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

module.exports = { listarCursos };
