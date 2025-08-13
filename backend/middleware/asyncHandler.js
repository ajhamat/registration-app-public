// asyncHandler to prevent repeated try/catch blocks and make DRY(Don't Repeat Yourself) code
// higher-order function: a function that returns another function
// fn is the function you pass in login/sign-up handler and returns a new function
// Express doesn’t catch async/await errors unless you manually wrap them in a try/catch or use next(err). This function automates that for you.
const asyncHandler = (fn) => (req, res, next) => {
    // fn(req,res,next) run the actual route handler we pass in
    // Promise.resolve() ensures that even non-async functions get converted to a Promise
    // Promise is a built-in object that represents the result of an async opertion
    // .catch(next): if function throws error, the .catch sends the error to Express's built-in next(err), which is the errorHandler.js
    // "Try to run the route, If it throws an error, send it to the global error handler"
Promise.resolve(fn(req,res,next)).catch(next);
}

module.exports = asyncHandler;