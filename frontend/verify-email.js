// window.location.search lets you access the query string | returns ?token=abc123... | just a string so not helpful on it's own
// new URLSearchParams turns the string into a helper object with built-in methods | comes from built-in JS Web APIs
const params = new URLSearchParams(window.location.search);
// pull "token" value from page URL
const token = params.get("token");
const statusElement = document.getElementById("status");
const loginLink = document.getElementById("loginLink");

if (!token){
    statusElement.innerText = 'Invalid or missing token'
} else {
    fetch(`http://localhost:5000/api/verify-email?token=${token}`, {
        method: "GET",
    })
     .then(res => res.text())
  .then(message => {
    statusElement.innerText = message;
    loginLink.style.display = "inline-block";
  })
  .catch(error => {
    console.error("Verification failed:", error);
    statusElement.innerText = "Server error. Please try again later.";
  });
}
