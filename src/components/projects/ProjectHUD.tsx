"use client";

/*
 * Projects lives in the editor pane. The current cover sits on a curved strip
 * with its neighbors in view, above a centered caption and a position scale.
 * Picking a cover straightens it and moves it beside the inspector. Narrow
 * panes stack the image and drawer. The same catalog drives both views.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, GalleryHorizontal, LayoutGrid, Mouse, X } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { useIDEStore } from "@/store/useIDEStore";
import { PROJECTS, projectsFor, type ProjectFilter, type ProjectItem } from "@/src/data/projects";
import { useProjectStageStore } from "@/src/store/useProjectStageStore";
import styles from "./projects.module.css";

gsap.registerPlugin(useGSAP);

const ProjectsCanvas = dynamic(() => import("./webgl/ProjectsCanvas"), { ssr: false });
const filters: ProjectFilter[] = ["Featured", "All", "AI & Agents", "Full-Stack"];
const ordinal = (number: number) => String(number).padStart(2, "0");
const tint = (project: ProjectItem) => ({
  "--light": project.palette[0], "--shade": project.palette[1],
}) as CSSProperties;

function Stack({ items, category }: { items: string[]; category?: ProjectItem["category"] }) {
  return (
    <ul className={styles.stack} aria-label={category ? "Category and technology stack" : "Technology stack"}>
      {category && <li className={styles.category}>{category}</li>}
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

function Cover({ project }: { project: ProjectItem }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={styles.cover} style={tint(project)}>
      {failed ? <span>Preview unavailable</span> : (
        <Image src={project.image} alt={project.alt} width={800} height={500} unoptimized onError={() => setFailed(true)} />
      )}
    </span>
  );
}

function caseTitle(project: ProjectItem) {
  if (project.id === "urban-assist" || project.id === "urban-assist-pro") return "Urban Assist + Pro";
  if (project.id === "vahnly" || project.id === "vahnly-driver") return "Vahnly Rider + Driver";
  return project.title;
}

function ProjectGrid({ projects, reduced }: { projects: ProjectItem[]; reduced: boolean }) {
  const openProject = useProjectStageStore((state) => state.openProject);

  const handleMove = (event: React.PointerEvent<HTMLLIElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 8; // max ±4deg
    const ry = (px - 0.5) * 8; // max ±4deg
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
  };

  const handleLeave = (event: React.PointerEvent<HTMLLIElement>) => {
    const el = event.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <ul className={styles.grid} aria-label="Projects">
      {projects.map((project, index) => (
        <li
          key={project.id}
          className={styles.tiltCard}
          style={{ ...tint(project), animationDelay: `${Math.min(index * 40, 280)}ms` } as CSSProperties}
          onPointerMove={handleMove}
          onPointerLeave={handleLeave}
        >
          <span className={styles.glare} aria-hidden="true" />
          <button type="button" data-project={project.id} onClick={() => openProject(project.id)}
            aria-label={`View ${project.title}`} aria-haspopup="dialog" style={tint(project)}>
            <Cover project={project} />
            <span className={styles.name}>{project.title}<ArrowUpRight aria-hidden="true" /></span>
          </button>
          <small>{project.role}</small>
          <p className={styles.tagline}>{project.tagline}</p>
          <Stack items={project.stack.slice(0,3)}/>
          <div className={styles.cardLinks}>
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" aria-label={`Live Demo for ${project.title}`}>Live Demo <ArrowUpRight size={14}/></a>}
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`GitHub for ${project.title}`}><FaGithub/> GitHub</a>}
          </div>
        </li>
      ))}
    </ul>
  );
}

interface InspectorProps {
  project: ProjectItem;
  grid: boolean;
  reduced: boolean;
  closing: boolean;
  onExited: () => void;
}

function Inspector({ project, grid, reduced, closing, onExited }: InspectorProps) {
  const companion = PROJECTS.find(item => item.id === project.companion);
  const drawer = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const closeProject = useProjectStageStore((state) => state.closeProject);
  const finish = useProjectStageStore((state) => state.finishTransition);

  useGSAP(() => {
    const panel = drawer.current!;
    closeButton.current?.focus({ preventScroll: true });
    if (reduced) {
      finish();
      return;
    }
    const bottom = panel.offsetTop > 0;
    timeline.current = gsap.timeline({ onComplete: finish, onReverseComplete: onExited })
      .from(panel, {
        xPercent: bottom ? 0 : 100, yPercent: bottom ? 100 : 0,
        opacity: 0, duration: 0.2, ease: "power2.out",
      })
      .from(panel.querySelectorAll("[data-detail]"), {
        y: 6, opacity: 0, duration: 0.14, ease: "power2.out", stagger: 0.02,
      }, 0.06);
    return () => { timeline.current = null; };
  }, { dependencies: [reduced, onExited, finish], revertOnUpdate: true });

  useEffect(() => {
    if (!closing) return;
    if (timeline.current?.progress()) timeline.current.reverse();
    else onExited();
  }, [closing, reduced, onExited]);

  useEffect(() => {
    const panel = drawer.current;
    if (!panel) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeProject();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || !panel.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !panel.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [closeProject]);

  const content = (
    <div className={styles.overlay} data-grid={grid} onPointerDown={(e) => {
      // A touch on the canvas can send a compatibility click to this newly mounted layer.
      if (e.target === e.currentTarget && e.button === 0) closeProject();
    }}>
      <aside ref={drawer} role="dialog" aria-modal="true" aria-labelledby="project-name" className={styles.drawer}
        style={tint(project)} aria-describedby="project-description">
        <div className={styles.drawerHeader}>
          <span className={styles.fileHint} aria-hidden="true">{"// case_study.ts"}</span>
          <button ref={closeButton} type="button" className={styles.circle} onClick={closeProject} aria-label="Close project">
            <X size={18} />
          </button>
        </div>
        <div className={styles.drawerBody}>
          <h2 data-detail id="project-name">{caseTitle(project)}</h2>
          <div data-detail className={styles.drawerStack}><Stack items={project.stack} category={project.category} /></div>
          <p data-detail className={styles.drawerMeta}><strong>{project.role}</strong> · {project.contribution}</p>
          {grid && <Cover project={project} />}
          <p data-detail id="project-description">{project.description}</p>
          {companion && <section className={styles.companion}>
            <h3><a className="underline" href={companion.liveUrl} target="_blank" rel="noreferrer">{companion.title} ↗</a></h3>
            <p>{companion.description}</p>
            <Cover project={companion}/>
          </section>}
        </div>
        <div data-detail className={styles.links}>
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              {companion ? project.title : "Live Demo"} <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
              <FaGithub size={17} aria-hidden="true" /> GitHub
            </a>
          )}
        </div>
      </aside>
    </div>
  );

  if (grid && typeof document !== "undefined") {
    return createPortal(content, document.body);
  }
  return content;
}

export default function ProjectHUD() {
  const { activeFilter, activeIndex, selectedProjectId, setFilter, setActiveIndex, openProject } = useProjectStageStore();
  const projects = useMemo(() => projectsFor(activeFilter), [activeFilter]);
  const active = projects[activeIndex];
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [gridMode, setGridMode] = useState(true);
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState<ProjectItem | null>(null);
  const selection = PROJECTS.find((p) => p.id === selectedProjectId) ?? exiting;
  const grid = gridMode || reduced === true || unavailable || compact;
  const stage = useRef<HTMLElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const galleryArea = useRef<HTMLDivElement>(null);
  const focusArea = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);

  const onUnavailable = useCallback(() => setUnavailable(true), []);
  const onReady = useCallback(() => setReady(true), []);
  const onExited = useCallback(() => {
    setExiting(null);
    useProjectStageStore.getState().finishTransition();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setCompact(height < 300 || (height <= 410 && width < 520));
    });
    observer.observe(stage.current!);
    const frame = requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change", update);
      useProjectStageStore.setState({ selectedProjectId: null, isTransitioning: false });
    };
  }, []);

  useEffect(() => {
    if (selectedProjectId) setExiting(PROJECTS.find((p) => p.id === selectedProjectId) ?? null);
  }, [selectedProjectId]);

  useEffect(() => {
    if (grid) setReady(false);
  }, [grid]);

  const previousSelection = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!selection && previousSelection.current) {
      const item = hud.current?.querySelector<HTMLButtonElement>(`[data-project="${previousSelection.current}"]`);
      (item ?? stage.current)?.focus({ preventScroll: true });
    }
    previousSelection.current = selection?.id;
  }, [selection]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const ide = useIDEStore.getState();
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing ||
          ide.commandPaletteOpen || ide.settingsOpen || ide.mobileAIPanelOpen || ide.mobileSidebarOpen) return;
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable=true]")) return;
      if (selection) {
        if (event.key === "Escape") {
          event.preventDefault();
          useProjectStageStore.getState().closeProject();
        }
        return;
      }
      if (target !== document.body && !stage.current?.contains(target)) return;
      const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      if (step) {
        event.preventDefault();
        const focused = target.closest<HTMLElement>("[data-project]")?.dataset.project;
        const from = grid && focused ? projects.findIndex((project) => project.id === focused) : activeIndex;
        const index = (from + step + projects.length) % projects.length;
        setActiveIndex(index);
        if (grid) hud.current?.querySelector<HTMLElement>(`[data-project="${projects[index].id}"]`)?.focus();
        else stage.current?.focus({ preventScroll: true });
      } else if (event.key === "Enter" && !target.closest("a,button")) {
        event.preventDefault();
        openProject(active.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, activeIndex, grid, openProject, projects, selection, setActiveIndex]);

  useGSAP(() => {
    const state = useProjectStageStore.getState();
    if (!state.isTransitioning || state.selectedProjectId || exiting) return;
    if (reduced) {
      state.finishTransition();
      return;
    }
    const items = hud.current?.querySelectorAll(grid ? "[data-project]" : "[data-filter]");
    gsap.from(items ?? [], {
      y: grid ? 4 : 2, opacity: 0.65, duration: 0.14, stagger: 0.02, ease: "power2.out",
      onComplete: () => {
        if (!useProjectStageStore.getState().selectedProjectId) state.finishTransition();
      },
    });
  }, { dependencies: [activeFilter, grid, reduced], revertOnUpdate: true });

  useGSAP(() => {
    if (!caption.current || reduced) return;
    gsap.from(caption.current.children, {
      opacity: 0.5, y: 4, duration: 0.18, stagger: 0.025, ease: "power2.out",
    });
  }, { dependencies: [active.id, grid, reduced], revertOnUpdate: true });

  return (
    <section className={styles.stage} ref={stage} aria-label="Projects" tabIndex={-1}
      style={tint(active)} data-open={!!selection}>
      <div className={styles.focusArea} ref={focusArea} />
      {!grid && reduced === false && (
        <ProjectsCanvas galleryArea={galleryArea} focusArea={focusArea} onReady={onReady} onUnavailable={onUnavailable} />
      )}
      {!grid && !ready && <div role="status" className={styles.loading}>Loading gallery…</div>}
      <div ref={hud} className={styles.hud} inert={!!selection} data-grid={grid}>
        <header className={styles.top}>
          <div className={styles.headingGroup}>
            <h1>Projects</h1>
            <span className={styles.fileHint} aria-hidden="true">{"// projects.ts"}</span>
          </div>
          <div role="group" aria-label="Filter projects" className={styles.filters}>
            {filters.map((filter) => (
              <button type="button" data-filter key={filter} aria-pressed={filter === activeFilter}
                onClick={() => setFilter(filter)}>{filter} {projectsFor(filter).length}</button>
            ))}
          </div>
          {reduced === false && !unavailable && !compact && (
            <button type="button" className={styles.view} onClick={() => setGridMode(!gridMode)}
              title={grid ? "Show 3D gallery" : "Show project grid"}
              aria-label={grid ? "Show 3D gallery" : "Show project grid"}>
              {grid ? <GalleryHorizontal size={19} /> : <LayoutGrid size={19} />} {grid ? "3D gallery" : "Grid"}
            </button>
          )}
        </header>
        {grid ? <ProjectGrid key={activeFilter} projects={projects} reduced={!!reduced} /> : (
          <>
            <div className={styles.galleryArea} ref={galleryArea} />
            <div className={styles.caption} ref={caption} aria-live="polite" aria-atomic="true">
              <h2>
                <button className={styles.name} data-project={active.id} onClick={() => openProject(active.id)}
                  aria-label={`View ${active.title}`} aria-haspopup="dialog">
                  {active.title}<ArrowUpRight aria-hidden="true" />
                </button>
              </h2>
              <p className={styles.tagline}>{active.tagline}</p>
              <Stack items={active.stack} />
            </div>
            <footer className={styles.bottom}>
              <div className={styles.counter} aria-label={`Project ${activeIndex + 1} of ${projects.length}`}>
                <strong>{ordinal(activeIndex + 1)}</strong> / {ordinal(projects.length)}
                <span className={styles.scale} aria-hidden="true">
                  {projects.map((p, index) => <i key={p.id} data-current={index === activeIndex} />)}
                </span>
              </div>
              <span className={styles.hint}><Mouse size={15} aria-hidden="true" /> Scroll or drag to explore</span>
              <span className={styles.shortHint}>Swipe to explore</span>
              <div className={styles.arrows}>
                <button className={styles.circle} aria-label="Previous project" onClick={() => setActiveIndex(activeIndex - 1)}>
                  <ArrowLeft size={20} />
                </button>
                <button className={styles.circle} aria-label="Next project" onClick={() => setActiveIndex(activeIndex + 1)}>
                  <ArrowRight size={20} />
                </button>
              </div>
            </footer>
          </>
        )}
      </div>
      {selection && (
        <Inspector project={selection} grid={grid} reduced={!!reduced} closing={!selectedProjectId} onExited={onExited} />
      )}
    </section>
  );
}
