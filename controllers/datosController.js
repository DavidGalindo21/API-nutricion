import pool from "../db.js";
import axios from "axios";

// Registrar datos y generar recetas personalizadas
export const registerDatos = async (req, res) => {
  try {
    const {
      calorias,
      edad,
      sexo,
      estatura,
      peso,
      dieta,
      excluirAlimento,
      imc,
    } = req.body;

    // Validar campos obligatorios
    if (
      calorias == null ||
      edad == null ||
      !sexo ||
      estatura == null ||
      peso == null ||
      !dieta ||
      !excluirAlimento ||
      imc == null
    ) {
      return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    // Validar usuario autenticado
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    const userId = req.user.id;

    // Guardar datos
    await pool.query(
      `INSERT INTO datos 
       (CALORIAS, EDAD, SEXO, ESTATURA, PESO, DIETA, EXCLUIR_ALIMENTO, IMC, ID_USUARIO) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        calorias,
        edad,
        sexo,
        estatura,
        peso,
        dieta,
        excluirAlimento,
        imc,
        userId,
      ]
    );

    await pool.query(`UPDATE users SET DATOS = 'si' WHERE ID = ?`, [userId]);

    // ✔ TIPOS INCLUYENDO SNACKS
    const tipos = ["breakfast", "lunch", "dinner", "snack"];

    const apiKey = process.env.SPOONACULAR_KEY;

    // Función para traducir títulos
    const traducir = async (texto) => {
      try {
        const t = await axios.get(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            texto
          )}&langpair=en|es`
        );
        return t.data.responseData.translatedText || texto;
      } catch {
        return texto;
      }
    };

    // 🔁 GENERAR y GUARDAR RECETAS
    for (const tipo of tipos) {
      const tipoAPI =
        tipo === "breakfast"
          ? "breakfast"
          : tipo === "snack"
          ? "snack"
          : "main course";

      const tipoNombre =
        tipo === "breakfast"
          ? "Desayuno"
          : tipo === "lunch"
          ? "Almuerzo"
          : tipo === "dinner"
          ? "Cena"
          : "Snack";

      const offset = Math.floor(Math.random() * 40);

      const url = `https://api.spoonacular.com/recipes/complexSearch?number=3&addRecipeInformation=true&type=${tipoAPI}&diet=${dieta}&excludeIngredients=${excluirAlimento}&offset=${offset}&apiKey=${apiKey}`;

      const { data } = await axios.get(url);
      const recetas = data.results || [];

      // Evitar duplicados
      const recetasUnicas = [];
      const ids = new Set();

      for (const r of recetas) {
        if (!ids.has(r.id)) {
          ids.add(r.id);
          recetasUnicas.push(r);
        }
      }

      // Guardar cada receta
      for (const r of recetasUnicas) {
        const tituloTrad = await traducir(r.title);

        await pool.query(
          `INSERT INTO recetas (titulo, tipo, readyInMinutes, sourceUrl, imagen_url, id_usuario)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            tituloTrad,
            tipoNombre,
            r.readyInMinutes || 0,
            r.sourceUrl || "",
            r.image || "",
            userId,
          ]
        );
      }
    }

    res.status(201).json({
      message: "Datos guardados y recetas generadas (3 por tipo) correctamente",
    });
  } catch (error) {
    console.error("❌ Error al registrar datos:", error);
    res.status(500).json({
      message: "Error del servidor al registrar los datos",
      error: error.message,
    });
  }
};
// 🔄 Actualizar datos existentes y regenerar recetas (3 por tipo incluyendo Snacks)
export const actualizarDatos = async (req, res) => {
  try {
    const {
      calorias,
      edad,
      sexo,
      estatura,
      peso,
      dieta,
      excluirAlimento,
      imc,
    } = req.body;

    const { id: userId } = req.user || {};

    // Validación
    if (
      calorias == null ||
      edad == null ||
      !sexo ||
      estatura == null ||
      peso == null ||
      !dieta ||
      !excluirAlimento ||
      imc == null
    ) {
      return res.status(400).json({ message: "Faltan datos obligatorios" });
    }

    if (!userId) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    // ✔ Actualizar datos del usuario
    await pool.query(
      `UPDATE datos 
       SET CALORIAS=?, EDAD=?, SEXO=?, ESTATURA=?, PESO=?, 
           DIETA=?, EXCLUIR_ALIMENTO=?, IMC=? 
       WHERE ID_USUARIO=?`,
      [calorias, edad, sexo, estatura, peso, dieta, excluirAlimento, imc, userId]
    );

    // ✔ Eliminar recetas anteriores
    await pool.query(`DELETE FROM recetas WHERE id_usuario = ?`, [userId]);

    // ✔ Tipos incluyendo SNACKS
    const tipos = ["breakfast", "lunch", "dinner", "snack"];
    const apiKey = process.env.SPOONACULAR_KEY;

    // Función traductora
    const traducir = async (texto) => {
      try {
        const t = await axios.get(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            texto
          )}&langpair=en|es`
        );
        return t.data.responseData.translatedText || texto;
      } catch {
        return texto;
      }
    };

    // 🔁 Generar y guardar nuevas recetas
    for (const tipo of tipos) {
      const tipoAPI =
        tipo === "breakfast"
          ? "breakfast"
          : tipo === "snack"
          ? "snack"
          : "main course";

      const tipoNombre =
        tipo === "breakfast"
          ? "Desayuno"
          : tipo === "lunch"
          ? "Almuerzo"
          : tipo === "dinner"
          ? "Cena"
          : "Snack";

      const offset = Math.floor(Math.random() * 40);

      const url = `https://api.spoonacular.com/recipes/complexSearch?number=3&addRecipeInformation=true&type=${tipoAPI}&diet=${dieta}&excludeIngredients=${excluirAlimento}&offset=${offset}&apiKey=${apiKey}`;

      const { data } = await axios.get(url);
      const recetas = data.results || [];

      // Evitar duplicados
      const recetasUnicas = [];
      const ids = new Set();

      for (const r of recetas) {
        if (!ids.has(r.id)) {
          ids.add(r.id);
          recetasUnicas.push(r);
        }
      }

      // Guardar en la BD
      for (const r of recetasUnicas) {
        await pool.query(
          `INSERT INTO recetas (titulo, tipo, readyInMinutes, sourceUrl, imagen_url, id_usuario)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            await traducir(r.title),
            tipoNombre,
            r.readyInMinutes || 0,
            r.sourceUrl || "",
            r.image || "",
            userId,
          ]
        );
      }
    }

    res.status(200).json({
      message: "Datos actualizados y 3 recetas por tipo (incluyendo Snacks) regeneradas correctamente",
    });
  } catch (error) {
    console.error("❌ Error al actualizar datos:", error);
    res.status(500).json({
      message: "Error del servidor al actualizar datos",
      error: error.message,
    });
  }
};
