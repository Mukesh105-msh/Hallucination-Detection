import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function OAuth2RedirectHandler({ onLogin }) {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        // Parse the token from the URL query params
        const queryParams = new URLSearchParams(location.search);
        const token = queryParams.get('token');

        if (token) {
            // We need to fetch the user profile since only the token is sent in the URL
            fetch('http://localhost:8080/api/auth/me', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
            .then(res => res.json())
            .then(userData => {
                if (userData && !userData.error) {
                    onLogin(token, userData);
                    navigate('/', { replace: true });
                } else {
                    console.error("Failed to load user profile:", userData.error);
                    navigate('/?error=oauth2_user_load_failed', { replace: true });
                }
            })
            .catch(err => {
                console.error("Error fetching user profile:", err);
                navigate('/?error=oauth2_network_error', { replace: true });
            });
        } else {
            console.error("No token found in redirect URL");
            navigate('/?error=oauth2_no_token', { replace: true });
        }
    }, [location, navigate, onLogin]);

    return (
        <div className="login-page">
            <div className="login-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className="login-card-glow"></div>
                <div className="btn-spinner" style={{ width: '40px', height: '40px', marginBottom: '20px' }}></div>
                <h3 style={{ color: 'var(--cyan)' }}>Completing Authentication...</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '10px' }}>Please wait while we log you in.</p>
            </div>
        </div>
    );
}
