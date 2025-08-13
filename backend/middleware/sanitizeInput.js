const mongoSanitize = require('express-mongo-sanitize');
// define middleware function with standard Express arguments req,res,next
function sanitizeInput(req,res,next) {
// check if req.body exists and if it's a plain object. Not string, array, or null
// typeof is JS operator and used to determine type of a given value or variable | returns a string describing type of value
if (req.body && typeof req.body === 'object') {
    const safeBody = Object.assign({}, req.body);
    // sanitize request body by scanning it for MongoDB operator injections like $gt and replaces any key that begins with $ or contain . with safe alternative like _
    // .sanitize is method provided by library | .sanitize(obj,options)
    // replaceWith is an option
    req.body = mongoSanitize.sanitize(safeBody, {replaceWith: '_'});
}
// req.query is built in express object that contains key-value pairs from the URL's query string eg. the part after ? in URL
if (req.query && typeof req.query === 'object'){
    // creates shallow copy of req.query and stores it in variable
    // avoids mutating original req.query
    // Object.assign(target,...sources) is built in JS method | target is object you want to copy into | sources is one or more source objects you want to copy from
const safeQuery = Object.assign({}, req.query);
// we sanitize and then assign it back to req.body to prevent any side effects if req.body is used elsewhere
req.query = mongoSanitize.sanitize(safeQuery, {replaceWith: '_'})
}
if (req.params && typeof req.params==='object'){
    const safeParams = Object.assign({},req.params);
    req.params = mongoSanitize.sanitize(safeParams, {replaceWith: '_'})
}
// continue to next middleware or route handler
next()
}

module.exports = sanitizeInput;
