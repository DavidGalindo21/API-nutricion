import pool from "../db.js";

export const getUsers = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM datos WHERE ID_USUARIO = ?", [req.user.id]);
        if(rows.length === 0) return res.status(404).json({ message: "Datos no encontrados" });
        res.status(201).json(rows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}