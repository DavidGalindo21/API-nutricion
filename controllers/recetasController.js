import pool from "../db.js";

export const getRecetas = async (req, res) => {
  try {
    // 🔹 Recibe el tipo desde el query param (?tipo=Cena)
    const tipo = req.query.tipo || "Cena";
    const userId = req.user?.id || 1; // usa tu ID del usuario autenticado

    const [rows] = await pool.query(
      "SELECT * FROM recetas WHERE tipo = ? AND id_usuario = ?",
      [tipo, userId]
    );

    res.json(rows);
  } catch (error) {
    console.error("❌ Error al obtener recetas:", error);
    res.status(500).json({ message: "Error al obtener recetas" });
  }
};
