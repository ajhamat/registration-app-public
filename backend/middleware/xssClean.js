const xss = require('xss');
// This function is a recursive sanitizier: checks every property  in an object, calls itself again if there is a nested object, and keeps looping until all values are scanned
// It takes an object and goes through it's properties. If a property is a string, it sanitizes it using xss(). If a property is a nested object, it calls itself again to sanitize that too
function deepSanitize(obj){
// prevents function from running on non-objects because sanitizer only makes sense for objects. If used on primitives, it could throw errors. 
// weird JS quirk: typeof null returns "object", so we check for null explicitly
    if(typeof obj !== 'object' || obj === null) return;
// begin for...in loop, which lets us interate through every property name(key) in obj
    for(const key in obj){
        // store current property's value in variable
        const value = obj[key];
        // checks if the value is a string because only strings need to be sanitized for XSS
        if (typeof value === 'string'){
            // sanitize the string using xss funtion and replaces original value with safe version
            obj[key] = xss(value)
            // checks if current value is nested object
        } else if (typeof value === 'object'){
            // recursive call: the function calls itself on the nested object
                deepSanitize(value);
        }
    }
}

// Define Express middleware function that takes standard parameters to sanitize incoming requests using deepSanitize()
function customXssSanitizer(req,res,next){
    // if something in deepSanitize() crashes, we don't want the whole app to crash
try{
    // check if req.body exists. If so, sanitize it
    // shorthand if statement: works only if you want to execute a single line of code if the condition is true
    // expanded looks like if (req.body) {deepSanitize(req.body)}
if(req.body) deepSanitize(req.body);
if(req.query) deepSanitize(req.query);
if(req.params) deepSanitize(req.params);
} catch(err){
    console.warn('XSS sanitization failed:', err);
}
// Every Express middleware must call next() (unless it ends the response), or the request will hang forever. This is how Express moves down the stack of middlewares and eventually reaches your route handler.
next();
}

// we don't include deepSanitize because its a helper function used only inside customXssSanitizer
module.exports = customXssSanitizer;
