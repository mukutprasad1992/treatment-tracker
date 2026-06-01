"use client"
import React from 'react';
import { useRouter } from 'next/navigation';
import LockIcon from '@mui/icons-material/Lock';

const AccessDenied = () => {
  const router = useRouter();

  const goBack = () => {
    router.back();
  };

  const containerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    backgroundColor: '#f8f8f8',
  };

  const cardStyle: any = {
    backgroundColor: '#fff',
    padding: '40px',
    borderRadius: '10px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    textAlign: 'center',
  };

  const titleStyle = {
    fontSize: '2em',
    marginBottom: '20px',
    color: '#ff0000',
  };

  const messageStyle = {
    fontSize: '1.2em',
    marginBottom: '30px',
    color: '#333',
  };

  const buttonStyle = {
    padding: '10px 20px',
    fontSize: '1em',
    color: '#fff',
    backgroundColor: '#0070f3',
    border: 'none',
    borderRadius: '5px',
    cursor: 'pointer',
  };

  const buttonHoverStyle = {
    backgroundColor: '#005bb5',
  };

  const iconStyle = {
    fontSize: '4em',
    color: '#666',
    marginBottom: '20px',
  };
  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <LockIcon style={iconStyle} />
        <h1 style={titleStyle}>Access Denied</h1>
        <p style={messageStyle}>You do not have permission to view this page.</p>
        {/* <button
          style={buttonStyle}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = buttonHoverStyle.backgroundColor}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = buttonStyle.backgroundColor}
          onClick={goBack}
        >
          Go Back
        </button> */}

        <button
          style={buttonStyle}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = buttonHoverStyle.backgroundColor}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = buttonStyle.backgroundColor}
          onFocus={(e) => e.currentTarget.style.backgroundColor = buttonHoverStyle.backgroundColor}
          onBlur={(e) => e.currentTarget.style.backgroundColor = buttonStyle.backgroundColor}
          onClick={goBack}
        >
          Go Back
        </button>

      </div>
    </div>
  );
}

export default AccessDenied;
