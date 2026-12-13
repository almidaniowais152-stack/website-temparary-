import { auth } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

export const auth =
getAuth(app);

const registerBtn =
document.getElementById("registerBtn");

const loginBtn =
document.getElementById("loginBtn");

registerBtn.addEventListener("click", async () => {

  const username =
  document.getElementById("username").value;

  const email =
  document.getElementById("email").value;

  const password =
  document.getElementById("password").value;

  try {

    await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    localStorage.setItem(
      "username",
      username
    );

    alert(
      "✅ Account created successfully!"
    );

  } catch(error) {

    alert(
      error.message
    );

  }

});

loginBtn.addEventListener("click", async () => {

  const email =
  document.getElementById("email").value;

  const password =
  document.getElementById("password").value;

  try {

    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    alert(
      "✅ Login successful!"
    );

    window.location.href =
    "home.html";

  } catch(error) {

    alert(
      error.message
    );

  }

});