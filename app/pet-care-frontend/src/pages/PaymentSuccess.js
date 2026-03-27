import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('verifying');
    
    const type = searchParams.get('type');
    const id = searchParams.get('id');

    useEffect(() => {
        const updatePaymentStatus = async () => {
            try {
                if (type === 'APPOINTMENT') {
                    await axios.patch(`http://localhost:8080/api/appointments/${id}/pay`);
                } else if (type === 'ORDER') {
                    await axios.put(`http://localhost:8080/api/admin/orders/${id}/status?status=PACKAGED`);
                }
                setStatus('success');
                setTimeout(() => {
                    navigate(type === 'APPOINTMENT' ? '/meetings' : '/order-tracking');
                }, 3000);
            } catch (err) {
                console.error("Failed to update payment status", err);
                setStatus('error');
            }
        };

        if (id && type) {
            updatePaymentStatus();
        } else {
            setStatus('error');
        }
    }, [id, type, navigate]);

    return (
        <div style={containerStyle}>
            <div style={cardStyle}>
                {status === 'verifying' && (
                    <>
                        <div className="spinner" style={spinnerStyle}></div>
                        <h2 style={{ color: '#2c3e50' }}>Verifying Payment...</h2>
                        <p style={{ color: '#666' }}>Please wait while we confirm your transaction.</p>
                    </>
                )}
                {status === 'success' && (
                    <>
                        <div style={{ fontSize: '60px', marginBottom: '20px' }}>✅</div>
                        <h2 style={{ color: '#1DB954' }}>Payment Successful!</h2>
                        <p style={{ color: '#666' }}>Thank you! Your transaction was processed successfully.</p>
                        <p style={{ color: '#888', fontSize: '0.9rem' }}>Redirecting you back in a moment...</p>
                    </>
                )}
                {status === 'error' && (
                    <>
                        <div style={{ fontSize: '60px', marginBottom: '20px' }}>❌</div>
                        <h2 style={{ color: '#ff4d4f' }}>Update Failed</h2>
                        <p style={{ color: '#666' }}>We couldn't update your record, but your payment may have gone through. Please contact support.</p>
                        <button onClick={() => navigate('/dashboard')} className="btn btn-primary" style={{ marginTop: '20px' }}>
                            Go to Dashboard
                        </button>
                    </>
                )}
            </div>
            <style>{`
                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};

const containerStyle = { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' };
const cardStyle = { padding: '40px', backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', textAlign: 'center', maxWidth: '400px', width: '90%' };
const spinnerStyle = { margin: '0 auto 20px auto', width: '50px', height: '50px', border: '5px solid #f3f3f3', borderTop: '5px solid #1DB954', borderRadius: '50%', animation: 'spin 1s linear infinite' };

export default PaymentSuccess;
