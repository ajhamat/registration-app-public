# RegistrationApp

This is my **first full-stack web application**, built entirely from scratch to learn and apply the fundamentals of web development **and** enterprise-level security practices.

I believe that **if an application is not secure, it should not be deployed**. From the start, my goal was not only to make an authentication system that works, but one that **follows best practices for security, scalability, and maintainability**.

---

## 🚀 Features

### 🔐 Authentication
- **Email & Password Auth** – Secure password hashing with `bcrypt`
- **Google Sign-In** – OAuth 2.0 via `passport-google-oauth20`
- **JWT Authentication** – Stateless auth with signed tokens
- **Email Verification** – Tokenized verification link with expiry
- **Password Reset** – Secure, expiring token link sent via email
- **Password Update** – Real-time strength validation
- **Account Lockout** – Lock after too many failed login attempts *(configurable)*
- **Prevent Password Reuse** – Optional last-password reuse restriction

### 🛡 Security (Top Priority)
- **Helmet** – HTTP header hardening
- **CORS** – Restricted to trusted origins
- **Rate Limiting** – Brute-force protection
- **Input Sanitization**
  - XSS prevention via `xss-clean`
  - MongoDB injection prevention via `express-mongo-sanitize`
- **Cookie Security** – `httpOnly`, `secure`, `sameSite` flags
- **Environment-Aware Logging**
- **Centralized Error Handling**
- **CSRF Protection** – Recommended when using cookies

---

## 📂 Tech Stack

**Frontend**
- HTML5, CSS3, JavaScript (Vanilla)
- Responsive, mobile-friendly UI
- Client-side validation

**Backend**
- Node.js, Express.js
- MongoDB & Mongoose ODM
- JWT & OAuth 2.0 Authentication
- Nodemailer for email flows

**Security**
- Helmet, CORS, XSS Clean, Mongo Sanitize
- bcrypt password hashing
- Rate limiting & account lockout

---

## 🔧 Environment Variables

Copy `.env.example` → `.env` and set:

```env
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
```
## 📡 API Endpoints

| Method | Endpoint                      | Description                              |
|--------|--------------------------------|------------------------------------------|
| POST   | `/api/signup`                  | Register a new user                      |
| POST   | `/api/login`                   | Login a user                             |
| POST   | `/api/forgot-password`         | Send a password reset link via email     |
| POST   | `/api/reset-password`          | Reset password using token link          |
| POST   | `/api/update-password`         | Update password with strength validation |
| POST   | `/api/resend-verification`     | Resend account verification link         |
| GET    | `/api/logout`                  | Logout the current user                  |


## ✅ Smoke Test Checklist

- [ ] Sign up with email and password  
- [ ] Verify email via tokenized link  
- [ ] Login with correct credentials  
- [ ] Block login after too many failed attempts  
- [ ] Reset password via email link  
- [ ] Update password with strength validation  
- [ ] Test Google OAuth login  
- [ ] Verify JWT-protected routes are inaccessible without a valid token  
- [ ] Confirm CORS restrictions work as expected

## 📌 Learning Takeaways

- Built a **secure full-stack application** from scratch, implementing real-world authentication and authorization flows  
- Learned how to **structure a scalable backend** with modular routes, middleware, and centralized error handling  
- Implemented **multiple layers of security** to prevent common web vulnerabilities (XSS, CSRF, injection, brute force)  
- Connected frontend and backend through **fetch API calls** and JSON payloads  
- Gained hands-on experience with **OAuth 2.0 (Google Sign-In)** and **JWT authentication**  
- Followed **enterprise-level best practices** for code structure, security, and maintainability  
