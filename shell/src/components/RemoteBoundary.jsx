import { Component } from 'react';

// Atrapa cualquier error de carga de un microfrontend remoto y muestra
// un fallback en lugar de romper toda la aplicación.
export default class RemoteBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}
