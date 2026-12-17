
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
    const [originalUrl, setOriginalUrl] = useState("");
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleShorten = (e) => {
        e.preventDefault();

        if (!originalUrl.trim()) return;

        sessionStorage.setItem("pendingUrl", originalUrl.trim());

        navigate(user ? "/dashboard" : "/register");
    };

    return (
        <div className="home-page">

            {/* Navigation */}
            <nav className="home-navbar">

                <Link to="/" className="home-logo">
                    link<span>ly</span>
                </Link>

                <div className="home-nav-links">
                    <a href="#features">Features</a>
                    <a href="#about">About</a>
                    <a href="#how-it-works">How it works</a>
                </div>

                <div className="home-nav-actions">
                    <Link to="/login" className="nav-login">
                        Log in
                    </Link>

                    <Link to="/register" className="nav-quote">
                        Get Started
                    </Link>

                    <Link to="/register" className="nav-signup">
                        Sign up Free
                    </Link>
                </div>

            </nav>

            {/* Hero Section */}
            <main className="home-hero">

                {/* Decorative Stars */}
                <span className="hero-star star-one">✳</span>
                <span className="hero-star star-two">✧</span>
                <span className="hero-star star-three">✳</span>
                <span className="hero-star star-four">✧</span>
                <span className="hero-star star-five">✳</span>
                <span className="hero-star star-six">○</span>

                {/* Hero Icon */}
                <div className="hero-icon">
                    <span>↗</span>
                </div>

                <p className="hero-label">LINKLY LINKS</p>

                <h1>
                    Short links.
                    <br />
                    <span>Big possibilities.</span>
                </h1>

                <p className="hero-description">
                    Make every link count. Create short URLs, share them
                    anywhere, and track how many people click.
                </p>

                {/* URL Shortener */}
                <div className="hero-shortener">

                    <form onSubmit={handleShorten}>

                        <input
                            type="url"
                            placeholder="Place your long link here"
                            value={originalUrl}
                            onChange={(e) => setOriginalUrl(e.target.value)}
                            required
                        />

                        <button type="submit">
                            Shorten URL
                        </button>

                    </form>

                    <p>
                        By shortening a link, I agree to the{" "}
                        <a href="#about">Linkly Terms of Service</a>.
                    </p>

                </div>

                {/* Dashboard Preview */}
                <section className="preview-section" id="features">

                    <div className="preview-window">

                        {/* Preview Sidebar */}
                        <aside className="preview-sidebar">

                            <div className="preview-brand">L</div>

                            <div className="preview-side-item active">⌂</div>
                            <div className="preview-side-item">↗</div>
                            <div className="preview-side-item">▦</div>
                            <div className="preview-side-item">⚙</div>

                        </aside>

                        {/* Preview Content */}
                        <div className="preview-content">

                            <div className="preview-topbar">
                                <span>Linkly Dashboard</span>
                                <div className="preview-avatar">U</div>
                            </div>

                            <div className="preview-heading">

                                <div>
                                    <h2>My Links</h2>
                                    <p>Manage and track your shortened links.</p>
                                </div>

                                <span className="preview-create">
                                    + Create Link
                                </span>

                            </div>

                            {/* Statistics */}
                            <div className="preview-stats">

                                <div className="preview-stat">
                                    <span>Total Links</span>
                                    <strong>120</strong>
                                </div>

                                <div className="preview-stat">
                                    <span>Total Clicks</span>
                                    <strong>2,450</strong>
                                </div>

                                <div className="preview-stat">
                                    <span>Active Links</span>
                                    <strong>98</strong>
                                </div>

                            </div>

                            {/* Search Preview */}
                            <div className="preview-search">
                                <span>⌕</span>
                                Search your links...
                            </div>

                            {/* Table Preview */}
                            <div className="preview-table">

                                <div className="preview-table-row preview-table-header">
                                    <span>Original URL</span>
                                    <span>Short Link</span>
                                    <span>Clicks</span>
                                </div>

                                <div className="preview-table-row">
                                    <span>youtube.com/...</span>
                                    <span>linkly.in/abc12</span>
                                    <strong>245</strong>
                                </div>

                                <div className="preview-table-row">
                                    <span>github.com/...</span>
                                    <span>linkly.in/xyz45</span>
                                    <strong>128</strong>
                                </div>

                                <div className="preview-table-row">
                                    <span>google.com/...</span>
                                    <span>linkly.in/pqr78</span>
                                    <strong>89</strong>
                                </div>

                            </div>

                        </div>

                    </div>

                </section>

                {/* Features */}
                <section className="home-features" id="how-it-works">

                    <h2>Everything you need in one place.</h2>

                    <div className="feature-grid">

                        <div className="feature-card">
                            <span>↗</span>
                            <h3>Shorten Links</h3>
                            <p>
                                Create short, easy-to-share links from long URLs.
                            </p>
                        </div>

                        <div className="feature-card">
                            <span>◉</span>
                            <h3>Track Clicks</h3>
                            <p>
                                Monitor the total clicks received by your links.
                            </p>
                        </div>

                        <div className="feature-card">
                            <span>▤</span>
                            <h3>Manage Links</h3>
                            <p>
                                Search, organize, and manage all your URLs.
                            </p>
                        </div>

                    </div>

                </section>

                {/* Footer */}
                <footer className="home-footer" id="about">

                    <Link to="/" className="home-logo">
                        link<span>ly</span>
                    </Link>

                    <p>Make every link count.</p>

                    <p>© 2026 Linkly. All rights reserved.</p>

                </footer>

            </main>

        </div>
    );
}

export default Home;
