// Global error handler with special Express middlware that handles errors
const errorHandler = (err, req, res, next) => {
    // err.stack provides detailed stack trace - where error occurred and how it got there
    // in JS, any error object gets a .stack property
console.error(err.stack);
// Determine which status code to send back to user
const statusCode = err.statusCode || 500;
// Determine what message to send back to user
const message = err.message || 'Internal Server Error';
// Send HTTP response back to user
res.status(statusCode).json({
success: false,
// property shorthand: comes from "const message" | JS understands message is a variable, so it sets key to 'message' and value to whatever message variable holds
message,
// errorCode is custom property that we manually attach to error object | Not from JS or Express
errorCode: err.errorCode || undefined,
//  include stack field in JSON response, but only for development debugging
// checks process.env.NODE_ENV === 'production' | if in production, hide stack trace and send nothing | if in dev, include stack trace
// ternary operator: condition ? valueIfTrue : valueIfFalse;
stack: process.env.NODE_ENV === 'production' ? 'hidden' : err.stack,
})
}

module.exports = errorHandler;
