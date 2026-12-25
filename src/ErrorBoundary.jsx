import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="min-h-screen bg-page p-6 text-fg sm:p-12">
          <section className="card mx-auto max-w-lg p-6">
            <h1 className="text-xl font-medium">Lazy Dev stopped working</h1>
            <p className="mt-2 text-fg-2">
              Reload the page to continue. Your pins, history and custom tools
              are saved in this browser.
            </p>
            <button
              type="button"
              className="btn btn-primary mt-6"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
