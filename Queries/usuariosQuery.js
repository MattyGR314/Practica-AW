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
    const sql = 'INSERT INTO usuarios (nombre, email, password, foto, rol) VALUES (?, ?, ?, ?, ?)';
    return db.query(sql, [
        usuario.nombre,
        usuario.email,
        usuario.password,
        usuario.foto,
        usuario.rol
    ]);
}

async function obtenerUsuario(db, idUsuario) {
    const rows = await db.query(
        `SELECT id_usuario, nombre, email, foto, rol, activo,
                DATE_FORMAT(fecha_registro, '%d/%m/%Y') AS fecha_registro
         FROM usuarios
         WHERE id_usuario = ?`,
        [idUsuario]
    );
    return rows[0] || null;
}

async function listarRoles(db) {
    const rows = await db.query(
        "SELECT DISTINCT rol FROM usuarios WHERE rol IS NOT NULL AND rol <> '' ORDER BY rol"
    );
    return rows.map((row) => row.rol);
}

async function editarUsuario(db, idUsuario, usuario) {
    const sql = `
        UPDATE usuarios
        SET nombre = ?, email = ?, foto = ?, rol = ?, activo = ?
        WHERE id_usuario = ?
    `;
    return db.query(sql, [
        usuario.nombre,
        usuario.email,
        usuario.foto,
        usuario.rol,
        usuario.activo,
        idUsuario
    ]);
}

async function bajaUsuario(db, idUsuario) {
    return db.query(
        'UPDATE usuarios SET activo = 0 WHERE id_usuario = ? AND activo = 1',
        [idUsuario]
    );
}

async function contarUsuariosActivos(db) {
    try {
        const sql = 'SELECT COUNT(*) AS total FROM usuarios WHERE activo = ?';
        const result = await db.query(sql, [1]);
        return result[0].total;
    } catch (error) {
        console.error('Error contando usuarios activos:', error);
        throw error;
    }
}

async function obtenerUsuarioPorEmail(db, email) {
    if (typeof email !== 'string' || !email.trim()) {
        const error = new Error('Email inválido.');
        error.statusCode = 400;
        throw error;
    }
    const rows = await db.query(
        'SELECT id_usuario, nombre, email, foto, rol, password, activo FROM usuarios WHERE email = ?',
        [email.trim().toLowerCase()]
    );
    return rows[0] || null;
}

module.exports = {
    listarUsuarios,
    altaUsuario,
    obtenerUsuario,
    listarRoles,
    editarUsuario,
    bajaUsuario,
    contarUsuariosActivos,
    obtenerUsuarioPorEmail
};
