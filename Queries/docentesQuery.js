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

async function altaDocente(db, docente) {
    const sql = `
        INSERT INTO docentes (nombre, email, especialidad, telefono, foto)
        VALUES (?, ?, ?, ?, ?)
    `;
    return db.query(sql, [
        docente.nombre,
        docente.email,
        docente.especialidad,
        docente.telefono,
        docente.foto
    ]);
}

async function obtenerDocente(db, idDocente) {
    const rows = await db.query(
        'SELECT id_docente, nombre, email, especialidad, telefono, foto, activo FROM docentes WHERE id_docente = ?',
        [idDocente]
    );
    return rows[0] || null;
}

async function editarDocente(db, idDocente, docente) {
    const sql = `
        UPDATE docentes
        SET nombre = ?, email = ?, especialidad = ?, telefono = ?, foto = ?, activo = ?
        WHERE id_docente = ?
    `;
    return db.query(sql, [
        docente.nombre,
        docente.email,
        docente.especialidad,
        docente.telefono,
        docente.foto,
        docente.activo,
        idDocente
    ]);
}

async function bajaDocente(db, idDocente) {
    return db.query(
        'UPDATE docentes SET activo = 0 WHERE id_docente = ? AND activo = 1',
        [idDocente]
    );
}

async function contarDocentesActivos(db) {
    try {
        const sql = 'SELECT COUNT(*) AS total FROM docentes WHERE activo = ?';
        const result = await db.query(sql, [1]);
        return result[0].total;
    } catch (error) {
        console.error('Error contando docentes activos:', error);
        throw error;
    }
}

module.exports = {
    listarDocentes,
    altaDocente,
    obtenerDocente,
    editarDocente,
    bajaDocente,
    contarDocentesActivos
};
