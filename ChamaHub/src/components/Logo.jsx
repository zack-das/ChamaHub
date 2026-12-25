import './Logo.css';

function Logo({
    width = 180,
    className = '',
    alt = 'ChamaHub'
}) {
    return (
        <div className={`logo-container ${className}`}>
            <img
                src="/ChamaHub-full-logo.svg"
                alt={alt}
                width={width}
                className="chamahub-logo"
            />
        </div>
    );
}

export default Logo;