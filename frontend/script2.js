// Get inputs
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const fullForm = document.querySelector("form");
const passwordErr = document.getElementById("error");


// Add functionality to form
fullForm.addEventListener("submit", function(event){
    // prevents form submission for example, selecting okay on alert
    event.preventDefault(); 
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
    if (userPassword.length <= 6){
        messages.push('Password must be longer than 6 characters')
    }

// If message array has values, stop the funcition
    if(messages.length > 0){
        passwordErr.innerHTML = "<ul>" + messages.map(msg => `<li>${msg}</li>`).join('') + "</ul>";
        return;
    }

// Send validated data to backend server
// Fetch is a built-in JS function and is used anytime frontend needs to speak to backend
// URL comes from local server and 'api/signup is the route from server2.js
// second part is options object to add HTTP method and headers
fetch('http://localhost:5000/api/signup',
{
    method: 'POST',
    // headers is an object, because you can send multiple headers eg. 'Authorization'
    headers: {
        'Content-Type': 'application/json'
    },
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
.then(response => response.json())
// data comes from previous code
.then(data => {
// if data exists and no error flag
    if (data && !data.error) {
        alert('SingUp success');
        fullForm.reset();
// if failure
    } else {
        alert('Sign-up failed ' + (data.message || 'Unknown error'))
    }
})
.catch(error => {
    console.error("Error", error);
})

})


