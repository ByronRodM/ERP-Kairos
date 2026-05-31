// Valida req.body contra un esquema Zod y reemplaza body con los datos parseados.
export const validar = (schema) => (req, res, next) => {
  const resultado = schema.safeParse(req.body);
  if (!resultado.success) {
    return res.status(422).json({
      error: 'Datos inválidos',
      detalles: resultado.error.flatten(),
    });
  }
  req.body = resultado.data;
  next();
};
