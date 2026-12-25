import { useState } from 'react';
import Register from './Auth/Register.jsx';
import Login from './Auth/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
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
        return (
            <div className="session-loading">
                <div className="loading-spinner" />
                <p>Checking your session...</p>
            </div>
        );
    }

    if (user) {
        return (
            <>
                <Dashboard
                    user={user}
                    onLogout={handleLogout}
                />

                {logoutError && (
                    <div className="global-error" role="alert">
                        {logoutError}
                    </div>
                )}
            </>
        );
    }

    return showRegister ? (
        <Register onSwitch={() => setShowRegister(false)} />
    ) : (
        <Login onSwitch={() => setShowRegister(true)} />
    );
}

export default App;
