import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
    const [user, setUser] = useState({ fullName: '', email: '', role: '' });
    const [showPassFields, setShowPassFields] = useState(false);
    const [passwords, setPasswords] = useState({ newPass: '', confirmPass: '' });
    const navigate = useNavigate();
    const email = localStorage.getItem("userEmail");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/api/auth/profile?email=${email}`);
                setUser(response.data);
            } catch (error) {
                console.error("Error fetching profile", error);
            }
        };
        if (email) fetchProfile();
    }, [email]);

    const handlePasswordChange = async () => {
        if (passwords.newPass !== passwords.confirmPass) {
            alert("Passwords do not match!");
            return;
        }
        try {
            await axios.put(`http://localhost:8080/api/auth/change-password?email=${email}&newPassword=${passwords.newPass}`);
            alert("Password updated successfully!");
            setShowPassFields(false);
            setPasswords({ newPass: '', confirmPass: '' });
        } catch (error) {
            alert("Failed to update password.");
        }
    };

    const handleDeleteAccount = async () => {
        if (window.confirm("Are you sure you want to delete your account? This cannot be undone.")) {
            try {
                await axios.delete(`http://localhost:8080/api/auth/delete?email=${email}`);
                alert("Account deleted successfully.");
                localStorage.clear();
                navigate('/signup');
            } catch (error) {
                alert("Delete failed.");
            }
        }
    };

    return (
        <div className="container gradient-bg animate-fade-in" style={{ minHeight: '100vh', padding: '60px 20px' }}>
            <div className="card glass-panel" style={{
                maxWidth: '800px',
                margin: '0 auto',
                padding: '0',
                overflow: 'hidden',
                borderRadius: '30px',
                border: '1px solid var(--border-color)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.1)'
            }}>
                {/* Profile Banner / Header */}
                <div style={{
                    background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)',
                    height: '160px',
                    position: 'relative',
                    marginBottom: '80px'
                }}>
                    <div style={{
                        position: 'absolute',
                        bottom: '-60px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: '130px',
                        height: '130px',
                        borderRadius: '40px',
                        backgroundColor: '#fff',
                        padding: '8px',
                        boxShadow: 'var(--shadow-lg)'
                    }}>
                        <div style={{
                            width: '100%',
                            height: '100%',
                            borderRadius: '32px',
                            backgroundColor: '#f8fafc',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '60px',
                            border: '2px solid #edf2f7'
                        }}>
                            {user.role === 'DOCTOR' ? '👨‍⚕️' : '🐾'}
                        </div>
                    </div>
                </div>

                <div style={{ textAlign: 'center', padding: '0 40px 40px' }}>
                    <h2 style={{ margin: '0 0 5px 0', fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-dark)' }}>{user.fullName || 'User Profile'}</h2>
                    <span style={{
                        fontSize: '12px',
                        padding: '5px 15px',
                        borderRadius: '30px',
                        backgroundColor: '#eef2ff',
                        color: '#4f46e5',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        {user.role}
                    </span>

                    {/* Information Grid */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                        gap: '20px',
                        marginTop: '40px',
                        textAlign: 'left'
                    }}>
                        <div style={{
                            padding: '20px',
                            backgroundColor: '#f8fafc',
                            borderRadius: '20px',
                            border: '1px solid #edf2f7'
                        }}>
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '8px', textTransform: 'uppercase' }}>📧 Primary Email</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-dark)' }}>{user.email}</div>
                        </div>

                        <div style={{
                            padding: '20px',
                            backgroundColor: '#f8fafc',
                            borderRadius: '20px',
                            border: '1px solid #edf2f7'
                        }}>
                            <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: '700', marginBottom: '8px', textTransform: 'uppercase' }}>🛡️ Security Status</div>
                            <div style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--success)' }}>Account Secured</div>
                        </div>
                    </div>

                    {/* Action Sections */}
                    <div style={{ marginTop: '40px', borderTop: '1px solid #edf2f7', paddingTop: '30px' }}>
                        {!showPassFields ? (
                            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                                <button onClick={() => setShowPassFields(true)} className="btn btn-secondary" style={{ flex: 1.5, padding: '16px', borderRadius: '15px', fontWeight: '700' }}>
                                    🔑 Update Security Credentials
                                </button>
                                <button onClick={() => navigate('/dashboard')} className="btn btn-outline" style={{ flex: 1, padding: '16px', borderRadius: '15px', borderColor: '#cbd5e0', color: 'var(--text-dark)' }}>
                                    Home Dashboard
                                </button>
                            </div>
                        ) : (
                            <div className="animate-slide-up" style={{
                                padding: '30px',
                                backgroundColor: '#fdfdfd',
                                borderRadius: '25px',
                                border: '2px solid #edf2f7',
                                textAlign: 'left'
                            }}>
                                <h4 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: '700' }}>Change Account Password</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    <input type="password" placeholder="Define New Password" className="form-input" style={{ borderRadius: '12px' }}
                                        onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })} />
                                    <input type="password" placeholder="Confirm Password Definition" className="form-input" style={{ borderRadius: '12px' }}
                                        onChange={(e) => setPasswords({ ...passwords, confirmPass: e.target.value })} />
                                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                                        <button onClick={handlePasswordChange} className="btn btn-primary" style={{ flex: 1.5, padding: '14px', borderRadius: '12px' }}>Save Changes</button>
                                        <button onClick={() => setShowPassFields(false)} className="btn btn-outline" style={{ flex: 1, padding: '14px', borderRadius: '12px' }}>Cancel</button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div style={{ marginTop: '40px', padding: '25px', backgroundColor: '#fff5f5', borderRadius: '20px', border: '1px solid #fed7d7' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ textAlign: 'left' }}>
                                    <div style={{ fontWeight: '800', color: '#c53030' }}>Danger Zone</div>
                                    <div style={{ fontSize: '13px', color: '#e53e3e' }}>Irreversible account deletion</div>
                                </div>
                                <button onClick={handleDeleteAccount} className="btn btn-danger" style={{ padding: '12px 25px', borderRadius: '12px', fontSize: '13px' }}>
                                    Delete My Account
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;