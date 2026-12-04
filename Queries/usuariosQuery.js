async function listarUsuarios(db) {
    try {
        const sql = `
            SELECT id_usuario AS id, nombre, email AS correo, foto AS img, rol,
                   fecha_registro AS fechaAlta,
                   CASE WHEN activo = 1 THEN 'Activo' ELSE 'Inactivo' END AS estado
            FROM usuarios
            ORDER BY id_usuario
        `;
        return await db.query(sql);
    } catch (error) {
        console.error('Error listando usuarios:', error);
        throw error;
    }
}

async function altaUsuario(db, usuario) {
    const sql = 'INSERT INTO usuarios (nombre, email, password, foto) VALUES (?, ?, ?, ?)';
    return db.query(sql, [usuario.nombre, usuario.email, usuario.password, usuario.foto]);
}

async function bajaUsuario(db, idUsuario) {
    return db.query(
        'UPDATE usuarios SET activo = 0 WHERE id_usuario = ? AND activo = 1',
        [idUsuario]
    );
}

module.exports = { listarUsuarios, altaUsuario, bajaUsuario };
