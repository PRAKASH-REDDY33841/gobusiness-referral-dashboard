import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { API_BASE, isDemoMode, mockGetReferrals } from '../data/mockApi';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // API Data States
  const [metrics, setMetrics] = useState([]);
  const [serviceSummary, setServiceSummary] = useState(null);
  const [referralShare, setReferralShare] = useState({ link: '', code: '' });
  const [referralsList, setReferralsList] = useState([]);

  // Query States
  const [searchText, setSearchText] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // default desc (Newest first)

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Visual state for copied text feedback
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Fetch from Referrals API
  const fetchDashboardData = useCallback(async (searchVal, sortVal) => {
    setLoading(true);
    setError('');
    
    const token = Cookies.get('jwt_token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      if (isDemoMode) {
        const { data: dataObj } = mockGetReferrals({ search: searchVal, sort: sortVal });
        setMetrics(dataObj.metrics || []);
        setServiceSummary(dataObj.serviceSummary || null);
        setReferralShare(dataObj.referral || { link: '', code: '' });
        setReferralsList(dataObj.referrals || []);
        return;
      }

      // Build query params
      const params = new URLSearchParams();
      if (searchVal) params.append('search', searchVal);
      if (sortVal) params.append('sort', sortVal);
      
      const queryString = params.toString() ? `?${params.toString()}` : '';
      const url = `${API_BASE}/api/referrals${queryString}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        let errorMsg = `Failed to load data (Status: ${response.status})`;
        try {
          const errorJson = await response.json();
          if (errorJson && errorJson.message) {
            errorMsg = `${errorJson.message} (Status: ${response.status})`;
          }
        } catch {
          // ignore parsing failure, use fallback
        }
        throw new Error(errorMsg);
      }

      const responseJson = await response.json();
      
      // Parse data defensively (checking inside 'data' or directly on root)
      const dataObj = responseJson?.data || responseJson;
      
      if (dataObj) {
        setMetrics(dataObj.metrics || []);
        setServiceSummary(dataObj.serviceSummary || null);
        setReferralShare(dataObj.referral || { link: '', code: '' });
        setReferralsList(dataObj.referrals || []);
      }
    } catch (err) {
      setError(err?.message || 'Failed to retrieve referral data.');
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // Trigger search with debouncing or when dependencies change
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchDashboardData(searchText, sortOrder);
      setCurrentPage(1); // Reset to page 1 on new query
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchText, sortOrder, fetchDashboardData]);

  // Formatting utilities
  const formatDate = (isoString) => {
    if (!isoString) return '';
    // Extract date portion in case time elements are included
    const datePart = isoString.split('T')[0];
    return datePart.replace(/-/g, '/');
  };

  const formatProfit = (value) => {
    const num = Number(value);
    if (isNaN(num)) return '$0';
    // Format USD with no decimals
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Clipboard copy utilities
  const handleCopyLink = () => {
    if (referralShare?.link) {
      navigator.clipboard.writeText(referralShare.link);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleCopyCode = () => {
    if (referralShare?.code) {
      navigator.clipboard.writeText(referralShare.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  // Pagination Logic
  const totalItems = referralsList.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentReferrals = referralsList.slice(indexOfFirstItem, indexOfLastItem);

  const pageNumbers = [];
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // Calculate en-dash entry bounds
  const fromEntry = totalItems === 0 ? 0 : indexOfFirstItem + 1;
  const toEntry = Math.min(indexOfLastItem, totalItems);

  return (
    <>
      <Navbar />
      <main className="dashboard-page fade-in">
        <div className="container">
          
          {/* Header */}
          <div className="dashboard-header">
            <h1>Referral Dashboard</h1>
            <p className="dashboard-subtitle">Track your referrals, earnings, and partner activity in one place.</p>
          </div>

          {error && (
            <div className="alert alert-danger" role="alert">
              <strong>Error:</strong> {error}
            </div>
          )}

          {loading && (
            <div className="spinner-container">
              <div className="spinner"></div>
              <p>Loading referral statistics...</p>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Overview Cards */}
              <section className="metrics-grid" role="region" aria-label="Overview metrics">
                <h2 className="section-title">Overview</h2>
                {metrics.map((metric, idx) => (
                  <div key={metric.id || idx} className="card metric-card">
                    <span className="metric-label">{metric.label}</span>
                    <span className="metric-value">{metric.value}</span>
                  </div>
                ))}
              </section>

              {/* Service Summary & Share Referral Panels */}
              <div className="middle-sections-grid">
                
                {/* Service Summary Section */}
                <section className="card" aria-label="Service summary">
                  <h2 className="section-title">Service summary</h2>
                  {serviceSummary ? (
                    <div className="summary-widget-list">
                      <div className="summary-widget-item">
                        <span className="summary-widget-label">Service</span>
                        <span className="summary-widget-value">{serviceSummary.service}</span>
                      </div>
                      <div className="summary-widget-item">
                        <span className="summary-widget-label">Your Referrals</span>
                        <span className="summary-widget-value">{serviceSummary.yourReferrals}</span>
                      </div>
                      <div className="summary-widget-item">
                        <span className="summary-widget-label">Active Referrals</span>
                        <span className="summary-widget-value">{serviceSummary.activeReferrals}</span>
                      </div>
                      <div className="summary-widget-item">
                        <span className="summary-widget-label">Total Ref. Earnings</span>
                        <span className="summary-widget-value">{serviceSummary.totalRefEarnings}</span>
                      </div>
                    </div>
                  ) : (
                    <p className="empty-state">No service summary details.</p>
                  )}
                </section>

                {/* Share Referral Section */}
                <section className="card" aria-label="Share referral">
                  <h2 className="section-title">Refer friends and earn more</h2>
                  
                  <div className="share-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="ref-link-field" className="form-label">Your Referral Link</label>
                      {copiedLink && <span className="copy-feedback-toast" style={{ color: 'var(--success)', fontSize: '0.8rem', fontWeight: 500 }}>Copied!</span>}
                    </div>
                    <div className="share-input-group">
                      <input 
                        id="ref-link-field" 
                        type="text" 
                        readOnly 
                        className="share-input" 
                        value={referralShare.link || ''} 
                      />
                      <button 
                        type="button" 
                        className="btn btn-copy"
                        onClick={handleCopyLink}
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  <div className="share-field">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label htmlFor="ref-code-field" className="form-label">Your Referral Code</label>
                      {copiedCode && <span className="copy-feedback-toast" style={{ color: 'var(--success)', fontSize: '0.8rem', fontWeight: 500 }}>Copied!</span>}
                    </div>
                    <div className="share-input-group">
                      <input 
                        id="ref-code-field" 
                        type="text" 
                        readOnly 
                        className="share-input" 
                        value={referralShare.code || ''} 
                      />
                      <button 
                        type="button" 
                        className="btn btn-copy"
                        onClick={handleCopyCode}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </section>
              </div>

              {/* Referrals Table Section */}
              <section className="card table-card">
                <h2 className="section-title">All referrals</h2>
                
                {/* Table Filter Controls */}
                <div className="table-controls">
                  <div className="search-wrapper">
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Name or service…" 
                      aria-label="Search referrals"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                    />
                  </div>

                  <div className="sort-wrapper">
                    <label className="form-label sort-label" style={{ margin: 0, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      Sort by date
                      <select
                        id="sort-select-field"
                        className="sort-select"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                      >
                        <option value="desc">Newest first</option>
                        <option value="asc">Oldest first</option>
                      </select>
                    </label>
                  </div>
                </div>

                {/* Table Layout */}
                <div className="table-wrapper">
                  <table className="referrals-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentReferrals.length > 0 ? (
                        currentReferrals.map((row) => (
                          <tr 
                            key={row.id} 
                            onClick={() => navigate(`/referral/${row.id}`)}
                            title={`View details for ${row.name}`}
                          >
                            <td>{row.name}</td>
                            <td>{row.serviceName}</td>
                            <td>{formatDate(row.date)}</td>
                            <td>{formatProfit(row.profit)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="empty-state">
                            No matching entries
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <div className="pagination-container">
                  <div className="pagination-info">
                    Showing {fromEntry}–{toEntry} of {totalItems} entries
                  </div>
                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="page-btn page-nav-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    >
                      Previous
                    </button>
                    
                    {totalPages > 1 && pageNumbers.map((num) => (
                      <button
                        key={num}
                        type="button"
                        className={`page-btn ${currentPage === num ? 'active' : ''}`}
                        onClick={() => setCurrentPage(num)}
                      >
                        {num}
                      </button>
                    ))}

                    <button
                      type="button"
                      className="page-btn page-nav-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

        </div>
      </main>
      <Footer />
    </>
  );
};

export default Dashboard;
