import pool from "../db.js";

export const getRecetas = async (req, res) => {
  try {
    // validar si completo los datos
    const [datos] = await pool.query("SELECT DATOS FROM users WHERE ID = ?", [req.user.id]);
    if (datos.length === 0 || datos[0].DATOS !== "si") {
      return res.status(400).json({ message: "Por favor completa tus datos antes de ver las recetas.", datos: "no" });
    }
    // Recibe el tipo desde el query param (?tipo=Cena)
    const tipo = req.query.tipo || "Cena";
    const userId = req.user?.id || 1; // usa tu ID del usuario autenticado

    const [rows] = await pool.query(
      "SELECT * FROM recetas WHERE tipo = ? AND id_usuario = ?",
      [tipo, userId]
    );

    const [result] = await pool.query(
  "SELECT CALORIAS, IMC FROM datos WHERE ID_USUARIO = ? ORDER BY ID DESC LIMIT 1",
  [userId]
);

const [nombre] = await pool.query(
  "SELECT NOMBRES FROM users WHERE ID = ?",
  [userId]
);

console.log(`Calorías del usuario: ${result[0]?.CALORIAS || 'No disponible'}`);
console.log(`IMC del usuario: ${result[0]?.IMC || 'No disponible'}`);


res.json([rows, result[0]?.CALORIAS || 0, result[0]?.IMC || 0, nombre[0]?.NOMBRES || 'Usuario']);

  } catch (error) {
    console.error("❌ Error al obtener recetas:", error);
    res.status(500).json({ message: "Error al obtener recetas" });
  }
};
