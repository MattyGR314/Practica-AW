async function listarDocentes(db) {
    try {
        const sql = `
            SELECT id_docente AS id, nombre, email AS correo,
                   especialidad, telefono, foto AS img, activo,
                   CASE WHEN activo = 1 THEN 'Activo' ELSE 'Inactivo' END AS estado
            FROM docentes
            ORDER BY id_docente
        `;
        return await db.query(sql);
    } catch (error) {
        console.error('Error listando docentes:', error);
        throw error;
    }
}

module.exports = { listarDocentes };
