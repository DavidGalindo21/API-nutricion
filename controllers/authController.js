import pool from "../db.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  const { nombres, apellidos, telefono, correo, password } = req.body;
  if (!nombres || !apellidos || !telefono || !correo || !password)
    return res.status(400).json({ message: "Faltan datos" });

  try {
    const [existing] = await pool.query(
      "SELECT * FROM users WHERE CORREO = ?",
      [correo]
    );
    if (existing.length > 0)
      return res.status(400).json({ titulo: "Error",message: "Este correo ya está registrado, intenta con uno nuevo.", icon: "warning" });

    await pool.query(
      "INSERT INTO users (NOMBRES, APELLIDOS, TELEFONO, CORREO, PASS) VALUES (?, ?, ?, ?, ?)",
      [nombres, apellidos, telefono, correo, password]
    );
    res.json({ message: "Usuario registrado correctamente" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  const { correo, password } = req.body;
  if (!correo || !password)
    return res.status(400).json({ message: "Faltan datos" });

  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE CORREO = ?", [
      correo,
    ]);
    if (rows.length === 0)
      return res.status(404).json({ message: "Usuario no encontrado" });

    const user = rows[0];
    if (password !== user.PASS)
      return res.status(401).json({ message: "Contraseña incorrecta" });

    const token = jwt.sign(
      { id: user.ID, correo: user.CORREO },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    console.log(token)
    res.json({ message: "Login exitoso", token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getDatos = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: "No autorizado" });
  }

  try {
    const [datos] = await pool.query(
      "SELECT DATOS FROM users WHERE CORREO = ?",
      [req.user.correo]
    );
    
    if (datos.length === 0) {
      return res
        .status(404)
        .json({ message: "Datos no encontrados", datos: false });
    }

    const datosUser = datos[0].DATOS;
    
    // Verificar el valor de DATOS
    if (datosUser === 'no' || datosUser === null) {
      console.log("🔹 El usuario no tiene datos registrados.");
      return res.json({ 
        message: "Usuario sin datos registrados", 
        datos: "no"
      });
    } else if (datosUser === 'si') {
      console.log("🔹 El usuario tiene datos registrados.");
      return res.json({ 
        message: "Usuario con datos registrados", 
        datos: "si"
      });
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};