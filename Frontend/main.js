// Login ya Signup mode track karne ke liye
let isLogin = true;

// Current login user ka data store karne ke liye
let currentUser = null;


// Section show karne ka function (login / signup / dashboard)
function show(sec) {
    // sab section hide karo
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    
    // jo chahiye wo show karo
    document.getElementById(sec).classList.add('active');
}


// Login aur Signup form toggle karne ke liye
function toggleForm() {
    isLogin = !isLogin;  // true ko false aur false ko true banata hai

    // Title aur button text change karna
    document.getElementById("formTitle").innerText = isLogin ? "Login" : "Signup";
    document.getElementById("btn").innerText = isLogin ? "Login" : "Signup";

    // Signup me extra fields show honge
    document.getElementById("phone").style.display = isLogin ? "none" : "block";
    document.getElementById("email").style.display = isLogin ? "none" : "block";
    document.getElementById("confirm").style.display = isLogin ? "none" : "block";

    // niche toggle text change karna
    document.getElementById("toggle").innerHTML = isLogin
        ? `Don't have account? <a href="#" onclick="toggleForm()">Signup</a>`
        : `Already have account? <a href="#" onclick="toggleForm()">Login</a>`;
}


// Form submit hone par (Login ya Signup)
async function submitForm() {

    // input values lena
    let username = document.getElementById("username").value;
    let phone = document.getElementById("phone").value;
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;
    let confirm = document.getElementById("confirm").value;

    // ================= LOGIN =================
    if (isLogin) {

        // backend API call login ke liye
        let res = await fetch("http://127.0.0.1:8000/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({username, password})
        });

        let data = await res.json();

        if (data.status === "success") {

            // user data store kar liya
            currentUser = data.user;

            // profile me data show karna
            document.getElementById("pname").innerText = data.user.username;
            document.getElementById("pemail").innerText = data.user.email;
            document.getElementById("pphone").innerText = data.user.phone;

            // agar image hai to set karo
            if (data.user.image) {
                document.getElementById("profileImg").src = data.user.image;
            }

            // dashboard load karo
            loadDashboard();
            show("dashboard");

        } else {
            alert("Invalid Login"); // galat login
        }

    } 
    
    // ================= SIGNUP =================
    else {

        // basic validation
        if (!username || !phone || !email || !password || password !== confirm) {
            alert("Check fields!");
            return;
        }

        // signup API call
        let res = await fetch("http://127.0.0.1:8000/signup", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({username, phone, email, password})
        });

        let data = await res.json();

        if (data.status === "success") {
            alert("Signup Done ");
        } else {
            alert(data.message);
        }
    }
}


// ================= DASHBOARD =================
async function loadDashboard() {

    // backend se sab users fetch karo
    let res = await fetch("http://127.0.0.1:8000/users");
    let data = await res.json();

    // total users count show karo
    document.getElementById("totalUsers").innerText = data.length;

    // user list banana
    let list = "";
    data.forEach((u, i) => {
        list += `<li>ID: ${i+1} | ${u.username}</li>`;
    });

    // UI me show karo
    document.getElementById("userList").innerHTML = list;
}


// ================= IMAGE UPLOAD =================
function uploadImage(event) {

    let reader = new FileReader();

    // jab image load ho jaye
    reader.onload = function() {

        // UI me image show karo
        document.getElementById("profileImg").src = reader.result;

        // user object me bhi save karo
        currentUser.image = reader.result;
    };

    // file read karo
    reader.readAsDataURL(event.target.files[0]);
}


// ================= PROFILE UPDATE =================
async function updateProfile() {

    currentUser.email = document.getElementById("editEmail").value;

    console.log("Sending Data:", currentUser); //  DEBUG

    await fetch("http://127.0.0.1:8000/update-profile", {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(currentUser)
    });

    alert("Updated ");
}

// ================= PASSWORD CHANGE =================
async function changePassword() {

    let newPass = document.getElementById("newPass").value;

    // backend me new password bhejna
    await fetch("http://127.0.0.1:8000/change-password", {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: currentUser.username,
            new_password: newPass
        })
    });

    alert("Password Changed ");
}