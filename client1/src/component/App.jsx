import React, { useState } from 'react';
import './App.css';
import Login from './Login';
import Singup from './Singup';

export default function App() {
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [user, setUser] = useState(null);

  const handleUploadPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('profilePhoto', file);
    formData.append('userId', user.id);

    try {
      const res = await fetch('http://localhost:5000/api/upload-profile-photo', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setUser({ ...user, profilePhoto: data.imagePath });
      alert('Profile photo uploaded!');
    } catch {
      alert('Error uploading photo');
    }
  };

  return (
    <div className="app-container">
      {!user ? (
        <div className="auth-section">
          <div className="auth-header">
            <h1 className="app-title">Welcome to Profile App</h1>
            <p className="app-subtitle">Login or create your account</p>
          </div>
          
          <div className="auth-buttons">
            <button className="main-btn primary" onClick={() => setShowLogin(true)}>
              <span>Login</span>
            </button>
            <button className="main-btn secondary" onClick={() => setShowSignup(true)}>
              <span>Register</span>
            </button>
          </div>

          {showLogin && (
            <div className="popup-overlay">
              <Login onClose={() => setShowLogin(false)} onLogin={setUser} />
            </div>
          )}
          {showSignup && (
            <div className="popup-overlay">
              <Singup onClose={() => setShowSignup(false)} />
            </div>
          )}
        </div>
      ) : (
        <div className="dashboard-container">
          <header className="dashboard-header">
            <h2 className="dashboard-title">Welcome back, {user.name}!</h2>
          </header>

          <div className="profile-card">
            <div className="profile-photo-section">
              {user.profilePhoto ? (
                <img
                  src={`http://localhost:5000${user.profilePhoto}`}
                  alt="Profile"
                  className="profile-photo"
                />
              ) : (
                <div className="photo-placeholder">
                  <span>No Photo</span>
                </div>
              )}
              <label htmlFor="photo-upload" className="upload-label">
                Change Photo
              </label>
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                onChange={handleUploadPhoto}
                className="upload-input"
              />
            </div>

            <div className="user-details">
              <div className="detail-row">
                <span className="detail-label">Email</span>
                <span className="detail-value">{user.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Member since</span>
                <span className="detail-value">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">User ID</span>
                <span className="detail-value">{user.id}</span>
              </div>
            </div>

            <button className="main-btn danger logout-btn" onClick={() => setUser(null)}>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
