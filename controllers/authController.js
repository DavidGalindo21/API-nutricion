import pool from "../db.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  const { username, telefono, correo, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Faltan datos" });

  try {
    const [existing] = await pool.query(
      "SELECT * FROM users WHERE USERNAME = ?",
      [username]
    );
    if (existing.length > 0)
      return res.status(400).json({ message: "El usuario ya existe" });

    await pool.query(
      "INSERT INTO users (USERNAME, TELEFONO, CORREO, PASS) VALUES (?, ?, ?, ?)",
      [username, telefono, correo, password]
    );
    res.json({ message: "Usuario registrado correctamente" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Faltan datos" });

  try {
    const [rows] = await pool.query("SELECT * FROM users WHERE USERNAME = ?", [
      username,
    ]);
    if (rows.length === 0)
      return res.status(404).json({ message: "Usuario no encontrado" });

    const user = rows[0];
    if (password !== user.PASS)
      return res.status(401).json({ message: "Contraseña incorrecta" });

    const token = jwt.sign(
      { id: user.ID, username: user.USERNAME },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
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
      "SELECT DATOS FROM users WHERE USERNAME = ?",
      [req.user.username]
    );
    
    if (datos.length === 0) {
      return res
        .status(404)
        .json({ message: "Datos no encontrados", datos: false });
    }

    const datosUser = datos[0].DATOS;
    
    // Verificar el valor de DATOS
    if (datosUser === 'no' || datosUser === null) {
      return res.json({ 
        message: "Usuario sin datos registrados", 
        datos: datosUser
      });
    } else if (datosUser === 'si') {
      return res.json({ 
        message: "Usuario con datos registrados", 
        datos: datosUser
      });
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};