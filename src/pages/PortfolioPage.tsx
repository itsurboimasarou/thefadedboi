import { useEffect, useState } from "react";
import { portfolio as portfolioConfig } from "@/lib/configs/portfolio.config";
import { useLocalized } from "@/lib/i18n";
import { portfolioPageUi as ui } from "@/lib/ui-strings";
import { useLang } from "@/components/controls/LangSwitch";
import AchievementGrid from "@/components/content/AchievementGrid";
import Box from "@/components/layout/Box";
import AppWindow from "@/components/layout/AppWindow";
import type { GalleryImage, Project } from "@/lib/types";
import { loadPortfolioData, peekPortfolioData } from "@/src/routes";

export default function PortfolioPage({
  achievements: initialAchievements,
  projects: initialProjects,
}: {
  achievements?: GalleryImage[];
  projects?: Project[];
}) {
  const [data, setData] = useState(() => {
    const cached = peekPortfolioData();
    return {
      achievements: initialAchievements ?? cached?.achievements ?? [],
      projects: initialProjects ?? cached?.projects ?? [],
    };
  });

  useEffect(() => {
    if (initialAchievements !== undefined && initialProjects !== undefined) return;
    let live = true;
    void loadPortfolioData().then((next) => {
      if (!live) return;
      setData({
        achievements: initialAchievements ?? next.achievements,
        projects: initialProjects ?? next.projects,
      });
    });
    return () => {
      live = false;
    };
  }, [initialAchievements, initialProjects]);

  const { achievements, projects } = data;
  const portfolio = useLocalized(portfolioConfig);
  const t = useLocalized(ui);
  const lang = useLang();
  return (
    <AppWindow app="/portfolio" heading={t.heading}>
      <Box icon="trophy" title={t.achievements}>
        {achievements.length > 0 ? (
          <AchievementGrid images={achievements} title={t.achievements} />
        ) : (
          <p className="album-empty">{t.photosToBeAdded}</p>
        )}
      </Box>

      <Box variant="section" icon="briefcase" title={t.projects}>
        {projects.length > 0 ? (
          <div className="grid grid--2">
            {projects.map((p) => {
              const linked = p.visibility !== "private" && !!p.href;

              const body = (
                <>
                  <h3 style={{ color: "var(--ink)", marginBottom: 8 }}>{p.title}</h3>
                  <p style={{ marginBottom: 14 }}>{p.description[lang]}</p>
                  <div>
                    <span className={`vis-tag vis-tag--${p.visibility}`}>{p.visibility}</span>
                    {p.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
                  </div>
                </>
              );

              return linked ? (
                <a
                  key={p.title}
                  href={p.href}
                  className="glass glass--hover project-card"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "block" }}
                >
                  {body}
                </a>
              ) : (
                <div
                  key={p.title}
                  className={`glass project-card${p.visibility === "private" ? " project-card--private" : ""}`}
                >
                  {body}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="album-empty">{t.projectsToBeAdded}</p>
        )}
      </Box>

      <Box variant="section" icon="notebook" title={t.workJourney}>
        <ol className="timeline">
          {portfolio.journey.map((j) => (
            <li key={j.period}>
              <span className="tl-period">{j.period}</span>
              <h3>{j.role}</h3>
              <span className="tl-org">{j.org}</span>
              <p>{j.note}</p>
            </li>
          ))}
        </ol>
      </Box>
    </AppWindow>
  );
}
