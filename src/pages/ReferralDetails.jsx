import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE, isDemoMode, mockGetReferrals } from '../data/mockApi';

const ReferralDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [referral, setReferral] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(false);
      
      const token = Cookies.get('jwt_token');
      if (!token) {
        navigate('/login');
        return;
      }

      try {
        if (isDemoMode) {
          const { data: match } = mockGetReferrals({ id });
          if (match) {
            setReferral(match);
          } else {
            setError(true);
          }
          return;
        }

        const response = await fetch(`${API_BASE}/api/referrals?id=${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('API response error');
        }

        const responseJson = await response.json();
        
        // Defensive parsing for single row object or array structures
        const dataObj = responseJson?.data || responseJson;
        let match = null;

        if (dataObj) {
          // Case 1: Data itself is the row object
          if (String(dataObj.id) === String(id)) {
            match = dataObj;
          } 
          // Case 2: Data is nested or holds a referrals list
          else if (Array.isArray(dataObj.referrals)) {
            match = dataObj.referrals.find((r) => String(r.id) === String(id));
          }
          // Case 3: Root response object itself is the row
          else if (String(responseJson.id) === String(id)) {
            match = responseJson;
          }
        }

        if (match) {
          setReferral(match);
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id, navigate]);

  const formatDate = (isoString) => {
    if (!isoString) return '';
    // Extract date portion in case time elements are included
    const datePart = isoString.split('T')[0];
    return datePart.replace(/-/g, '/');
  };

  const formatProfit = (value) => {
    const num = Number(value);
    if (isNaN(num)) return '$0';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <>
      <Navbar />
      <main className="dashboard-page fade-in">
        <div className="container">
          
          <div className="card detail-card">
            
            {loading && (
              <div className="spinner-container">
                <div className="spinner"></div>
                <p>Loading referral details...</p>
              </div>
            )}

            {!loading && error && (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <h1 style={{ marginBottom: '1.5rem' }}>Referral not found</h1>
                <Link to="/" className="back-link" aria-label="Back to dashboard">
                  ← Back to dashboard
                </Link>
              </div>
            )}

            {!loading && !error && referral && (
              <>
                <div className="detail-header">
                  <h1 className="detail-title">Referral Details</h1>
                  <Link to="/" className="back-link" aria-label="Back to dashboard">
                    ← Back to dashboard
                  </Link>
                </div>

                <h2 className="detail-name">{referral.name}</h2>

                <dl className="detail-list">
                  <div className="detail-row">
                    <dt className="detail-label">Referral ID</dt>
                    <dd className="detail-val">{referral.id}</dd>
                  </div>
                  <div className="detail-row">
                    <dt className="detail-label">Service Name</dt>
                    <dd className="detail-val">{referral.serviceName}</dd>
                  </div>
                  <div className="detail-row">
                    <dt className="detail-label">Date</dt>
                    <dd className="detail-val">{formatDate(referral.date)}</dd>
                  </div>
                  <div className="detail-row">
                    <dt className="detail-label">Profit</dt>
                    <dd className="detail-val">{formatProfit(referral.profit)}</dd>
                  </div>
                </dl>
              </>
            )}

          </div>

        </div>
      </main>
      <Footer />
    </>
  );
};

export default ReferralDetails;
