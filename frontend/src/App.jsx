import { useEffect, useMemo, useState } from "react";

const pipelineCards = [
  {
    title: "Build from GitHub",
    eyebrow: "Source",
    description: "OpenShift pulls the project from the root repository and starts the build."
  },
  {
    title: "Container Image",
    eyebrow: "S2I",
    description: "The Node.js Source-to-Image builder turns the app into a runnable container image."
  },
  {
    title: "Deployment",
    eyebrow: "Pods",
    description: "A deployment keeps the Express server and built React frontend running together."
  },
  {
    title: "Route",
    eyebrow: "Network",
    description: "A public OpenShift Route exposes the single fullstack service to the browser."
  },
  {
    title: "Scaling",
    eyebrow: "Ops",
    description: "Replicas can be increased to show how OpenShift scales the same application."
  }
];

function App() {
  const [health, setHealth] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApiData() {
      try {
        const [healthResponse, servicesResponse] = await Promise.all([
          fetch("/api/health"),
          fetch("/api/services")
        ]);

        if (!healthResponse.ok || !servicesResponse.ok) {
          throw new Error("Backend API returned an unexpected response.");
        }

        const healthData = await healthResponse.json();
        const servicesData = await servicesResponse.json();

        setHealth(healthData);
        setServices(servicesData.services || []);
      } catch (apiError) {
        setError(apiError.message || "Could not connect to the backend API.");
      } finally {
        setLoading(false);
      }
    }

    loadApiData();
  }, []);

  const apiStatusLabel = useMemo(() => {
    if (loading) {
      return "Checking API";
    }

    if (error) {
      return "API offline";
    }

    return health?.status === "ok" ? "API online" : "API unknown";
  }, [error, health, loading]);

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-content">
          <div className="badge-row">
            <span className="live-dot" />
            <span>{apiStatusLabel}</span>
          </div>

          <h1>Red Hat OpenShift Demo</h1>
          <p className="subtitle">Deploying a fullstack application on Red Hat OpenShift</p>

          <div className="hero-actions">
            <a href="/api/health" className="button button-primary">
              Health API
            </a>
            <a href="/api/services" className="button button-secondary">
              Services API
            </a>
          </div>
        </div>

        <div className="cluster-panel" aria-label="OpenShift deployment flow">
          <div className="cluster-ring ring-one" />
          <div className="cluster-ring ring-two" />
          <div className="cluster-core">
            <span>Git</span>
            <strong>8080</strong>
            <span>Route</span>
          </div>
          <div className="node node-a">Build</div>
          <div className="node node-b">Image</div>
          <div className="node node-c">Pod</div>
        </div>
      </section>

      <section className="status-section">
        <div className="status-card api-card">
          <span className="section-kicker">Backend check</span>
          {loading && <p className="status-message">Loading API status...</p>}
          {error && <p className="status-message error">{error}</p>}
          {!loading && !error && (
            <>
              <h2>{health.message}</h2>
              <p>Express is serving API routes and the React production build from the same Node.js process.</p>
            </>
          )}
        </div>

        <div className="status-card command-card">
          <span className="section-kicker">One-command deploy</span>
          <code>npm start</code>
          <p>Builds the Vite frontend, then starts the Express backend on the OpenShift target port.</p>
        </div>
      </section>

      <section className="pipeline-section">
        <div className="section-heading">
          <span className="section-kicker">Cloud workflow</span>
          <h2>From repository to exposed application</h2>
        </div>

        <div className="pipeline-grid">
          {pipelineCards.map((card, index) => (
            <article className="pipeline-card" key={card.title}>
              <div className="card-number">{String(index + 1).padStart(2, "0")}</div>
              <span>{card.eyebrow}</span>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="services-section">
        <div className="section-heading">
          <span className="section-kicker">API data</span>
          <h2>OpenShift services returned by Express</h2>
        </div>

        <div className="services-grid">
          {loading &&
            Array.from({ length: 5 }).map((_, index) => (
              <div className="service-card skeleton" key={index} />
            ))}

          {!loading &&
            !error &&
            services.map((service) => (
              <article className="service-card" key={service.id}>
                <span>{service.category}</span>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
              </article>
            ))}
        </div>
      </section>
    </main>
  );
}

export default App;
