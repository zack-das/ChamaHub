
import { useState } from 'react';
import Register from './Auth/Register.jsx';
import Login from './Auth/Login.jsx';
import { useAuth } from './context/AuthContext.jsx';

function App() {
    const { user, loading, logout } = useAuth();
    const [showRegister, setShowRegister] = useState(true);
    const [logoutError, setLogoutError] = useState('');

    async function handleLogout() {
        setLogoutError('');

        try {
            await logout();
        } catch (error) {
            setLogoutError(error.message || 'Logout failed.');
        }
    }

    if (loading) {
        return <p>Checking your session...</p>;
    }

    if (user) {
        return (
            <div className="dashboard">
                <h1>Welcome to ChamaHub, {user.name}!</h1>

                <p>Email: {user.email}</p>

                <h2>Your dashboard is coming soon.</h2>

                {logoutError && (
                    <p role="alert">{logoutError}</p>
                )}

                <button onClick={handleLogout}>
                    Logout
                </button>
            </div>
        );
    }

    return (
        <>
            {showRegister ? (
                <Register
                    onSwitch={() => setShowRegister(false)}
                />
            ) : (
                <Login
                    onSwitch={() => setShowRegister(true)}
                />
            )}
        </>
    );
}

export default App;
