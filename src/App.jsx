import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Lenis from "./framer/Lenis.js";
import { ViewportDistortion } from "./framer/Viewportdistortion.js";
import { ViewportImage } from "./framer/Viewportimage.js";

const projects = [
  {
    number: "01",
    title: "ShipRight",
    href: "#/project-1",
    video: "videos/shipright.mp4",
    alt: "ShipRight project preview",
  },
  {
    number: "02",
    title: "Metadata Anomaly",
    href: "https://arianawhite.design/metadata-anomaly/",
    video: "videos/metadata-anomaly.mp4",
    alt: "Metadata Anomaly project preview",
  },
  {
    number: "03",
    title: "Anthozoa",
    href: "#/project-3",
    video: "videos/anthozoa.mp4",
    alt: "Anthozoa project preview",
  },
];

const projectPages = {
  "/project-1": {
    number: "01",
    title: "ShipRight",
    url: "https://arianawhite.design/ShipRight/#Dashboard",
  },
  "/project-3": {
    number: "03",
    title: "Anthozoa",
    url: "https://arianawhite.design/Anthozoa/",
  },
};

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function ProjectCard({ project }) {
  return (
    <a
      className="project-card"
      href={project.href}
      aria-label={`View ${project.title}`}
    >
      <div className="project-card__media">
        <ViewportImage
          sourceType="video"
          videoFile={`${import.meta.env.BASE_URL}${project.video}`}
          alt={project.alt}
          fit="cover"
          radius={0}
          appear
          hoverZoom
        />
        <span className="project-card__arrow" aria-hidden="true">
          ↗
        </span>
      </div>
      <div className="project-card__caption">
        <span className="project-card__number">{project.number}</span>
        <h2>{project.title}</h2>
      </div>
    </a>
  );
}

function HomePage() {
  return (
    <main className="home-page">
      <header className="site-header">
        <a className="site-header__brand" href="#/" aria-label="Ariana White home">
          Ariana White<span className="site-header__mark">®</span>
        </a>
        <a className="site-header__work" href="#work">
          Selected work <span aria-hidden="true">↓</span>
        </a>
      </header>

      <section className="intro" aria-labelledby="intro-title">
        <p className="eyebrow">Portfolio / 2026</p>
        <h1 id="intro-title">
          Selected
          <br />
          <span>work</span>
          <span className="intro__count"> — 03</span>
        </h1>
      </section>

      <section className="projects" id="work" aria-label="Selected projects">
        {projects.map((project) => (
          <ProjectCard key={project.number} project={project} />
        ))}
      </section>

      <footer className="site-footer">
        <span>Ariana White</span>
        <a href="#/" aria-label="Back to top">
          Back to top ↑
        </a>
      </footer>
    </main>
  );
}

function ProjectPage({ project }) {
  return (
    <main className="project-page">
      <header className="project-page__header">
        <a className="site-header__brand" href="#/">
          Ariana White<span className="site-header__mark">®</span>
        </a>
        <a className="back-link" href="#/">
          <span aria-hidden="true">←</span> All projects
        </a>
      </header>

      <div className="project-page__title">
        <p className="eyebrow">Project {project.number}</p>
        <h1>{project.title}</h1>
      </div>

      <iframe
        className="project-frame"
        src={project.url}
        title={`${project.title} live project`}
        loading="lazy"
        allow="fullscreen"
        allowFullScreen
      />
    </main>
  );
}

export default function App() {
  return (
    <>
      <Lenis smooth intensity={12} />
      <div className="distortion-layer" aria-hidden="true">
        <ViewportDistortion
          style={{ position: "fixed", inset: 0 }}
          zIndex={20}
          strength={0.09}
        />
      </div>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/project-1"
          element={<ProjectPage project={projectPages["/project-1"]} />}
        />
        <Route
          path="/project-3"
          element={<ProjectPage project={projectPages["/project-3"]} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
