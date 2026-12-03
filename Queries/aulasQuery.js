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

module.exports = {
    listarAulas,
};