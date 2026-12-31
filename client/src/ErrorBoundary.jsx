import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.error('Noor crashed:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ maxWidth: 440, margin: '60px auto', textAlign: 'center', padding: '0 20px' }}>
          <div style={{ fontSize: 56 }}>🌙</div>
          <h2 style={{ fontFamily: "'Baloo 2',cursive" }}>Oops, something went wrong.</h2>
          <p style={{ color: 'var(--muted)', fontWeight: 700, margin: '10px 0 20px' }}>
            Noor hit a small hiccup. Let's get you back.
          </p>
          <button className="btn" onClick={() => window.location.reload()}>🔄 Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}
