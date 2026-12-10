async function listarAulas(db) {
    try {
        const sql = 'SELECT * FROM aulas';
        const aulas = await db.query(sql);
        return aulas;
    } catch (error) {
        console.error('Error listando aulas:', error);
        throw error;
    }
};

async function altaAula(db, nombre, edificio, planta, capacidad, equipamiento, foto) {
    try {
        const sql = 'INSERT INTO aulas (nombre, edificio, planta, capacidad, equipamiento, estado, foto) VALUES (?, ?, ?, ?, ?, ?, ?)';
        const result = await db.query(sql, [nombre, edificio, planta, capacidad, equipamiento, 'activa', foto]);
        console.log('ID GENERADO:', result.insertId);
        return result;
    } catch (error) {
        console.error('Error dando de alta el aula:', error);
        throw error;
    }
}

async function bajaAula(db, id_aula) {
    try {
        const sql = 'UPDATE aulas SET estado = ? WHERE id_aula = ?';
        const result = await db.query(sql, ['inactiva', id_aula]);
        return result;
    } catch (error) {
        console.error('Error dando de baja el aula:', error);
        throw error;
    }
}

async function editarAula(db, id_aula, nombre, edificio, planta, capacidad, equipamiento, estado, foto) {
    try {
        const sql = 'UPDATE aulas SET nombre = ?, edificio = ?, planta = ?, capacidad = ?, equipamiento = ?, estado = ?, foto = ? WHERE id_aula = ?';
        const result = await db.query(sql, [nombre, edificio, planta, capacidad, equipamiento, estado, foto, id_aula]);
        return result;
    } catch (error) {
        console.error('Error editando el aula:', error);
        throw error;
    }
}

async function obtenerAula(db, id) {
    
    try {
        const sql = 'SELECT * FROM aulas WHERE id_aula = ?';
        const aula = await db.query(sql, [id]);
        console.log('acitov de aula', aula[0]);
        return aula[0];
    } catch (error) {
        console.error('Error obteniendo aula:', error);
        throw error;
    }
} 

async function contarAulasActivas(db) {
    try {
        const sql = 'SELECT COUNT(*) AS total FROM aulas WHERE estado = ?';
        const result = await db.query(sql, ['activa']);
        return result[0].total;
    } catch (error) {
        console.error('Error contando aulas activas:', error);
        throw error;
    }
}

module.exports = {
    listarAulas,
    altaAula,
    bajaAula,
    editarAula,
    obtenerAula,
    contarAulasActivas
};