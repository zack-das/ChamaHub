
import { useState } from 'react';
import Register from './Auth/Register.jsx';
import Login from './Auth/Login.jsx';

function App() {
    const [showRegister, setShowRegister] = useState(true);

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
