"use client";

import dynamic from "next/dynamic";
import styles from "@/src/components/projects/projects.module.css";

function ProjectsSkeleton() {
  return (
    <section className={styles.stage} aria-busy="true" aria-label="Projects">
      <div className={styles.hud} data-grid="true">
        <header className={styles.top}>
          <h1>Projects</h1>
          <div className={styles.filters} aria-hidden="true">
            <span className="skeleton-block h-[34px] w-[96px]" />
            <span className="skeleton-block h-[34px] w-[64px]" />
            <span className="skeleton-block h-[34px] w-[104px]" />
            <span className="skeleton-block h-[34px] w-[92px]" />
          </div>
          <span className="skeleton-block col-start-3 justify-self-end h-[38px] w-[108px]" aria-hidden="true" />
        </header>
        <ul className={styles.grid} aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <li key={index} className="skeleton-card">
              <div className="skeleton-block aspect-[1.6] w-full" />
              <div className="skeleton-block mt-3 h-[22px] w-2/3" />
              <div className="skeleton-block mt-1.5 h-[16px] w-1/2" />
              <div className="skeleton-block mt-2.5 h-[40px] w-full" />
              <div className="mt-3 flex gap-1.5">
                <div className="skeleton-block h-[24px] w-14" />
                <div className="skeleton-block h-[24px] w-16" />
                <div className="skeleton-block h-[24px] w-12" />
              </div>
              <div className="mt-4 flex gap-2">
                <div className="skeleton-block h-[32px] w-24" />
                <div className="skeleton-block h-[32px] w-20" />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const ProjectHUD = dynamic(() => import("@/src/components/projects/ProjectHUD"), {
  loading: () => <ProjectsSkeleton />,
});

export default function ProjectsTab() {
  return <ProjectHUD />;
}
