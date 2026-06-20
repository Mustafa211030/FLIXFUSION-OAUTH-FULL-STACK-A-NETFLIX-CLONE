// FlixFusion: notFound catches any request that didn't match a real route
// and hands it to errorHandler instead of letting Express send its default
// (ugly, info-leaking) HTML 404 page.
export const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// FlixFusion: errorHandler is the LAST middleware in the chain. Express
// recognizes it as an error handler specifically because it takes 4
// arguments (err, req, res, next). Every thrown error in any route or
// controller — now and in every future step — eventually lands here
// instead of crashing the process or leaking a raw stack trace to a user.
export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    message: err.message,
    // FlixFusion: never leak stack traces to clients in production.
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
