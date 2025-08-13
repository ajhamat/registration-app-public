// Express middleware that sets security-related HTTP headers to protect app from common web vulnerabilities like XSS, clickjacking, Mime-sniffing etc.
const helmet = require('helmet');

// Configuration object is a JS object passed into a function to tell it: "Here are the settings I want you to use"
const helmetMiddleware = helmet({
    // CSP header: only load scripts, styles, fonts, etc. from trust places. Block the rest
    contentSecurityPolicy: {
        // a rule for a specific type of content | Each directive is a door and we're setting rules for what domains are allowed through each dor
        directives: {
            // sets default source for all types of content unless explicitly overridden by other directives
            // self means only allow content to load from the same origina
            defaultSrc: ["'self'"],
            // controls where your app is allowed to load JS from
            // self is own domain and jsdeliver is script
            scriptSrc:[
                "'self'",
                "https://cdn.jsdelivr.net"
            ],
            // controls where your app can load CSS styles from
            // unsafe-inline allows temporary for inline styles
            styleSrc: [
                "'self'",
                "https://cdn.jsdelivr.net",
                "'unsafe-inline'"
            ],
            // controls where app is allowed to load images from
            // "data:" allows images embedded as Base64 strings in HTML
            imgSrc: ["'self'", "data:"],
            // Tells browser which URLS app is allowed to connect to using JS eg. fetch()
            connectSrc: ["'self'"],
            // Tells browser where it's allowed to load fonts from
            fontSrc: ["'self'", "https://cdn.jsdelivr.net"],
            // Tells browsers do not allow any <object>, <embed>, or <applet> elements on page
            objectSrc: ["'none'"],
            // Controls who is allowed to embed your site inside a frame, iframe, embed, or object | Prevents clickjacking
            frameAncestors: ["'self'"],
            // enables an automatic browser feature | if pages was loaded over HTTPS and tries to load over HTTP(insecure), the browser will automatically upgrade the request to HTTPS if possible
            upgradeInsecureRequests: [],
        }
    },
    // disables security header Cross-Origin-Embedder-Policy(COEP) so browser is not extremely strict about resources page can load from other origins
            crossOriginEmbedderPolicy: false
})

module.exports = helmetMiddleware;

