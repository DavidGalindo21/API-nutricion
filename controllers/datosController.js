import pool from "../db.js";
import axios from "axios";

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

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    // ✅ Insertar datos personales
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
        req.user.id,
      ]
    );

    // ✅ Obtener recetas del día desde Spoonacular
    const apiKey = process.env.SPOONACULAR_KEY;
    const url = `https://api.spoonacular.com/mealplanner/generate?timeFrame=day&targetCalories=${calorias}&diet=${dieta}&exclude=${excluirAlimento}&apiKey=${apiKey}`;
    const { data } = await axios.get(url);

    const recetas = data.meals || [];

    // ✅ Traductor (API gratuita)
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

    // ✅ Clasificar y guardar solo 1 receta por tipo
    const comidas = {
      Desayuno: null,
      Almuerzo: null,
      Cena: null,
    };

    for (const r of recetas) {
      const tituloTrad = await traducir(r.title);
      const tipoComida =
        r.title.toLowerCase().includes("breakfast") ||
        r.title.toLowerCase().includes("morning")
          ? "Desayuno"
          : r.title.toLowerCase().includes("lunch") ||
            r.title.toLowerCase().includes("midday")
          ? "Almuerzo"
          : "Cena";

      // 🧩 Solo guarda si ese tipo aún no existe
      if (!comidas[tipoComida]) {
        comidas[tipoComida] = {
          titulo: tituloTrad,
          tipo: tipoComida,
          readyInMinutes: r.readyInMinutes,
          sourceUrl: r.sourceUrl,
          imagenUrl: `https://spoonacular.com/recipeImages/${r.id}-312x231.${r.imageType}`,
        };
      }
    }

    // ✅ Insertar las 3 recetas (una por tipo)
    for (const tipo in comidas) {
      const receta = comidas[tipo];
      if (receta) {
        await pool.query(
          `INSERT INTO recetas (titulo, tipo, readyInMinutes, sourceUrl, imagen_url, id_usuario)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            receta.titulo,
            receta.tipo,
            receta.readyInMinutes,
            receta.sourceUrl,
            receta.imagenUrl,
            req.user.id,
          ]
        );
      }
    }

    res.status(201).json({
      message: "✅ Datos y 3 recetas (Desayuno, Almuerzo, Cena) registradas correctamente",
    });
  } catch (error) {
    console.error("❌ Error al registrar datos:", error);
    res.status(500).json({
      message: "Error del servidor al registrar los datos",
      error: error.message,
    });
  }
};


// 🔁 Actualizar datos existentes + refrescar recetas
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

    const { id } = req.user || {};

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

    if (!id) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    await pool.query(
      `UPDATE datos 
       SET CALORIAS=?, EDAD=?, SEXO=?, ESTATURA=?, PESO=?, 
           DIETA=?, EXCLUIR_ALIMENTO=?, IMC=? 
       WHERE ID_USUARIO=?`,
      [calorias, edad, sexo, estatura, peso, dieta, excluirAlimento, imc, id]
    );

    // ✅ Limpiar recetas anteriores
    await pool.query(`DELETE FROM recetas WHERE id_usuario = ?`, [id]);

    // ✅ Obtener nuevas recetas
    const apiKey = process.env.SPOONACULAR_KEY;
    const url = `https://api.spoonacular.com/mealplanner/generate?timeFrame=day&targetCalories=${calorias}&diet=${dieta}&exclude=${excluirAlimento}&apiKey=${apiKey}`;
    const { data } = await axios.get(url);
    const recetas = data.meals || [];

    const traducir = async (texto) => {
      const t = await axios.get(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          texto
        )}&langpair=en|es`
      );
      return t.data.responseData.translatedText || texto;
    };

    for (const r of recetas) {
      const tituloTrad = await traducir(r.title);
      const tipoComida =
        r.title.toLowerCase().includes("breakfast")
          ? "Desayuno"
          : r.title.toLowerCase().includes("lunch")
          ? "Almuerzo"
          : "Cena";

      await pool.query(
        `INSERT INTO recetas (titulo, tipo, readyInMinutes, sourceUrl, id_usuario)
         VALUES (?, ?, ?, ?, ?)`,
        [tituloTrad, tipoComida, r.readyInMinutes, r.sourceUrl, id]
      );
    }

    res.status(200).json({
      message: "✅ Datos actualizados y recetas regeneradas correctamente",
      recetasGuardadas: recetas.length,
    });
  } catch (error) {
    console.error("❌ Error al actualizar datos:", error);
    res.status(500).json({
      message: "Error del servidor al actualizar datos",
      error: error.message,
    });
  }
};