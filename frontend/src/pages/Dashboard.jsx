
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [originalUrl, setOriginalUrl] = useState("");
    const [shortUrl, setShortUrl] = useState("");
    const [urls, setUrls] = useState([]);

    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(5);

    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch URLs from backend
    const fetchUrls = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/urls", {
                params: {
                    page,
                    limit,
                    search
                }
            });

            setUrls(response.data.data);
            setPagination(response.data.pagination);

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to fetch URLs"
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch URLs whenever page, limit, or search changes
    useEffect(() => {
        fetchUrls();
    }, [page, limit, search]);

    // Create short URL
    const handleCreateUrl = async (e) => {
        e.preventDefault();

        try {
            setCreating(true);
            setError("");
            setMessage("");
            setShortUrl("");

            const response = await API.post("/urls", {
                originalUrl
            });

            setShortUrl(response.data.shortUrl);
            setMessage(response.data.message);
            setOriginalUrl("");

            // Refresh URL list
            setPage(1);
            if (page === 1) {
                await fetchUrls();
            }

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to create short URL"
            );
        } finally {
            setCreating(false);
        }
    };

    // Copy short URL
    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(shortUrl);
            setMessage("Short URL copied successfully!");
        } catch {
            setError("Unable to copy URL");
        }
    };

    // Logout
    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <div>
                    <h1>Mini URL Shortener</h1>
                    <p>Welcome, {user?.name || "User"}!</p>
                </div>

                <button onClick={handleLogout}>
                    Logout
                </button>
            </header>

            {/* Create URL */}
            <section className="create-section">
                <h2>Create Short URL</h2>

                <form onSubmit={handleCreateUrl}>
                    <input
                        type="url"
                        placeholder="Enter your original URL"
                        value={originalUrl}
                        onChange={(e) => setOriginalUrl(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={creating}>
                        {creating ? "Creating..." : "Shorten URL"}
                    </button>
                </form>

                {shortUrl && (
                    <div className="short-url-result">
                        <p>Generated Short URL:</p>

                        <a href={shortUrl} target="_blank" rel="noreferrer">
                            {shortUrl}
                        </a>

                        <button onClick={handleCopy}>
                            Copy
                        </button>
                    </div>
                )}

                {message && <p className="success-message">{message}</p>}
                {error && <p className="error-message">{error}</p>}
            </section>

            {/* URL List */}
            <section className="url-list-section">
                <h2>Your URLs</h2>

                <div className="url-controls">
                    <input
                        type="search"
                        placeholder="Search original URL..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />

                    <select
                        value={limit}
                        onChange={(e) => {
                            setLimit(Number(e.target.value));
                            setPage(1);
                        }}
                    >
                        <option value={5}>5 per page</option>
                        <option value={8}>8 per page</option>
                        <option value={10}>10 per page</option>
                        <option value={20}>20 per page</option>
                    </select>
                </div>

                {loading ? (
                    <p>Loading URLs...</p>
                ) : urls.length === 0 ? (
                    <p>No URLs found.</p>
                ) : (
                    <div className="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Original URL</th>
                                    <th>Short URL</th>
                                    <th>Total Clicks</th>
                                    <th>Created At</th>
                                </tr>
                            </thead>

                            <tbody>
                                {urls.map((url) => (
                                    <tr key={url._id}>
                                        <td>
                                            <a
                                                href={url.originalUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {url.originalUrl}
                                            </a>
                                        </td>

                                        <td>
                                            <a
                                                href={`${API.defaults.baseURL.replace("/api", "")}/${url.shortCode}`}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {url.shortCode}
                                            </a>
                                        </td>

                                        <td>{url.clicks}</td>

                                        <td>
                                            {new Date(url.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                <div className="pagination">
                    <button
                        disabled={!pagination.hasPreviousPage || loading}
                        onClick={() => setPage((prev) => prev - 1)}
                    >
                        Previous
                    </button>

                    <span>
                        Page {pagination.currentPage || page} of {pagination.totalPages || 1}
                    </span>

                    <button
                        disabled={!pagination.hasNextPage || loading}
                        onClick={() => setPage((prev) => prev + 1)}
                    >
                        Next
                    </button>
                </div>

                <p>
                    Total URLs: {pagination.totalUrls ?? 0}
                </p>
            </section>
        </div>
    );
}

export default Dashboard;
