// express-rate-limit is a middleware package that helps protect Express app from too many repeated requests from the same client
const rateLimit = require('express-rate-limit');
// create re-usable limiter to apply to all general routes
const generalLimiter = rateLimit({
    // Count how many requests this IP makes in a 15-minute time window. If they fo over limit(max), block them
    // windowMS is "window in milliseconds" | 900,000 ms or 15 minutes
    windowMs: 15*60*1000,
    // Limit each IP to 100 requests per windowMS
    max: 100,
    // Custom error message that will be sent as a response | 429 response
message: {
  error: 'Too many requests from this IP. Please try again later.',
  code: 429,
  retryAfter: 900
},
// include modern, standardized HTTP headers in every response that is being rate-limited such as RateLimit-Limit: 100 | RateLimit-Remaining: 73(requests before hitting limit) | RateLimit-Reset: 900(time in seconds until reset)
standardHeaders: true,
// Disable old, non-standard HTTP headers eg. X- headers
legacyHeaders: false
})


// Define 2nd rate limiter to apply stricter rule for sensivite routs like login, signup
const authLimiter = rateLimit({
    windowMs: 15*60*1000,
    max: 5,
    message: {
  error: 'Too many login attempts. Please try again in 15 minutes.',
  code: 429,
  retryAfter: 900
},
standardHeaders: true,
legacyHeaders: false
})

module.exports = { generalLimiter, authLimiter };


