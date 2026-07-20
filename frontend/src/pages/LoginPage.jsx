import { useState } from "react";
import {login} from "../services/authService.js";
import { Navigate, useNavigate } from "react-router-dom";
import {saveToken, isAuthenticated} from "../utils/auth";

function LoginPage(){

    const [username, setUsername] = useState("");

    const [password,setPassword]=useState("");

    const navigate = useNavigate();


    if(isAuthenticated()){
        return <Navigate to="/" replace />;
    }

    async function handleLogin() {

        try {

            const response = await login({
                username,
                password
            });

            saveToken(response.data.token);

            console.log("Login Success");
            navigate("/");

        } catch (error) {

            console.error(error);

            alert("Sai tài khoản hoặc mật khẩu!");

        }

    }

    return(

        <div>

            <input

                placeholder="Username"

                value={username}

                onChange={(e)=>setUsername(e.target.value)}

            />

            <input

                type="password"

                placeholder="Password"

                value={password}

                onChange={(e)=>setPassword(e.target.value)}

            />

            <button onClick={handleLogin}>
                Login
            </button>

        </div>

    );

}

export default LoginPage;