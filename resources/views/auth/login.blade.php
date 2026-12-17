<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Bus Management System - Login</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="{{ asset('css/login.css') }}">
</head>
<body>
    <div class="login-page-bg">
        <div class="login-card-wrapper">
            <div class="bg-image-container">
                <img src="{{ asset('b.png') }}" alt="Bus Background" class="bg-image">
            </div>
            <div class="form-container">
                <div class="form-content">
                    <div class="login-icon"><i class="fa-solid fa-bus"></i></div>
                    <h1 class="login-title">Bus Management System</h1>
                    <p class="login-subtitle">Safe Travels, Better Connections</p>

                    @if ($errors->any())
                        <div style="background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:6px;padding:10px 12px;font-size:12px;margin-bottom:16px;">
                            {{ $errors->first() }}
                        </div>
                    @endif

                    <form id="loginForm" method="POST" action="{{ route('login.attempt') }}" autocomplete="off">
                        @csrf
                        <div class="form-group">
                            <label for="loginEmail">Email or Username</label>
                            <input type="text" id="loginEmail" name="email" value="{{ old('email') }}" placeholder="Enter your email or username" required autofocus>
                        </div>
                        <div class="form-group">
                            <label for="loginPassword">Password</label>
                            <div class="password-wrap">
                                <input type="password" id="loginPassword" name="password" placeholder="Enter your password" required>
                                <button type="button" class="eye-btn" id="togglePassword"><i class="fa-regular fa-eye"></i></button>
                            </div>
                        </div>
                        <div class="form-options">
                            <label class="remember">
                                <input type="checkbox" id="rememberMe" name="remember" value="1">
                                <span>Remember me</span>
                            </label>
                            <a href="#" class="forgot">Forgot password?</a>
                        </div>
                        <button type="submit" class="btn-login">Login</button>
                    </form>
                </div>
            </div>
        </div>
    </div>
    <script>
        const toggleBtn = document.getElementById("togglePassword");
        const passwordInput = document.getElementById("loginPassword");
        const eyeIcon = toggleBtn.querySelector("i");
        toggleBtn.addEventListener("click", () => {
            const isPassword = passwordInput.type === "password";
            passwordInput.type = isPassword ? "text" : "password";
            eyeIcon.classList.toggle("fa-eye", !isPassword);
            eyeIcon.classList.toggle("fa-eye-slash", isPassword);
        });
    </script>
</body>
</html>