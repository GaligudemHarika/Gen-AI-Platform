import { useEffect, useState } from "react";
import "./App.css";

function App() {
  // ==========================
  // AUTH STATE
  // ==========================

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [showRegister, setShowRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [authLoading, setAuthLoading] = useState(false);

  // ==========================
  // TRANSFORMATION STATE
  // ==========================

  const [content, setContent] = useState("");
  const [type, setType] = useState("Summary");
  const [language, setLanguage] = useState("Telugu");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================
  // FILE UPLOAD STATE
  // ==========================

  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("");

  // ==========================
  // HISTORY
  // ==========================

  const [history, setHistory] = useState([]);

  // ==========================
  // LOGIN
  // ==========================

  const handleLogin = async (event) => {
    event.preventDefault();

    if (!email || !password) {
      alert("Please enter email and password.");
      return;
    }

    setAuthLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Login failed"
        );
      }

      localStorage.setItem("token", data.token);

      setIsLoggedIn(true);
      setPassword("");

      alert("Login successful!");
    } catch (error) {
      console.error("Login error:", error);

      alert(
        error.message ||
          "Login failed. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ==========================
  // REGISTER
  // ==========================

  const handleRegister = async (event) => {
    event.preventDefault();

    if (!name || !email || !password) {
      alert("Please fill all fields.");
      return;
    }

    setAuthLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Registration failed"
        );
      }

      alert(
        "Registration successful! Please login."
      );

      setName("");
      setEmail("");
      setPassword("");

      setShowRegister(false);
    } catch (error) {
      console.error(
        "Registration error:",
        error
      );

      alert(
        error.message ||
          "Registration failed."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // ==========================
  // LOGOUT
  // ==========================

  const handleLogout = () => {
    localStorage.removeItem("token");

    setIsLoggedIn(false);

    setHistory([]);
    setResult("");
    setContent("");
    setFileName("");

    alert("Logged out successfully.");
  };

  // ==========================
  // LOAD HISTORY
  // ==========================

  const loadHistory = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/transform/history",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (data.success) {
        setHistory(
          data.transformations || []
        );
      }
    } catch (error) {
      console.error(
        "Failed to load history:",
        error
      );
    }
  };

  // ==========================
  // LOAD HISTORY AFTER LOGIN
  // ==========================

  useEffect(() => {
    if (isLoggedIn) {
      loadHistory();
    }
  }, [isLoggedIn]);

  // ==========================
  // TRANSFORM CONTENT
  // ==========================

  const transformContent = async () => {
    if (!content.trim()) {
      alert(
        "Please enter content or upload a file first."
      );
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first.");
      setIsLoggedIn(false);
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/transform",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            content,
            type,
            language,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Transformation failed"
        );
      }

      setResult(
        data.result ||
          "Transformation completed."
      );

      loadHistory();
    } catch (error) {
      console.error(
        "Transformation error:",
        error
      );

      setResult(
        error.message ||
          "Transformation failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================
  // FILE UPLOAD
  // ==========================

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    setUploading(true);
    setResult("");
    setFileName(file.name);

    const formData = new FormData();

    formData.append("file", file);

    try {
      const response = await fetch(
        "http://localhost:5000/api/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "File upload failed"
        );
      }

      // Put extracted text directly
      // into the transformation textarea
      setContent(
        data.extractedText || ""
      );

    } catch (error) {
      console.error(
        "Upload error:",
        error
      );

      alert(
        error.message ||
          "File upload failed."
      );

      setFileName("");
    } finally {
      setUploading(false);

      // Allow uploading the same file again
      event.target.value = "";
    }
  };

  // ==========================
  // FORMAT DATE
  // ==========================

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };

  // =====================================================
  // LOGIN / REGISTER PAGE
  // =====================================================

  if (!isLoggedIn) {
    return (
      <div className="auth-page">

        <div className="auth-card">

          <div className="logo">
            ✨ GenAI
          </div>

          <h1>
            {showRegister
              ? "Create Account"
              : "Welcome Back"}
          </h1>

          <p>
            {showRegister
              ? "Create your GenAI Platform account"
              : "Login to continue to GenAI Platform"}
          </p>

          <form
            onSubmit={
              showRegister
                ? handleRegister
                : handleLogin
            }
          >

            {showRegister && (
              <div className="auth-field">

                <label>Name</label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                  placeholder="Enter your name"
                />

              </div>
            )}

            <div className="auth-field">

              <label>Email</label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="Enter your email"
              />

            </div>

            <div className="auth-field">

              <label>Password</label>

              <input
                type="password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter your password"
              />

            </div>

            <button
              className="generate-button"
              type="submit"
              disabled={authLoading}
            >
              {authLoading
                ? "Please wait..."
                : showRegister
                ? "Create Account"
                : "Login"}
            </button>

          </form>

          <div className="auth-switch">

            {showRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() =>
                setShowRegister(!showRegister)
              }
            >
              {showRegister
                ? "Login"
                : "Register"}
            </button>

          </div>

        </div>

      </div>
    );
  }

  // =====================================================
  // MAIN APPLICATION
  // =====================================================

  return (
    <div className="app">

      {/* HEADER */}

      <header className="header">

        <div className="logo">
          ✨ GenAI
        </div>

        <nav>

          <a href="#home">
            Home
          </a>

          <a href="#transform">
            Transform
          </a>

          <a href="#history">
            History
          </a>

          <a href="#about">
            About
          </a>

          <button
            onClick={handleLogout}
            className="logout-button"
          >
            Logout
          </button>

        </nav>

      </header>

      <main>

        {/* HERO */}

        <section
          className="hero"
          id="home"
        >

          <div className="hero-content">

            <p className="tag">
              AI-POWERED CONTENT TRANSFORMATION
            </p>

            <h1>
              Transform Your Content

              <span>
                With Generative AI
              </span>
            </h1>

            <p className="description">
              Transform your content using
              generative AI. Rewrite, summarize,
              simplify, improve, and extract
              useful information from your text.
            </p>

            <a
              href="#transform"
              className="hero-button"
            >
              Start Transforming →
            </a>

          </div>

        </section>

        {/* TRANSFORM */}

        <section
          className="transform-section"
          id="transform"
        >

          <div className="section-heading">

            <p className="tag">
              CONTENT TRANSFORMATION
            </p>

            <h2>
              Transform Your Content
            </h2>

            <p>
              Enter your content or upload a
              file and select the transformation
              you need.
            </p>

          </div>

          <div className="transform-container">

            {/* INPUT */}

            <div className="input-card">

              <label htmlFor="content">
                Your Content
              </label>

              <textarea
                id="content"
                value={content}
                onChange={(e) =>
                  setContent(e.target.value)
                }
                placeholder="Enter your content here..."
              />

              {/* FILE UPLOAD */}

              <div className="file-upload">

                <label htmlFor="file">
                  📁 Upload TXT, PDF, DOCX or Image
                </label>

                <input
                  id="file"
                  type="file"
                  accept=".txt,.pdf,.docx,.jpg,.jpeg,.png,.webp"
                  onChange={handleFileUpload}
                  disabled={uploading}
                />

                {uploading && (
                  <p>
                    Uploading and extracting
                    text...
                  </p>
                )}

                {fileName &&
                  !uploading && (
                    <p>
                      Selected file:{" "}
                      <strong>
                        {fileName}
                      </strong>
                    </p>
                  )}

              </div>

              {/* TRANSFORMATION TYPE */}

              <div className="options">

                <label htmlFor="type">
                  Transformation Type
                </label>

                <select
                  id="type"
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value)
                  }
                >

                  <option value="Summary">
                    Summarize
                  </option>

                  <option value="Rewrite">
                    Rewrite
                  </option>

                  <option value="Improve">
                    Improve Content
                  </option>

                  <option value="Formal">
                    Make Formal
                  </option>

                  <option value="Simple">
                    Make Simple
                  </option>

                  <option value="Keywords">
                    Extract Keywords
                  </option>

                  <option value="Translation">
                    Translate
                  </option>

                </select>

              </div>

              {/* LANGUAGE */}

              {type === "Translation" && (
                <div className="options">

                  <label htmlFor="language">
                    Translation Language
                  </label>

                  <select
                    id="language"
                    value={language}
                    onChange={(e) =>
                      setLanguage(
                        e.target.value
                      )
                    }
                  >

                    <option value="Telugu">
                      Telugu
                    </option>

                    <option value="Hindi">
                      Hindi
                    </option>

                    <option value="Tamil">
                      Tamil
                    </option>

                    <option value="Kannada">
                      Kannada
                    </option>

                    <option value="English">
                      English
                    </option>

                  </select>

                </div>
              )}

              {/* TRANSFORM BUTTON */}

              <button
                className="generate-button"
                onClick={transformContent}
                disabled={
                  loading ||
                  uploading
                }
              >

                {loading
                  ? "Transforming..."
                  : "✨ Transform Content"}

              </button>

            </div>

            {/* OUTPUT */}

            <div className="output-card">

              <div className="output-header">

                <h3>
                  AI Result
                </h3>

                <span>
                  Generated Output
                </span>

              </div>

              <div className="result-box">

                {result ? (
                  <p>
                    {result}
                  </p>
                ) : (
                  <div className="empty-result">

                    <div className="result-icon">
                      ✨
                    </div>

                    <h3>
                      Your transformed
                      content will appear here
                    </h3>

                    <p>
                      Enter content or upload
                      a file and click the
                      transform button to
                      generate your result.
                    </p>

                  </div>
                )}

              </div>

            </div>

          </div>

        </section>

        {/* HISTORY */}

        <section
          className="history-section"
          id="history"
        >

          <div className="section-heading">

            <p className="tag">
              TRANSFORMATION HISTORY
            </p>

            <h2>
              Previous Transformations
            </h2>

            <p>
              View your previously generated
              AI transformations.
            </p>

          </div>

          <div className="history-container">

            {history.length === 0 ? (
              <div className="empty-history">

                <div className="result-icon">
                  📜
                </div>

                <h3>
                  No transformation
                  history yet
                </h3>

                <p>
                  Your completed
                  transformations will
                  appear here.
                </p>

              </div>
            ) : (
              history.map((item) => (

                <div
                  className="history-card"
                  key={item._id}
                >

                  <div className="history-header">

                    <h3>
                      {item.type}
                    </h3>

                    <span>
                      {formatDate(
                        item.createdAt
                      )}
                    </span>

                  </div>

                  <div className="history-content">

                    <div>

                      <h4>
                        Original Content
                      </h4>

                      <p>
                        {item.content}
                      </p>

                    </div>

                    <div>

                      <h4>
                        AI Result
                      </h4>

                      <p>
                        {item.result}
                      </p>

                    </div>

                  </div>

                </div>

              ))
            )}

          </div>

        </section>

        {/* ABOUT */}

        <section
          className="about"
          id="about"
        >

          <p className="tag">
            ABOUT THE PLATFORM
          </p>

          <h2>
            One Platform. Multiple
            Transformations.
          </h2>

          <div className="features">

            <div className="feature">

              <span>
                ⚡
              </span>

              <h3>
                Fast
              </h3>

              <p>
                Transform content quickly
                using an AI-powered workflow.
              </p>

            </div>

            <div className="feature">

              <span>
                🤖
              </span>

              <h3>
                AI Powered
              </h3>

              <p>
                Use generative AI to create
                useful and meaningful outputs.
              </p>

            </div>

            <div className="feature">

              <span>
                🔄
              </span>

              <h3>
                Flexible
              </h3>

              <p>
                Choose different transformation
                options for your content.
              </p>

            </div>

          </div>

        </section>

      </main>

      <footer>

        <p>
          © 2026 Gen-AI Platform.
          Built with React and Generative AI.
        </p>

      </footer>

    </div>
  );
}

export default App;