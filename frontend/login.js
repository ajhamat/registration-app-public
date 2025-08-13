console.log("🚀 JS File Loaded");
// Get inputs
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const fullForm = document.getElementById("loginForm");
const passwordErr = document.getElementById("error");
const responseMessage = document.getElementById("responseMessage");
const resendContainer = document.getElementById("resend-container");
const resendBtn = document.getElementById("resend-btn");
const resendMessage = document.getElementById("resend-message")


// Add functionality to form
fullForm.addEventListener("submit", function(event){
    // prevents form submission for example, selecting okay on alert
    event.preventDefault(); 
    console.log("Form submitted")
// sets inner text of error div to empty
    passwordErr.innerText = "";
    // gets value of user's inputs & removes white space
    const userInput = emailInput.value.trim();
    const userPassword = passwordInput.value.trim();

// Validation & Error messages

let messages = [];

    if(userInput=== "" || userPassword=== ""){
        messages.push('Email and Password cannot be blank')
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(userInput)) {
        messages.push('Enter a valid email address');
    }

// If message array has values, stop the funcition
    if(messages.length > 0){
        passwordErr.innerHTML = "<ul>" + messages.map(msg => `<li>${msg}</li>`).join('') + "</ul>";
        return;
    }

// Send validated data to backend server
// Fetch is a built-in JS function and is used anytime frontend needs to speak to backend
// URL comes from local server and '/api/login' is the route from your backend
// second part is options object to add HTTP method and headers
fetch('http://localhost:5000/api/login',
    {
        method: 'POST',
        // headers is an object, because you can send multiple headers eg. 'Authorization'
        headers: {
            'Content-Type': 'application/json'
        },
        // allows cookies to be sent and stored. | Without it, JWT will be rejected by browser
        credentials: "include",
        //  body is the actual data being sent to server. It MUST be a string, so we must use JSON.stringify()
        // email and password must match what server expects // server const { email, password } = req.body;
        body: JSON.stringify({
            email: userInput,
            password: userPassword
        })
    })
    // What to do after fetch call completes
    // Fetch function returns a Response object(status code, headers, response object)
    // Must call .json() to convert body into useable JS data
    // .then(response => response.json())
    .then(async response => {
        const data = await response.json();

        if (response.ok && data && !data.error){
            responseMessage.innerText = "";
            resendContainer.style.display = 'none';
            fullForm.reset();
            window.location.href = 'dashboard.html';
        }
        else {
    // data comes from previous code
    // .then(data => {
    // if data exists and no error flag
        // if (data && !data.error) {
            // alert('Login successful');
            // responseMessage.innerText = "";
            // fullForm.reset();
            // window.location.href = 'dashboard.html';
// // stores backend response: {"token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."} to token variable
// const token = data.token;
// console.log('Received JWT token:', token)
// // Saving token in browser, so it persists even if user refreshes page, closes, or reopens browser
// localStorage.setItem('token', token)
// window.location.href = 'dashboard.html'
// // Making GET request to protected route in server.js
// fetch('http://localhost:5000/api/protected',{
//     method: 'GET',
//     headers: {
//         'Authorization': `Bearer ${token}`
//     }
// })
// // logging actual data returned by protected route. res comes from response of fetch() request, but not JSON yet, so it must be converted to json with .json() method
// .then(res => res.json())
// // protectedData is just a variable. It holds the parsed JSON object from backend
// .then(protectedData => {
//     console.log('Protected route response:',protectedData)
// })
// .catch(err => {
//     console.log('Error accessing protected route', err)
// });

    // if failure
            if (response.status === 429) {
                responseMessage.innerText = data.error || 'Too many login attempts. Please try again in 15 minutes.';
            } 
            // data.unverified comes from server.js /api/login route
            else if (data.unverified){
                responseMessage.innerText = data.message || 'Your email is not verified.';
                responseMessage.style.color = 'red';
                resendContainer.style.display = 'block'
            }
            
            else {
            // alert('Login failed ' + (data.message || 'Unknown error'))
            responseMessage.innerText = data.message || 'Unknown error';
            }
            responseMessage.style.color = "red";}
    })
    .catch(error => {
        console.error("Error", error);
        responseMessage.innerText = 'An unexpected error occurred.';
        responseMessage.style.color = 'red'
    })
    })    

    resendBtn.addEventListener("click", function (){
        const userInput = emailInput.value.trim();
        resendMessage.innerText = '';
        resendMessage.style.color = 'black';

        // Starts POST route to backend route | matches endpoint app.use('/api/resend-verification', resendVerificationRouter)
        fetch('http://localhost:5000/api/resend-verification', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            // include cookies in request
            credentials: 'include',
            // sends user's email in request body, then converts object to string which is what our backend expects const{email}=req.body
            body: JSON.stringify({email: userInput})
        })
        // handles server's response after fetch call
        .then( async response => {
            const data = await response.json();
            if (response.ok) {
                resendMessage.innerText = data.message || 'Verification email sent.';
                resendMessage.style.color = 'green';    
            } else {
                resendMessage.innerText = data.message || 'Failed to resend email.';
                resendMessage.style.color = 'red'
            }
        })
        .catch(error => {
                console.error("Resend error:", error);
                resendMessage.innerText = 'An error occurred.';
                resendMessage.style.color = 'red'
        })
        })

        document.getElementById("google-signup").addEventListener("click", function() {
            // instead of sending directly to Googlem Passport has to prepare the request first
            window.location.href = "http://localhost:5000/auth/google"
        })