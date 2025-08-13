document.addEventListener("DOMContentLoaded", async ()=> {
    const formContainer = document.getElementById("formContainer");
    const form = document.getElementById("updatePasswordForm");
    const currentPasswordInput = document.getElementById("currentPassword");
    const newPasswordInput = document.getElementById("newPassword");
    const passwordStrengthMsg = document.getElementById("passwordStrengthMsg");
    const confirmPasswordInput = document.getElementById("confirmPassword");
    const responseMessage = document.getElementById("responseMessage");
    const dashboardLink = document.getElementById("dashboardLink");
    const UpdateTitle = document.getElementById("UpdateTitle");
    
    const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

    // Hide Update Password option for Google-authenticated users
try{
    // Get information about the currently logged-in user
    const res = await fetch("http://localhost:5000/api/me", {
        method: "GET",
        credentials: "include"
    });
        // res is response object we get from fetch call
        // res.ok is built in property that returns true if HTTP status code is 200-299
    if(res.ok){
        // convert res into usable JSON object, so we can parse user object
        const user = await res.json();
        if(user.googleId && (!user.password || user.password === "")){
            UpdateTitle.style.display = "none";
            formContainer.style.display = "none";
            responseMessage.innerText = "This account uses Google login. You cannot update your password here.";
            responseMessage.style.color = "red";
            dashboardLink.style.display = "block"
            return;
        } else {
            formContainer.style.display = "block"
        }
    }
} catch(err){
    console.error("Error checking account type:", err)
}



    newPasswordInput.addEventListener("input", ()=>{
        const password = newPasswordInput.value;
        if(!strongPasswordPattern.test(password)){
            passwordStrengthMsg.innerText="Password must be at least 8 characters long, include uppercase and lowercase letters, a number, and a special character.";
            passwordStrengthMsg.style.color="red"
        } else {
            passwordStrengthMsg.innerText = "Password is strong";
            passwordStrengthMsg.style.color="green"
        }
    })
    
confirmPasswordInput.addEventListener("input", () => {
  const newPassword = newPasswordInput.value.trim();
  const confirmPassword = confirmPasswordInput.value.trim();

  if (confirmPassword === "") {
    responseMessage.innerText = "";
    return;
  }

  if (newPassword !== confirmPassword) {
    responseMessage.innerText = "Passwords do not match.";
    responseMessage.style.color = "red";
  } else {
    responseMessage.innerText = "Passwords match.";
    responseMessage.style.color = "green";
  }
});


    form.addEventListener("submit", async (e)=> {
        e.preventDefault();
        responseMessage.innerText = "";
        const currentPassword = currentPasswordInput.value.trim();
        const newPassword = newPasswordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();
        if (!currentPassword || !newPassword || !confirmPassword) {
    responseMessage.innerText = "All fields are required.";
    responseMessage.style.color = "red";
    return;
  }
        if(newPassword !== confirmPassword){
            responseMessage.innerText = "New passwords do not match."
            responseMessage.style.color = "red";
            return;
        }
        if(!strongPasswordPattern.test(newPassword)){
            responseMessage.innerText= "New password does not meet strength requirements";
            responseMessage.style.color="red";
            return;
        }
        try{
            // Retrieve JWT token from browser's local storage
            // comes from server.js login route
        //    const token = localStorage.getItem("token"); 
        //    const response = await fetch("/api/update-password", {
        //     method: "POST",
        //     headers:{
        //         "Content-Type": "application/json",
        //         "Authorization": `Bearer ${token}`,
        //     },
        //     // backend route expects: const { currentPassword, newPassword } = req.body;
        //     body: JSON.stringify({currentPassword, newPassword})
        //    });
        const response = await fetch("http://localhost:5000/api/update-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({currentPassword,newPassword})
        })
           const data = await response.json();
        //    response.ok is built-in boolean in response object that is true if status code is in range 200-299
           if (response.ok){
                responseMessage.innerText = data.message;
                responseMessage.style.color = "green";
                form.reset();
                // logout and redirect after successful password update
                // setTimeout is built-in js function that delays running code inside function for specified time because we want to wait  after showing success message so user sees confirmation before we log them out and redirect
                setTimeout(async ()=>{
                    try{
                        await fetch("http://localhost:5000/api/logout", {
                            method: "POST",
                            credentials: "include"
                        })
                        window.location.href="/login.html"
                    } catch(logoutErr){
                        console.error("logout failed:", logoutErr);
                        // even if logout request fails, we still redirect the user to the login page because we've already showed them "Password updated" and get user out of protected area
                        window.location.href = "/login.html"
                    }
                    // wait 1.5 seconds before redirecting
                }, 1500)
           } else {
            responseMessage.innerText = data.message || "Failed to update password.";
            responseMessage.style.color = "red"
           }
        } catch (err){
            console.log("Error", err);
            responseMessage.innerText = "An error occurred. Please try again";
            responseMessage.style.color = "red";
        }

    })
})