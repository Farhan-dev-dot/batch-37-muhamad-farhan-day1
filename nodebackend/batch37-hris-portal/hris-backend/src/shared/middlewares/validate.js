// src/shared/middlewares/validate.js
// ada 3 validate : 
//   validate(schema)                  -> validasi req.body   (auth)
//   validate(schema, 'query')         -> validasi req.query  (auth)
//   validate({ params, body, query }) -> beberapa sekaligus  (region, country,dll)
const { response } = require('../utils/response');

const validate = (schemaOrMap, source = 'body') => {
  const schemas = typeof schemaOrMap?.safeParse === 'function' ? { [source]: schemaOrMap } : schemaOrMap;

  return (req, res, next) => {
    req.validated = req.validated || {};

    for (const [key, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[key] ?? {});
      if (!result.success) {
        const errors = result.error.issues.map((i) => ({
          field: i.path.join('.') || key,
          message: i.message,
        }));
        return response.error(res, 'Validasi gagal', 400, errors);
      }

      req.validated[key] = result.data;
      Object.defineProperty(req, key, { value: result.data, writable: true, enumerable: true, configurable: true });
    }
    next();
  };
};

module.exports = validate;