import { useState } from 'react';
import { createChama } from '../services/chamaService';

function CreateChama({ onCreated, onCancel }) {
    const [formData, setFormData] = useState({
        name: '',
        monthlyAmount: '',
        dueDay: '5'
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
            const result = await createChama({
                name: formData.name.trim(),
                monthlyAmount: Number(formData.monthlyAmount),
                dueDay: Number(formData.dueDay)
            });

            onCreated(result.chama);
        } catch (err) {
            setError(err.message || 'Could not create chama.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="create-chama-panel">
            <div className="section-heading">
                <div>
                    <span className="eyebrow">NEW GROUP</span>
                    <h2>Create a chama</h2>
                    <p>Set up your savings group.</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="chama-form">
                <label htmlFor="chama-name">Chama name</label>
                <input
                    id="chama-name"
                    type="text"
                    name="name"
                    placeholder="e.g. Developers Savings Group"
                    value={formData.name}
                    onChange={handleChange}
                    minLength={3}
                    maxLength={100}
                    required
                />

                <label htmlFor="monthly-amount">
                    Monthly contribution (KES)
                </label>
                <input
                    id="monthly-amount"
                    type="number"
                    name="monthlyAmount"
                    placeholder="2000"
                    value={formData.monthlyAmount}
                    onChange={handleChange}
                    min="1"
                    step="0.01"
                    required
                />

                <label htmlFor="due-day">Monthly due day</label>
                <select
                    id="due-day"
                    name="dueDay"
                    value={formData.dueDay}
                    onChange={handleChange}
                >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                        <option key={day} value={day}>
                            {day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'} of every month
                        </option>
                    ))}
                </select>

                {error && (
                    <p className="form-error" role="alert">{error}</p>
                )}

                <div className="form-actions">
                    <button
                        type="button"
                        className="button-secondary"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="button-primary"
                        disabled={loading}
                    >
                        {loading ? 'Creating...' : 'Create chama'}
                    </button>
                </div>
            </form>
        </section>
    );
}

export default CreateChama;
