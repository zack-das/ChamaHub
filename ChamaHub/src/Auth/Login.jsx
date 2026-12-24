
import { useState } from 'react';

function Login({ onSwitch }) {

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        setError('');
        setLoading(true);

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                credentials: 'include',

                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            window.location.href = '/dashboard';

        } catch (error) {
            setError(error.message || 'Login failed.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className='loginfield'>

            <h2>Welcome Back</h2>

            <form onSubmit={handleSubmit}>

                <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    maxLength={255}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    maxLength={128}
                    required
                />

                {error && <p role="alert">{error}</p>}

                <button type="submit" disabled={loading}>
                    {loading ? 'Logging In...' : 'Login'}
                </button>

            </form>

            <p>
                Don't have an account?
                <button type="button" onClick={onSwitch}>
                    Register
                </button>
            </p>

        </div>
    );
}

export default Login;
