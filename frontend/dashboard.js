// Script should only run after HTML fully loaded
// 'DOMContentLoaded' is keyword and must be named exactly
document.addEventListener('DOMContentLoaded', ()=>{
    console.log('DOM fully loaded and parsed')
// // 'token' comes from login.js
//     const token = localStorage.getItem('token');
//     console.log('Retrieved Token', token);

// if(!token){
//     console.log('No token found. Redirecting to login...');
//     window.location.href = 'login.html'
//     return;
// }

// No need to manually check localStorage as JWT is automatically included with cookie
console.log('Checking session with cookie')
// GET call to backend's protected route including JWT token, so it knows who you are
fetch('http://localhost:5000/api/protected', {
    method: 'GET',
    // headers: {
    //     'Authorization': `Bearer ${token}`
    // },

    credentials: "include"
})
// .then is used with Promises in js. fetch() returns a promise that gives a Response object from server
// .then() below runs when fetch requests completes, even with 401 or 500
// response is object with built-in properties like status and json() method returned from server
.then(response => {
    console.log('Fetch response status:', response.status);

if(response.status === 401){
    console.log('Unauthorized. Redirecting to login page');
    window.location.href = 'login.html';
    return;
}

// response.json() also returns a promise, so need to use another .then() afterwards to get the actual data
    return response.json();
})
// data is the response from response.json()
// .then() takes a function as an argument — and whatever value the promise resolves to gets passed in as the parameter to that function.
.then(data => {
    console.log('Protected route data:', data);
    document.getElementById('message').textContent = data.message;
    document.getElementById('user-info').textContent = data.user.email;
})
.catch(error => {
    console.log('Error featching protected data:', error)
})
})
