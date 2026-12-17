// Validates req.body against a Zod schema; ZodError is turned into 400 by errorHandler.
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body);
  next();
};
