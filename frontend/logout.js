document.addEventListener("DOMContentLoaded", () => {
const logoutBtn = document.getElementById("logoutBtn");
// only continue if logout button exists on the page
if(logoutBtn){
logoutBtn.addEventListener("click", ()=>{
    // "token" defined in login.js and can be accessed globally in browser
    // localStorage.removeItem("token");

    // send cookie token to server
    fetch("http://localhost:5000/api/logout", {
        method: "POST",
        credentials: "include"
    })
    .then(res => res.json())
    .then(data => {
        console.log("Logout response:", data.message);
        //  alert("You have been logged out.");
    // window represents the browser window/tab | location.href is the current browser URL | we set it to login.html
    window.location.href = "login.html";
    })
.catch(err => {
    console.log("Logout error:", err);
})
})
}
})
