document.addEventListener("DOMContentLoaded", ()=> {
const form = document.getElementById("forgotForm");
const emailInput = document.getElementById("email");
const responseMessage = document.getElementById("responseMessage");

 emailInput.addEventListener("input", () => {
    const email = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {
      responseMessage.innerText = "Email cannot be blank.";
      responseMessage.style.color = "red";
    } else if (!emailPattern.test(email)) {
      responseMessage.innerText = "Enter a valid email address.";
      responseMessage.style.color = "red";
    } else {
      responseMessage.innerText = "";
    }
  });

form.addEventListener("submit", async(e) => {
    e.preventDefault();
    responseMessage.innerText = "";
    const email = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === "") {
      responseMessage.innerText = "Email cannot be blank.";
      responseMessage.style.color = "red";
      return;
    }

    if (!emailPattern.test(email)) {
      responseMessage.innerText = "Enter a valid email address.";
      responseMessage.style.color = "red";
      return;
    }
    try{
        const res = await fetch("http://localhost:5000/api/forgot-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({email})
        })
        const data = await res.json();
        responseMessage.innerText = data.message || "Check your email";
        responseMessage.style.color = "green";
    }
    catch (err) {
        console.log("Forgot password error:", err);
        responseMessage.innerText = "An error occurred. Please try again";
        responseMessage.style.color = "red"
    }
})


})