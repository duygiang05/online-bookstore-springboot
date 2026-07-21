import { Link, useNavigate } from "react-router-dom";
import { isAuthenticated, removeToken } from "../utils/auth";

function Navbar() {

    const navigate = useNavigate();

    function handleLogout() {
        removeToken();
        navigate("/login");
    }

    return (

        <nav className="bg-white shadow">

            <div className="max-w-7xl mx-auto px-6">

                <div className="flex justify-between items-center h-16">

                    {/* Left */}

                    <div className="flex items-center gap-8">

                        <Link
                            to="/"
                            className="text-2xl font-bold text-blue-600"
                        >
                            📚 BookStore
                        </Link>

                        <Link
                            to="/"
                            className="text-gray-700 hover:text-blue-600"
                        >
                            Home
                        </Link>

                    </div>

                    {/* Right */}

                    <div>

                        {
                            isAuthenticated()

                                ?

                                <button
                                    onClick={handleLogout}
                                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                                >
                                    Logout
                                </button>

                                :

                                <Link
                                    to="/login"
                                    className="text-gray-700 hover:text-blue-600"
                                >
                                    Login
                                </Link>

                        }

                    </div>

                </div>

            </div>

        </nav>

    );

}

export default Navbar;