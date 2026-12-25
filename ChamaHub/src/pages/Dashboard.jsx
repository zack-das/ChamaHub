import { useCallback, useEffect, useState } from 'react';
import { getChamas } from '../services/chamaService';
import CreateChama from './CreateChama';
import Logo from '../components/Logo';

const navigation = [
    { id: 'overview', label: 'Overview', icon: '⌂' },
    { id: 'contributions', label: 'Contributions', icon: '▤' },
    { id: 'loans', label: 'Loans', icon: '↗' },
    { id: 'members', label: 'Members', icon: '♧' },
    { id: 'settings', label: 'Settings', icon: '⚙' }
];

const currency = new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0
});

function formatMoney(value) {
    return currency.format(Number(value) || 0);
}

function Dashboard({ user, onLogout }) {
    const [chamas, setChamas] = useState([]);
    const [activePage, setActivePage] = useState('overview');
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadChamas = useCallback(async () => {
        setError('');

        try {
            const result = await getChamas();
            setChamas(result.chamas || []);
        } catch (err) {
            setError(err.message || 'Unable to load your chamas.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadChamas();
    }, [loadChamas]);

    function handleCreated(chama) {
        setChamas(current => [chama, ...current]);
        setShowCreateForm(false);
        setActivePage('overview');
    }

    const totalGroups = chamas.length;
    const adminGroups = chamas.filter(
        chama => chama.role === 'admin'
    ).length;

    function renderOverview() {
        return (
            <>
                <section className="welcome-section">
                    <div>
                        <span className="eyebrow">YOUR WORKSPACE</span>
                        <h1>Hello, {user?.name?.split(' ')[0] || 'there'} 👋</h1>
                        <p>Here's an overview of your chama activity.</p>
                    </div>

                    <button
                        className="button-primary"
                        onClick={() => setShowCreateForm(true)}
                    >
                        + Create chama
                    </button>
                </section>

                <section className="stats-grid">
                    <article className="stat-card">
                        <span className="stat-icon">♧</span>
                        <p>Your chamas</p>
                        <h2>{totalGroups}</h2>
                        <span className="stat-note">Groups you're part of</span>
                    </article>

                    <article className="stat-card">
                        <span className="stat-icon">◆</span>
                        <p>Admin roles</p>
                        <h2>{adminGroups}</h2>
                        <span className="stat-note">Groups you manage</span>
                    </article>

                    <article className="stat-card">
                        <span className="stat-icon">▤</span>
                        <p>Other roles</p>
                        <h2>{totalGroups - adminGroups}</h2>
                        <span className="stat-note">Groups you participate in</span>
                    </article>
                </section>

                <section className="content-panel">
                    <div className="panel-heading">
                        <div>
                            <span className="eyebrow">YOUR GROUPS</span>
                            <h2>Chama overview</h2>
                            <p>Manage the savings groups you're part of.</p>
                        </div>

                        <button
                            className="button-secondary"
                            onClick={loadChamas}
                            disabled={loading}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            <div className="loading-spinner" />
                            <p>Loading your chamas...</p>
                        </div>
                    ) : error ? (
                        <div className="error-state" role="alert">
                            <p>{error}</p>
                            <button
                                className="button-secondary"
                                onClick={loadChamas}
                            >
                                Try again
                            </button>
                        </div>
                    ) : chamas.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">♧</span>
                            <h3>No chamas yet</h3>
                            <p>
                                Create your first savings group to get started.
                            </p>
                            <button
                                className="button-primary"
                                onClick={() => setShowCreateForm(true)}
                            >
                                Create your first chama
                            </button>
                        </div>
                    ) : (
                        <div className="chama-grid">
                            {chamas.map(chama => (
                                <article className="chama-card" key={chama.id}>
                                    <div className="chama-card-top">
                                        <div className="chama-avatar">
                                            {chama.name?.charAt(0)?.toUpperCase()}
                                        </div>
                                        <span className={`role-badge ${chama.role}`}>
                                            {chama.role}
                                        </span>
                                    </div>

                                    <h3>{chama.name}</h3>
                                    <p className="chama-description">
                                        Monthly savings group
                                    </p>

                                    <div className="chama-details">
                                        <div>
                                            <span>Monthly contribution</span>
                                            <strong>
                                                {formatMoney(chama.monthly_amount)}
                                            </strong>
                                        </div>
                                        <div>
                                            <span>Payment due</span>
                                            <strong>
                                                {chama.due_day}{' '}
                                                {chama.due_day === 1 ? 'st' :
                                                 chama.due_day === 2 ? 'nd' :
                                                 chama.due_day === 3 ? 'rd' : 'th'} of each month
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="chama-card-footer">
                                        <span>ChamaHub group</span>
                                        <span>Active</span>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className="notice-panel">
                    <div className="notice-icon">i</div>
                    <div>
                        <h3>More chama tools are coming</h3>
                        <p>
                            Contribution tracking, loan management and member
                            management will appear here as we connect their
                            backend features.
                        </p>
                    </div>
                </section>
            </>
        );
    }

    function renderComingSoon(title, description) {
        return (
            <section className="content-panel feature-placeholder">
                <span className="eyebrow">CHAMAHUB WORKSPACE</span>
                <div className="placeholder-icon">✦</div>
                <h2>{title}</h2>
                <p>{description}</p>
                <span className="coming-soon">Backend integration pending</span>
                <button
                    className="button-secondary"
                    onClick={() => setActivePage('overview')}
                >
                    Back to overview
                </button>
            </section>
        );
    }

    function renderContent() {
        if (activePage === 'overview') return renderOverview();

        if (activePage === 'contributions') {
            return renderComingSoon(
                'Contributions',
                'Track monthly payments, payment history and outstanding contributions.'
            );
        }

        if (activePage === 'loans') {
            return renderComingSoon(
                'Loans',
                'Manage loan requests, approvals, balances and repayments.'
            );
        }

        if (activePage === 'members') {
            return renderComingSoon(
                'Members',
                'View chama members, their roles and invitations.'
            );
        }

        return renderComingSoon(
            'Settings',
            'Manage your account and chama preferences.'
        );
    }

    return (
        <div className="dashboard-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <Logo width={155} />
                </div>

                <span className="sidebar-label">WORKSPACE</span>

                <nav className="sidebar-nav">
                    {navigation.map(item => (
                        <button
                            key={item.id}
                            className={activePage === item.id ? 'nav-item active' : 'nav-item'}
                            onClick={() => {
                                setActivePage(item.id);
                                setShowCreateForm(false);
                            }}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-help">
                    <strong>Need a hand?</strong>
                    <p>Manage your savings groups with ChamaHub.</p>
                </div>

                <button className="sidebar-logout" onClick={onLogout}>
                    ↪ Log out
                </button>
            </aside>

            <main className="dashboard-main">
                <header className="topbar">
                    <div className="topbar-brand">
                        <Logo width={145} className="topbar-logo" />
                    </div>

                    <div className="user-profile">
                        <div className="user-avatar">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="user-info">
                            <strong>{user?.name}</strong>
                            <span>{user?.email}</span>
                        </div>
                    </div>
                </header>

                <div className="dashboard-content">
                    {showCreateForm ? (
                        <div className="form-page">
                            <button
                                className="back-button"
                                onClick={() => setShowCreateForm(false)}
                            >
                                ← Back to overview
                            </button>
                            <CreateChama
                                onCreated={handleCreated}
                                onCancel={() => setShowCreateForm(false)}
                            />
                        </div>
                    ) : renderContent()}
                </div>
            </main>

            <nav className="mobile-nav">
                {navigation.map(item => (
                    <button
                        key={item.id}
                        className={activePage === item.id ? 'mobile-nav-item active' : 'mobile-nav-item'}
                        onClick={() => {
                            setActivePage(item.id);
                            setShowCreateForm(false);
                        }}
                    >
                        <span>{item.icon}</span>
                        <small>{item.label}</small>
                    </button>
                ))}
            </nav>
        </div>
    );
}

export default Dashboard;
