import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [activeTab, setActiveTab] = useState(location.state?.tab || 'doctors');
    const [doctors, setDoctors] = useState([]);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const verifyAccess = async () => {
            const email = localStorage.getItem("userEmail");
            if (!email) {
                navigate('/login');
                return;
            }
            try {
                const res = await axios.get(`http://localhost:8080/api/admin/verify?email=${email}`);
                if (res.data.authorized) {
                    setAuthorized(true);
                    fetchData();
                } else {
                    navigate('/dashboard');
                }
            } catch (err) {
                navigate('/dashboard');
            }
        };
        verifyAccess();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'doctors') {
                const res = await axios.get('http://localhost:8080/api/admin/doctors');
                setDoctors(res.data);
            } else {
                const res = await axios.get('http://localhost:8080/api/admin/orders');
                setOrders(res.data);
            }
        } catch (err) {
            console.error("Error fetching data:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveDoctor = async (id) => {
        try {
            await axios.put(`http://localhost:8080/api/admin/approve-doctor/${id}`);
            setMessage('Doctor approved successfully!');
            fetchData();
        } catch (err) {
            setMessage('Failed to approve doctor.');
        }
    };

    const handleRevokeDoctor = async (id) => {
        try {
            await axios.put(`http://localhost:8080/api/admin/revoke-doctor/${id}`);
            setMessage('Doctor permissions revoked successfully!');
            fetchData();
        } catch (err) {
            setMessage('Failed to revoke doctor permissions.');
        }
    };

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            await axios.put(`http://localhost:8080/api/admin/orders/${orderId}/status?status=${newStatus}`);
            setMessage(`Order #${orderId} updated to ${newStatus}`);
            fetchData();
        } catch (err) {
            setMessage('Failed to update order status.');
        }
    };

    if (!authorized) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', fontSize: '1.2rem', color: '#64748b' }}>
            🔐 Verifying Administrative Credentials...
        </div>;
    }

    return (
        <div style={containerStyle} className="gradient-bg animate-fade-in">
            <nav style={navStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '2rem' }}>🛡️</span>
                    <h1 style={{ margin: 0, color: 'var(--text-dark)' }}>Admin Systems</h1>
                </div>
                <button onClick={() => navigate('/dashboard')} className="btn btn-outline" style={{ padding: '8px 20px' }}>
                    Exit to Dashboard
                </button>
            </nav>

            <div style={tabContainer}>
                <button
                    onClick={() => setActiveTab('doctors')}
                    style={{ ...tabButton, borderBottom: activeTab === 'doctors' ? '3px solid var(--primary-color)' : 'none', color: activeTab === 'doctors' ? 'var(--primary-color)' : '#64748b' }}
                >
                    👥 Manage Users
                </button>
                <button
                    onClick={() => setActiveTab('orders')}
                    style={{ ...tabButton, borderBottom: activeTab === 'orders' ? '3px solid var(--primary-color)' : 'none', color: activeTab === 'orders' ? 'var(--primary-color)' : '#64748b' }}
                >
                    📦 Inventory Management
                </button>
            </div>

            {message && (
                <div style={{ padding: '15px', backgroundColor: '#ecfdf5', color: '#065f46', borderRadius: '12px', marginBottom: '20px', fontWeight: 'bold', textAlign: 'center' }}>
                    {message}
                </div>
            )}

            <div className="card glass-panel" style={{ padding: '30px', borderRadius: '24px' }}>
                {loading ? (
                    <p style={{ textAlign: 'center' }}>Synchronizing data...</p>
                ) : activeTab === 'doctors' ? (
                    <div>
                        <h2 style={{ marginBottom: '20px' }}>Doctor Management ({doctors.length})</h2>
                        {doctors.length === 0 ? (
                            <p style={{ color: '#64748b', textAlign: 'center', padding: '40px' }}>No doctors found.</p>
                        ) : (
                            <div style={{ display: 'grid', gap: '15px' }}>
                                {doctors.map(doc => (
                                    <div key={doc.id} style={docCard}>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                {doc.fullName} 
                                                <span style={{ 
                                                    marginLeft: '10px', 
                                                    fontSize: '0.8rem', 
                                                    padding: '2px 8px', 
                                                    borderRadius: '12px', 
                                                    backgroundColor: doc.isApproved === 1 ? '#dcfce7' : '#fee2e2', 
                                                    color: doc.isApproved === 1 ? '#166534' : '#991b1b' 
                                                }}>
                                                    {doc.isApproved === 1 ? 'Approved' : 'Pending/Revoked'}
                                                </span>
                                            </div>
                                            <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{doc.email}</div>
                                        </div>
                                        {doc.isApproved === 1 ? (
                                            <button onClick={() => handleRevokeDoctor(doc.id)} className="btn btn-primary" style={{ padding: '10px 25px', backgroundColor: '#ef4444', borderColor: '#ef4444' }}>
                                                Revoke
                                            </button>
                                        ) : (
                                            <button onClick={() => handleApproveDoctor(doc.id)} className="btn btn-primary" style={{ padding: '10px 25px' }}>
                                                Approve
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div>
                        <h2 style={{ marginBottom: '20px' }}>All Store Orders ({orders.length})</h2>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={tableStyle}>
                                <thead>
                                    <tr>
                                        <th style={thStyle}>Order ID</th>
                                        <th style={thStyle}>Customer</th>
                                        <th style={thStyle}>Amount</th>
                                        <th style={thStyle}>Current Status</th>
                                        <th style={thStyle}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={tdStyle}>#{order.id}</td>
                                            <td style={tdStyle}>{order.customerName}</td>
                                            <td style={tdStyle}>${order.totalAmount?.toFixed(2)}</td>
                                            <td style={tdStyle}>
                                                <span style={{
                                                    padding: '4px 12px',
                                                    borderRadius: '20px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 'bold',
                                                    backgroundColor: order.status === 'DELIVERED' ? '#dcfce7' :
                                                        order.status === 'SHIPPED' ? '#fef9c3' :
                                                            order.status === 'PACKAGED' ? '#ede9fe' : '#dbeafe',
                                                    color: order.status === 'DELIVERED' ? '#166534' :
                                                        order.status === 'SHIPPED' ? '#854d0e' :
                                                            order.status === 'PACKAGED' ? '#5b21b6' : '#1e40af'
                                                }}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td style={tdStyle}>
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                                    style={selectStyle}
                                                >
                                                    <option value="PLACED">PLACED</option>
                                                    <option value="PACKAGED">PACKAGED</option>
                                                    <option value="SHIPPED">SHIPPED</option>
                                                    <option value="DELIVERED">DELIVERED</option>
                                                    <option value="CANCELLED">CANCELLED</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Styles
const containerStyle = { minHeight: '100vh', padding: '40px 20px', maxWidth: '1200px', margin: '0 auto' };
const navStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' };
const tabContainer = { display: 'flex', gap: '30px', marginBottom: '30px', borderBottom: '1px solid #e2e8f0' };
const tabButton = { padding: '12px 20px', backgroundColor: 'transparent', border: 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem', transition: 'all 0.2s' };
const docCard = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', backgroundColor: '#f8fafc', borderRadius: '16px', border: '1px solid #e2e8f0' };

const tableStyle = { width: '100%', borderCollapse: 'collapse', marginTop: '10px' };
const thStyle = { textAlign: 'left', padding: '15px', color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' };
const tdStyle = { padding: '15px', fontSize: '0.95rem' };
const selectStyle = { padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e0', outline: 'none', fontSize: '0.85rem' };

export default AdminDashboard;
