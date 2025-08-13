// get inputs
document.addEventListener("DOMContentLoaded", () => {
const form = document.getElementById("resetForm");
const passwordInput = document.getElementById("newPassword");
  const confirmPasswordInput = document.getElementById("confirmPassword");
const passwordStrengthMsg = document.getElementById("passwordStrengthMsg");
const responseMessage = document.getElementById("responseMessage");
const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

// new keyword creates a new instance of a class or constructor function
// window.location.search is built-in browser property that returns the query string part of the current page's URL "?token=abc"
// const urlParams = new URLSearchParams(window.location.search)
// Since actual URL looks like http://localhost:5000/reset-password/abc123 we use pathParts variable below:
// window.location.pathname gives just the path part of the URL excluding domain and query string eg. "/reset-password/abc123"
// .split(/) splits string into an array whereever there is a '/', so it becomes ["","reset-password","abc123"]
const pathParts = window.location.pathname.split('/');
// looks up the value of the key "token", console.log will be "abc"
// const token = urlParams.get("token");
// grabs last element in the pathParts array | pathParts.length = 3, so pathParts[3-1] is pathParts[2], which is the token
const token = pathParts[pathParts.length-1];

// check if token is missing from URL
// style.display is a way to change how an HTML element is show or hidden directly in JS
if(!token){
    responseMessage.innerText = "Token not found in URL.";
    form.style.display = "none";
    return
}


// Real-time password validation
// input event fires everytime a user types/pastes something into password field
passwordInput.addEventListener("input", function() {
const password = passwordInput.value;
// .test() is a method provided by regular express object; checks to see if a string matches a pattern defined by regex; returns true or false
if(!strongPasswordPattern.test(password)){
passwordStrengthMsg.innerText = "Password must be at least 8 characters long, include uppercase and lowercase letters, a number, and a special character.";
passwordStrengthMsg.style.color = "red"
} else {
    passwordStrengthMsg.innerText= "Password is strong";
    passwordStrengthMsg.style.color="green"
}
})

form.addEventListener("submit", async (e) => {
e.preventDefault();
const newPassword = passwordInput.value.trim();
const confirmPassword = confirmPasswordInput.value.trim();

if (!newPassword || !confirmPassword) {
  responseMessage.innerText = "Both password fields are required.";
  responseMessage.style.color = "red";
  return;
}
if(newPassword !== confirmPassword){
    responseMessage.innerText = "Passwords do not match."
    responseMessage.style.color = "red";
    return;
}

try {
// Sends new password to backend API using fetch
// backend will receive it as req.body.password
// JSON.stringify converts {password: newPassword} to {"password":"newStrongPassword123"}
const res = await fetch(`http://localhost:5000/api/reset-password/${token}`, {
method: "POST",
headers: {
    "Content-Type": "application/json",
},
body: JSON.stringify({password: newPassword})
});
// wait for server's response is fully read and converted to js object
const data = await res.json();
// res.ok is built-in property on Resopnse object returned by fetch(); Returns true if status code in range 200-299
if(res.ok){
    responseMessage.innerText = data.message || "Password reset successful.";
    responseMessage.style.color = "green"
    form.reset();
    setTimeout(()=> {
        window.location.href= "/login.html"
    }, 1500)
} else {
    responseMessage.innerText = data.message || "Reset failed.";}
} catch (err) {
console.log("reset error:", err);
responseMessage.innerText = "An error occurred";
}
})
})






// document.addEventListener("DOMContentLoaded", () => {
//   const form = document.getElementById("resetForm");
//   const passwordInput = document.getElementById("newPassword");
//   const responseMessage = document.getElementById("responseMessage");

//   // Extract the token from the URL
//   const urlParams = new URLSearchParams(window.location.search);
//   const token = urlParams.get("token");

//   if (!token) {
//     responseMessage.innerText = "Token not found in URL.";
//     form.style.display = "none";
//     return;
//   }

//   form.addEventListener("submit", async (e) => {
//     e.preventDefault();
//     const newPassword = passwordInput.value.trim();

//     try {
//       const res = await fetch(`http://localhost:5000/api/reset-password/${token}`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ password: newPassword }),
//       });

//       const data = await res.json();

//       if (res.ok) {
//         responseMessage.innerText = data.message || "Password reset successful.";
//         form.reset();
//       } else {
//         responseMessage.innerText = data.message || "Reset failed.";
//       }
//     } catch (err) {
//       console.error("Reset error:", err);
//       responseMessage.innerText = "An error occurred.";
//     }
//   });
// });
