import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Dashboard = () => {
    const navigate = useNavigate();
    const [hoveredCard, setHoveredCard] = useState(null);
    const [hoveredBtn, setHoveredBtn] = useState(null);

    // Notification States
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const userEmail = localStorage.getItem("userEmail");
    const userRole = localStorage.getItem("userRole");

    useEffect(() => {
        if (userRole === 'PET_OWNER' && userEmail) {
            const fetchNotifications = async () => {
                try {
                    const res = await axios.get(`http://localhost:8080/api/appointments/owner-all/${userEmail}`);
                    const apps = res.data;
                    const notifs = [];
                    
                    const today = new Date();
                    today.setHours(0,0,0,0);

                    apps.forEach(app => {
                        const appDate = new Date(app.appointmentTime);
                        appDate.setHours(0,0,0,0);

                        // Pending Payment Notification
                        if (app.status === 'ACCEPTED' && app.paymentStatus !== 'PAID') {
                            notifs.push({
                                id: `pay_${app.id}`,
                                type: 'payment',
                                message: `Pending Payment for Dr. ${app.doctor?.fullName || 'N/A'}`,
                                time: app.appointmentTime
                            });
                        }

                        // Upcoming Meeting Notification
                        if (app.status === 'ACCEPTED' && app.paymentStatus === 'PAID' && appDate >= today) {
                            notifs.push({
                                id: `meet_${app.id}`,
                                type: 'meeting',
                                message: `Upcoming Meeting with Dr. ${app.doctor?.fullName || 'N/A'}`,
                                time: app.appointmentTime
                            });
                        }
                    });

                    // Sort notifications by time
                    notifs.sort((a,b) => new Date(a.time) - new Date(b.time));
                    setNotifications(notifs);

                } catch (err) {
                    console.error("Failed to fetch notifications", err);
                }
            };

            fetchNotifications();
            const interval = setInterval(fetchNotifications, 15000); // Check every 15s
            return () => clearInterval(interval);
        }
    }, [userRole, userEmail]);

    // Close dropdown if clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showNotifications && !event.target.closest('.notif-container')) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showNotifications]);

    // Handle clicking a notification
    const handleNotificationClick = () => {
        setShowNotifications(false);
        navigate('/meetings');
    };

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <nav style={navStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '28px' }}>🐾</span>
                    <h1 style={{ margin: 0 }}>Paw Track</h1>
                </div>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {/* Notification Bell */}
                    {userRole === 'PET_OWNER' && (
                        <div className="notif-container" style={{ position: 'relative', marginRight: '10px' }}>
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                style={bellBtnStyle}
                                className="cursor-target"
                            >
                                🔔
                                {notifications.length > 0 && (
                                    <span style={badgeStyle}>{notifications.length}</span>
                                )}
                            </button>
                            
                            {/* Dropdown Menu */}
                            {showNotifications && (
                                <div style={dropdownStyle} className="animate-fade-in glass-panel">
                                    <h4 style={{ margin: '0 0 10px 0', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>Notifications</h4>
                                    {notifications.length === 0 ? (
                                        <div style={{ padding: '10px', color: '#888', textAlign: 'center' }}>No new notifications</div>
                                    ) : (
                                        <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            {notifications.map(n => (
                                                <div 
                                                    key={n.id} 
                                                    onClick={handleNotificationClick}
                                                    style={{...notifItemStyle, borderLeft: `4px solid ${n.type === 'payment' ? '#f59e0b' : '#3b82f6'}`}}
                                                    className="notif-item cursor-target"
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                                                        <span style={{ fontSize: '20px' }}>{n.type === 'payment' ? '💳' : '🎥'}</span>
                                                        <div>
                                                            <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#333' }}>{n.message}</div>
                                                            <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                                                                {n.time ? new Date(n.time).toLocaleString([], {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'}) : ''}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                    
                    <button
                        className="cursor-target"
                        onClick={() => navigate('/profile')}
                        onMouseEnter={() => setHoveredBtn('profile')}
                        onMouseLeave={() => setHoveredBtn(null)}
                        style={{ ...btnNav, ...(hoveredBtn === 'profile' ? btnNavHover : {}) }}
                    >
                        👤 Profile
                    </button>
                    <button
                        className="cursor-target"
                        onClick={() => { localStorage.clear(); navigate('/login'); }}
                        onMouseEnter={() => setHoveredBtn('logout')}
                        onMouseLeave={() => setHoveredBtn(null)}
                        style={{ ...btnLogout, ...(hoveredBtn === 'logout' ? btnLogoutHover : {}) }}
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <div style={{ marginTop: '25px' }}>
                <h3 style={{ color: '#555' }}>Welcome back, <span style={{ color: '#1DB954' }}>{userEmail}</span></h3>

                {/* Features for PET OWNERS */}
                {userRole === 'PET_OWNER' && (
                    <>
                        <h4 style={sectionTitle}>🐾 PET MANAGEMENT</h4>
                        <div style={gridStyle}>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/health-management')}
                                onMouseEnter={() => setHoveredCard('pet-profile')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'pet-profile' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>🐶</span>
                                <h3 style={cardTitle}>Pet Profile</h3>
                                <p style={cardDesc}>Manage your pets and view health records</p>
                            </div>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/health-monitoring')}
                                onMouseEnter={() => setHoveredCard('health')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'health' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>📊</span>
                                <h3 style={cardTitle}>Health Monitoring</h3>
                                <p style={cardDesc}>Track activity, stress, pulse & calories</p>
                            </div>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/vaccination-schedule')}
                                onMouseEnter={() => setHoveredCard('vaccine')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'vaccine' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>💉</span>
                                <h3 style={cardTitle}>Vaccination Schedule</h3>
                                <p style={cardDesc}>View & manage vaccination records</p>
                            </div>
                        </div>

                        <h4 style={sectionTitle}>📅 SCHEDULE</h4>
                        <div style={gridStyle}>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/appointments')}
                                onMouseEnter={() => setHoveredCard('appt')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'appt' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>🩺</span>
                                <h3 style={cardTitle}>Book Appointment</h3>
                                <p style={cardDesc}>Schedule online or in-clinic consultation</p>
                            </div>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/meetings')}
                                onMouseEnter={() => setHoveredCard('meetings')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'meetings' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>📅</span>
                                <h3 style={cardTitle}>My Meetings</h3>
                                <p style={cardDesc}>View all appointments & confirm payments</p>
                            </div>
                        </div>

                        <h4 style={sectionTitle}>🛒 MARKETPLACE</h4>
                        <div style={gridStyle}>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/marketplace')}
                                onMouseEnter={() => setHoveredCard('shop')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'shop' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>🛍️</span>
                                <h3 style={cardTitle}>Shop Products</h3>
                                <p style={cardDesc}>Browse food, medicine & accessories</p>
                            </div>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/order-tracking')}
                                onMouseEnter={() => setHoveredCard('orders')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'orders' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>📦</span>
                                <h3 style={cardTitle}>Order Tracking</h3>
                                <p style={cardDesc}>View order history and delivery status</p>
                            </div>
                        </div>
                    </>
                )}

                {/* Features for VETERINARIANS */}
                {userRole === 'DOCTOR' && (
                    <>
                        <h4 style={sectionTitle}>🩺 DOCTOR PANEL</h4>
                        <div style={gridStyle}>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/vet-appointments')}
                                onMouseEnter={() => setHoveredCard('consult')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'consult' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>📋</span>
                                <h3 style={cardTitle}>My Consultations</h3>
                                <p style={cardDesc}>View today's appointments & manage slots</p>
                            </div>
                            <div
                                className="cursor-target"
                                onClick={() => navigate('/patient-records')}
                                onMouseEnter={() => setHoveredCard('records')}
                                onMouseLeave={() => setHoveredCard(null)}
                                style={{ ...cardStyle, ...(hoveredCard === 'records' ? cardHover : {}) }}
                            >

                                <span style={cardIcon}>🐕</span>
                                <h3 style={cardTitle}>Patient Records</h3>
                                <p style={cardDesc}>View treatment history for all patients</p>
                            </div>
                        </div>
                    </>
                )}

                {/* Features for ADMINS */}
                {userRole === 'ADMIN' && (
                    <>
                        <h4 style={sectionTitle}>⚙️ ADMIN PANEL</h4>
                        <div style={gridStyle}>
                            <div className="cursor-target" onClick={() => navigate('/admin', { state: { tab: 'doctors' } })} style={cardStyle}>
                                <span style={cardIcon}>👥</span>
                                <h3 style={cardTitle}>Manage Users</h3>
                                <p style={cardDesc}>View and manage all users</p>
                            </div>
                            <div className="cursor-target" onClick={() => navigate('/admin', { state: { tab: 'orders' } })} style={cardStyle}>
                                <span style={cardIcon}>📦</span>
                                <h3 style={cardTitle}>Inventory</h3>
                                <p style={cardDesc}>Manage product inventory</p>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

const navStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '3px solid #1DB954', paddingBottom: '15px', marginBottom: '20px' };
const btnNav = { padding: '10px 18px', backgroundColor: '#f5f5f5', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.95rem', transition: 'all 0.3s ease', color: '#333' };
const btnNavHover = { backgroundColor: '#1DB954', color: 'white', transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(29, 185, 84, 0.3)' };
const btnLogout = { padding: '10px 18px', backgroundColor: '#ff6b6b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.3s ease', fontSize: '0.95rem' };
const btnLogoutHover = { backgroundColor: '#ff5252', transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)' };
const sectionTitle = { color: '#1DB954', fontWeight: '700', fontSize: '1.1rem', letterSpacing: '1.5px', marginTop: '35px', marginBottom: '20px', textTransform: 'uppercase' };
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' };
const cardStyle = { padding: '30px', border: '2px solid #f0f0f0', borderRadius: '16px', textAlign: 'center', cursor: 'pointer', backgroundColor: '#fff', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', userSelect: 'none' };
const cardHover = { transform: 'translateY(-6px)', boxShadow: '0 12px 28px rgba(0,0,0,0.12)', border: '2px solid #1DB954' };
const cardIcon = { fontSize: '3rem', display: 'block', marginBottom: '12px' };
const cardTitle = { margin: '0 0 8px 0', fontSize: '1.15rem', fontWeight: '700', color: '#222' };
const cardDesc = { margin: 0, color: '#666', fontSize: '0.9rem', lineHeight: '1.4' };

// Notification Styles
const bellBtnStyle = { background: 'transparent', border: 'none', fontSize: '24px', cursor: 'pointer', position: 'relative', padding: '5px' };
const badgeStyle = { position: 'absolute', top: '0', right: '0', background: '#ef4444', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', border: '2px solid white' };
const dropdownStyle = { position: 'absolute', top: '45px', right: '0', width: '320px', background: 'white', borderRadius: '12px', padding: '15px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', zIndex: 1000, border: '1px solid #e2e8f0' };
const notifItemStyle = { padding: '12px', borderRadius: '8px', cursor: 'pointer', transition: 'background-color 0.2s', textDecoration: 'none' };

export default Dashboard;
