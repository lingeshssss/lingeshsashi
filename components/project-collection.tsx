"use client";
import { useState } from "react";
import { ProjectCard, pad } from "./ui";
import { projects } from "@/lib/content";
export function ProjectCollection() {
  const [filter, setFilter] = useState("All");
  const categories = [
    "All",
    ...new Set(projects.map((project) => project.category)),
  ];
  const shown = projects.filter(
    (project) => filter === "All" || project.category === filter,
  );
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {categories.map((label) => (
          <button
            key={label}
            aria-pressed={filter === label}
            onClick={() => setFilter(label)}
          >
            {label}{" "}
            <span>
              {pad(
                projects.filter(
                  (project) => label === "All" || project.category === label,
                ).length,
              )}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"} shown
      </p>
      {/* Keyed by filter so each change remounts the catalog and replays the
          staggered reveal, giving a brief, consistent filter transition. */}
      <div className="project-catalog" data-reveal-stagger key={filter}>
        {shown.map((project) => (
          <ProjectCard
            key={project.slug}
            project={project}
            index={projects.indexOf(project)}
            headingLevel={2}
          />
        ))}
      </div>
    </>
  );
}
