import { Link, useNavigate } from "react-router-dom";
import {
    isAuthenticated,
    removeToken
} from "../utils/auth";

function Navbar() {

    const navigate = useNavigate();

    function handleLogout() {

        removeToken();

        navigate("/login");

    }

    return (

        <nav>

            <Link to="/">
                BookStore
            </Link>

            <Link to="/">
                Home
            </Link>

            {
                isAuthenticated()

                    ?

                    <button onClick={handleLogout}>
                        Logout
                    </button>

                    :

                    <Link to="/login">
                        Login
                    </Link>
            }

        </nav>

    );

}

export default Navbar;