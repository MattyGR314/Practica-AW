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

module.exports = { listarMatriculas };
