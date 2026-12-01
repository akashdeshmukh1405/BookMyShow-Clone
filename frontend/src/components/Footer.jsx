import React from 'react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#1f2129',
      padding: '2rem 5%',
      textAlign: 'center',
      borderTop: '1px solid #374151',
      fontSize: '0.9rem',
      color: '#9ca3af',
      marginTop: 'auto'
    }}>
      <p style={{ fontWeight: '600', color: '#f84464', marginBottom: '0.5rem', fontSize: '1.1rem' }}>MovieBook</p>
      <p style={{ marginBottom: '1rem' }}>Your ultimate destination for movie tickets booking online. Built with Spring Boot, React, and PostgreSQL.</p>
      <p>&copy; {new Date().getFullYear()} MovieBook Clone. All Rights Reserved. Sandbox Mode Active.</p>
    </footer>
  );
};

export default Footer;
