import { Suspense, lazy, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { GitHubCalendar } from "react-github-calendar";
import { BackgroundProvider, useBackground } from "@/lib/backgrounds";
import { BgSwitcher } from "@/components/ui/bg-switcher";
import { AuroraText } from "@/components/ui/aurora-text";
import { Meteors } from "@/components/ui/meteors";
import { NumberTicker } from "@/components/ui/number-ticker";
import { TextReveal } from "@/components/ui/text-reveal";
import { Magnetic, ShimmerButton, SpotlightCard } from "@/components/ui/spotlight-card";
import { ScrollProgress } from "@/components/ui/scroll-progress";
const NeuralBackground = lazy(() => import("@/components/ui/neural-background").then(m => ({ default: m.NeuralBackground })));
const AuroraBg = lazy(() => import("@/components/ui/aurora-bg").then(m => ({ default: m.AuroraBg })));
const ParticleSwarm = lazy(() => import("@/components/ui/particle-swarm").then(m => ({ default: m.ParticleSwarm })));
const WaveGrid = lazy(() => import("@/components/ui/wave-grid").then(m => ({ default: m.WaveGrid })));
const GradientFlow = lazy(() => import("@/components/ui/gradient-flow").then(m => ({ default: m.GradientFlow })));
const Lattice = lazy(() => import("@/components/ui/lattice").then(m => ({ default: m.Lattice })));
const EmberField = lazy(() => import("@/components/ui/ember-field").then(m => ({ default: m.EmberField })));
const DepthFallback = lazy(() => import("@/components/ui/depth-fallback").then(m => ({ default: m.DepthFallback })));
const PersistentPageLayer = lazy(() => import("@/components/core/PersistentPageLayer"));
import SimpleMarquee from "@/components/ui/simple-marquee";
import CenterUnderline from "@/components/ui/underline-center";
import ComesInGoesOutUnderline from "@/components/ui/underline-comes-in-goes-out";
import GoesOutComesInUnderline from "@/components/ui/underline-goes-out-comes-in";
import { featuredProjects, type Project } from "@/data/projects";
import { coreLayers } from "@/lib/core-progress";
import { descentForLayer } from "@/lib/deep-link";
import { blogHref } from "@/data/blog";
import { subscribeQualityTier } from "@/lib/identity";
import CoreStage, { type CoreStageHandle } from "@/components/core/CoreStage";

gsap.registerPlugin(ScrollTrigger);

const resumePdf = import.meta.env.VITE_RESUME_URL?.trim() || new URL("../SRE-Sarfaraz.pdf", import.meta.url).href;
const resumeFileName = "Md-Sarfaraz-Alam-Resume.pdf";
const githubUsername = "mdsarfarazalam840";
const spotifyProfileUrl = "https://open.spotify.com/user/oj1xerhb9fby7dckdhp0yw3no";

const heroLines = [
  "Cloud reliability",
  "with real operations depth",
  "and platform calm under pressure.",
];

const signalPoints = [
  {
    value: "40%",
    label: "MTTR reduction",
    detail: "P1 and P2 recovery improved through RCA, alert tuning, and platform fixes.",
  },
  {
    value: "20%",
    label: "Cloud cost down",
    detail: "Rightsizing, autoscaling, and environment-aware database scaling in Azure.",
  },
  {
    value: "10+",
    label: "Apps supported",
    detail: "Enterprise production services across AKS, App Services, CI/CD, and observability layers.",
  },
];

interface Experience {
  period: string;
  title: string;
  subtitle: string;
  bullets: string[];
  stack: string;
}

const experienceStories: Experience[] = [
  {
    period: "June 2026 – Present",
    title: "Senior Software Engineer",
    subtitle: "Accenture · Client: Shell",
    bullets: [
      "Reduced P1/P2 MTTR by 40% through deep RCA, reliability engineering, and permanent corrective actions.",
      "Architected CI/CD pipelines with GitHub Actions and Azure DevOps, enabling secure, zero-touch deployments.",
      "Implemented enterprise Dynatrace observability with OneAgent and custom dashboards for proactive anomaly detection.",
      "Led a 5-member engineering team, improving incident response, production stability, and operational practices.",
      "Improved production reliability through automation, monitoring, and infrastructure optimization.",
    ],
    stack: "Azure · AKS · Kubernetes · Docker · GitHub Actions · Azure DevOps · Dynatrace · Terraform · PowerShell · Bash · Git",
  },
  {
    period: "March 2023 – May 2026",
    title: "Software Engineer",
    subtitle: "Accenture",
    bullets: [
      "Delivered L2/L3 support for 10+ enterprise cloud apps, ensuring high availability and rapid incident recovery.",
      "Reduced Azure cloud costs by 20% through resource optimization, autoscaling, and intelligent database scaling.",
      "Improved AKS workload stability with readiness/liveness probes, resource tuning, and Horizontal Pod Autoscaling.",
      "Built an internal React monitoring dashboard for real-time trade flow and batch execution visibility.",
      "Automated archival workflows using Azure Data Factory, reducing data processing time by 35%.",
      "Enhanced deployment velocity by introducing automation and DevOps best practices.",
    ],
    stack: "Azure · AKS · Kubernetes · React · Azure Data Factory · SQL Server · Git · Azure DevOps · Docker",
  },
  {
    period: "October 2021 – February 2023",
    title: "Associate Software Engineer",
    subtitle: "Accenture",
    bullets: [
      "Built proactive monitoring using Azure Monitor, Log Analytics, and KQL for faster issue detection.",
      "Supported Incident, Problem, and Change Management within ITIL-based production environments.",
      "Accelerated release cycles by integrating Azure DevOps and GitHub-based CI/CD pipelines.",
      "Collaborated cross-functionally to troubleshoot production issues and improve platform stability.",
    ],
    stack: "Azure Monitor · Log Analytics · KQL · Azure DevOps · GitHub Actions · SQL · ITIL",
  },
];

const capabilityGroups = [
  "Azure",
  "AKS",
  "Kubernetes",
  "Dynatrace",
  "CI/CD",
  "GitHub Actions",
  "Azure DevOps",
  "Terraform",
  "Incident Response",
  "Observability",
  "Platform Reliability",
  "React",
  "Python",
  "Docker",
  "KQL",
  "Azure Data Factory",
  "PowerShell",
  "Bash",
  "ITIL",
  "SQL",
];

const contactLinks = [
  { label: "GitHub", value: "github.com/mdsarfarazalam840", href: "https://github.com/mdsarfarazalam840" },
  { label: "Email", value: "md.sarfarazalam840@gmail.com", href: "mailto:md.sarfarazalam840@gmail.com" },
  { label: "Phone", value: "+91 7717795540", href: "tel:+917717795540" },
  { label: "Resume", value: "Download PDF", href: resumePdf },
];

type GithubActivity = {
  repo: string;
  message: string;
  pushedAt: string;
  commitUrl: string;
  repoUrl: string;
};

type GeneratedLiveData = {
  generatedAt: string;
  github: {
    latestPush: GithubActivity | null;
    latestCommit: GithubActivity | null;
    profileUrl: string;
  };
  projects?: Project[];
  spotify: {
    widgetUrl: string;
    profileUrl: string;
  };
};

type SpotifyTrack = {
  title: string;
  artist: string;
  albumArt: string;
  playedAt: string;
  url: string;
  /** Player the listen came from, e.g. "Spotify" or "Nuclear". */
  source?: string;
};

type PaletteItem = {
  id: string;
  group: "Pages" | "Projects" | "Actions" | "Links";
  title: string;
  description: string;
  keywords: string[];
  action: () => void;
};

function formatRelativeTime(value: string) {
  const time = new Date(value).getTime();
  const diffMs = Date.now() - time;

  if (!Number.isFinite(time) || diffMs < 0) {
    return "just now";
  }

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function repoSlug(href: string) {
  return href.split("/").filter(Boolean).pop()?.toLowerCase() ?? href.toLowerCase();
}

function mergeProjects(curated: Project[], generated?: Project[]): Project[] {
  if (!generated || generated.length === 0) {
    return curated;
  }

  const curatedSlugs = new Set(curated.map((project) => repoSlug(project.href)));
  const additions = generated.filter((project) => !curatedSlugs.has(repoSlug(project.href)));

  return [...curated, ...additions];
}

function AppBackground() {
  const { currentBg, depthUnavailable, reportUnavailable } = useBackground();
  const [backgroundTier, setBackgroundTier] = useState<0 | 1 | 2>(0);
  useEffect(() => subscribeQualityTier(setBackgroundTier), []);
  switch (currentBg) {
    case "depth-field":
      if (depthUnavailable || backgroundTier === 0) {
        // Render the CSS starfield full-time: either the 3D layer already
        // failed this session, or there's no compositor on this device.
        return <DepthFallback className="depth-fallback--fixed" />;
      }
      return (
        <PersistentPageLayer
          tier={backgroundTier}
          onUnavailable={reportUnavailable}
        />
      );
    case "neural":
      return <NeuralBackground className="neural-bg" />;
    case "aurora":
      return <AuroraBg className="neural-bg" />;
    case "lattice":
      return <Lattice className="neural-bg" />;
    case "wave-grid":
      return <WaveGrid className="neural-bg" />;
    case "particle-swarm":
      return <ParticleSwarm className="neural-bg" />;
    case "gradient-flow":
      return <GradientFlow className="neural-bg" />;
    case "ember-field":
      return <EmberField className="neural-bg" />;
  }
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return isMobile;
}

function App() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const coreShellRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const cursorCoreRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const commandInputRef = useRef<HTMLInputElement | null>(null);
  const commandResultsRef = useRef<HTMLDivElement | null>(null);
  const [latestPush, setLatestPush] = useState<GithubActivity | null>(null);
  const [latestCommit, setLatestCommit] = useState<GithubActivity | null>(null);
  const [githubError, setGithubError] = useState(false);
  const [projects, setProjects] = useState<Project[]>(featuredProjects);
  const [spotifyTracks, setSpotifyTracks] = useState<SpotifyTrack[]>([]);
  const [spotifyNowPlaying, setSpotifyNowPlaying] = useState<SpotifyTrack | null>(null);
  const [spotifyError, setSpotifyError] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);
  const [commandQuery, setCommandQuery] = useState("");
  const [activeCommandIndex, setActiveCommandIndex] = useState(0);
  const deferredCommandQuery = useDeferredValue(commandQuery);
  const isMobile = useIsMobile();
  const [isLoading, setIsLoading] = useState(true);
  const coreStageRef = useRef<CoreStageHandle | null>(null);

  useEffect(() => {
    // Loader is a curtain, not a gate: lift it once the document is ready so
    // the Core lands in the first seconds, with a hard cap for safety.
    let timer = window.setTimeout(() => setIsLoading(false), 2600);
    const onReady = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIsLoading(false), 400);
    };
    if (document.readyState === "complete") onReady();
    else window.addEventListener("load", onReady, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", onReady);
    };
  }, []);

  const calendarTheme = useMemo(
    () => ({
      dark: ["#111318", "#11252f", "#124251", "#166981", "#6ae7ff"],
    }),
    [],
  );

  const openHref = (href: string) => {
    window.open(href, "_self", "noopener,noreferrer");
  };

  const downloadResume = () => {
    const link = document.createElement("a");
    link.href = resumePdf;
    link.download = resumeFileName;
    link.click();
  };

  const scrollToSelector = (selector: string) => {
    const target = document.querySelector<HTMLElement>(selector);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: 1.4,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        offset: -80,
      });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const paletteItems = useMemo<PaletteItem[]>(
    () => [
      {
        id: "page-story",
        group: "Pages",
        title: "Story",
        description: "Jump to hero and operating summary.",
        keywords: ["story", "hero", "intro", "about"],
        action: () => scrollToSelector("#story"),
      },
      {
        id: "page-live",
        group: "Pages",
        title: "Live signal",
        description: "Jump to live GitHub, contact, and Spotify feed.",
        keywords: ["live", "signal", "github", "spotify"],
        action: () => scrollToSelector(".live-scene"),
      },
      {
        id: "page-work",
        group: "Pages",
        title: "Work",
        description: "Jump to experience and selected projects.",
        keywords: ["work", "experience", "projects"],
        action: () => scrollToSelector("#work"),
      },
      {
        id: "page-capabilities",
        group: "Pages",
        title: "Capabilities",
        description: "Jump to stack cloud and platform strengths.",
        keywords: ["skills", "capabilities", "stack", "azure", "aks"],
        action: () => scrollToSelector("#capabilities"),
      },
      {
        id: "page-contact",
        group: "Pages",
        title: "Contact",
        description: "Jump to direct contact links and resume access.",
        keywords: ["contact", "email", "phone", "resume"],
        action: () => scrollToSelector("#contact"),
      },
      {
        id: "page-blog",
        group: "Pages",
        title: "Field notes",
        description: "Read the blog: WebGPU rendering, incident response, platform notes.",
        keywords: ["blog", "writing", "posts", "notes", "rss"],
        action: () => openHref(blogHref()),
      },
      ...coreLayers.map<PaletteItem>((layer, index) => ({
        id: `depth-${layer.id}`,
        group: "Pages",
        title: `Depth 0${index + 1} · ${layer.label}`,
        description: `Jump to the ${layer.label} layer of the Core (${layer.detail}).`,
        keywords: ["depth", "layer", "core", layer.id, layer.label.toLowerCase()],
        action: () => coreStageRef.current?.jumpToDescent(descentForLayer(layer.id)),
      })),
      ...featuredProjects.map<PaletteItem>((project) => ({
        id: `project-${project.title}`,
        group: "Projects",
        title: project.title,
        description: project.impact,
        keywords: [project.title, project.stack, project.impact],
        action: () => openHref(project.href),
      })),
      {
        id: "action-resume",
        group: "Actions",
        title: "Download resume",
        description: "Open PDF resume download instantly.",
        keywords: ["resume", "cv", "download", "pdf"],
        action: downloadResume,
      },
      {
        id: "action-email",
        group: "Actions",
        title: "Send email",
        description: "Start direct conversation for SRE and platform work.",
        keywords: ["email", "mail", "contact", "hire"],
        action: () => openHref("mailto:md.sarfarazalam840@gmail.com"),
      },
      {
        id: "action-phone",
        group: "Actions",
        title: "Call now",
        description: "Open direct phone link.",
        keywords: ["phone", "call", "mobile"],
        action: () => openHref("tel:+917717795540"),
      },
      {
        id: "link-github",
        group: "Links",
        title: "GitHub profile",
        description: "Open full GitHub profile.",
        keywords: ["github", "profile", "repos"],
        action: () => openHref(`https://github.com/${githubUsername}`),
      },
      {
        id: "link-spotify",
        group: "Links",
        title: "Spotify profile",
        description: "Open live listening profile.",
        keywords: ["spotify", "music", "audio"],
        action: () => openHref(spotifyProfileUrl),
      },
    ],
    [],
  );

  const commandGroups = useMemo(() => {
    const normalizedQuery = deferredCommandQuery.trim().toLowerCase();
    const matchingItems = !normalizedQuery
      ? paletteItems
      : paletteItems.filter((item) => {
          const haystack = `${item.title} ${item.description} ${item.keywords.join(" ")}`.toLowerCase();
          return haystack.includes(normalizedQuery);
        });

    return ["Pages", "Projects", "Actions", "Links"]
      .map((group) => ({
        group: group as PaletteItem["group"],
        items: matchingItems.filter((item) => item.group === group),
      }))
      .filter((group) => group.items.length > 0);
  }, [deferredCommandQuery, paletteItems]);

  const flatCommandItems = useMemo(() => commandGroups.flatMap((group) => group.items), [commandGroups]);

  useEffect(() => {
    let cancelled = false;

    const loadGeneratedSnapshot = async () => {
      const response = await fetch("/generated/live-data.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Failed to load generated live data");
      }

      return (await response.json()) as GeneratedLiveData;
    };

    const loadProjects = async () => {
      try {
        const snapshot = await loadGeneratedSnapshot();
        if (!cancelled) {
          setProjects(mergeProjects(featuredProjects, snapshot.projects));
        }
      } catch (err) {
        console.warn("Projects snapshot load failed, using curated list:", err);
      }
    };

    const loadGithub = async () => {
      try {
        const token = import.meta.env.VITE_GITHUB_TOKEN;
        const headers: Record<string, string> = {};
        if (token) {
          headers.Authorization = `Bearer ${token}`;
        }

        const repoResponse = await fetch(
          `https://api.github.com/users/${githubUsername}/repos?sort=pushed&per_page=6&type=owner`,
          { headers },
        );
        if (!repoResponse.ok) {
          throw new Error("Failed to load GitHub repos");
        }

        const repos = (await repoResponse.json()) as Array<{
          full_name: string;
          html_url: string;
          pushed_at: string;
          fork?: boolean;
        }>;

        const targetRepo = repos.find((repo) => !repo.fork) ?? repos[0];
        if (!targetRepo) {
          throw new Error("No repos found");
        }

        const commitsResponse = await fetch(`https://api.github.com/repos/${targetRepo.full_name}/commits?per_page=2`, { headers });
        if (!commitsResponse.ok) {
          throw new Error("Failed to load latest commit");
        }

        const commits = (await commitsResponse.json()) as Array<{
          sha: string;
          html_url: string;
          commit: { message: string; committer?: { date?: string } };
        }>;

        const pushCommit = commits[0];
        const historyCommit = commits[1] ?? commits[0];

        const pushData = {
          repo: targetRepo.full_name,
          message: pushCommit?.commit.message.split("\n")[0] ?? "Recent push",
          pushedAt: targetRepo.pushed_at,
          commitUrl: pushCommit?.html_url ?? targetRepo.html_url,
          repoUrl: targetRepo.html_url,
        };

        const commitData = {
          repo: targetRepo.full_name,
          message: historyCommit?.commit.message.split("\n")[0] ?? "Latest commit",
          pushedAt: historyCommit?.commit.committer?.date ?? targetRepo.pushed_at,
          commitUrl: historyCommit?.html_url ?? targetRepo.html_url,
          repoUrl: targetRepo.html_url,
        };

        if (!cancelled) {
          setLatestPush(pushData);
          setLatestCommit(commitData);
          setGithubError(false);
        }
      } catch (err) {
        console.warn("GitHub API fetch failed, falling back to snapshot:", err);

        try {
          const snapshot = await loadGeneratedSnapshot();
          const hasValidData = snapshot.github.latestPush || snapshot.github.latestCommit;

          if (!cancelled) {
            setLatestPush(snapshot.github.latestPush);
            setLatestCommit(snapshot.github.latestCommit);
            setGithubError(!hasValidData);
          }
        } catch (snapErr) {
          console.error("Snapshot fallback also failed:", snapErr);

          if (!cancelled) {
            setLatestPush(null);
            setLatestCommit(null);
            setGithubError(true);
          }
        }
      }
    };

    const loadSpotify = async () => {
      // Try the live proxy first (ListenBrainz worker with KV history).
      const endpoint = import.meta.env.VITE_SPOTIFY_NOW_PLAYING_URL?.trim();
      let fromProxy = false;

      if (endpoint) {
        try {
          const res = await fetch(endpoint, { cache: "no-store" });
          if (res.ok) {
            const data = (await res.json()) as { tracks: SpotifyTrack[]; nowPlaying: SpotifyTrack | null };
            // Guard against malformed payloads.
            if (Array.isArray(data.tracks)) {
              if (!cancelled) {
                setSpotifyTracks(data.tracks);
                setSpotifyNowPlaying(data.nowPlaying);
                setSpotifyError(false);
              }
              fromProxy = true;
            }
          }
        } catch (err) {
          console.warn("Spotify proxy fetch failed:", err);
        }
      }

      // If proxy failed or wasn't configured, fall back to the generated snapshot
      // which carries a widget image URL and profile link.
      if (!fromProxy && !cancelled) {
        try {
          const snapshot = await loadGeneratedSnapshot();
          const widgetUrl = snapshot?.spotify?.widgetUrl;
          const profileUrl = snapshot?.spotify?.profileUrl ?? spotifyProfileUrl;

          // Build a minimal track list from the widget URL (embed as pseudo-track)
          // so the widget still renders something useful.
          if (widgetUrl) {
            const fallbackTrack: SpotifyTrack = {
              title: "Open Spotify",
              artist: "Recently played snapshot",
              albumArt: widgetUrl,
              playedAt: snapshot.generatedAt ?? new Date().toISOString(),
              url: profileUrl,
            };
            if (!cancelled) {
              setSpotifyTracks([fallbackTrack]);
              setSpotifyNowPlaying(null);
              setSpotifyError(false); // not an error; graceful fallback
            }
          } else {
            if (!cancelled) setSpotifyError(true);
          }
        } catch (err) {
          console.warn("Spotify snapshot fallback failed:", err);
          // Keep whatever is already on screen; only flip the error flag.
          if (!cancelled) setSpotifyError(true);
        }
      }
    };

    void loadGithub();
    void loadSpotify();
    void loadProjects();

    const pollInterval = isMobile ? 300000 : 60000;

    const intervalId = window.setInterval(() => {
      void loadGithub();
    }, pollInterval);

    const spotifyInterval = window.setInterval(() => {
      void loadSpotify();
    }, pollInterval);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      window.clearInterval(spotifyInterval);
    };
  }, []);

  useEffect(() => {
    if (!commandOpen) {
      return;
    }

    commandInputRef.current?.focus();
  }, [commandOpen]);

  useEffect(() => {
    const results = commandResultsRef.current;

    if (!results || !commandOpen) {
      return;
    }

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      results.scrollTop += event.deltaY;
    };

    results.addEventListener("wheel", onWheel, { passive: false });
    return () => results.removeEventListener("wheel", onWheel);
  }, [commandOpen]);

  useEffect(() => {
    const { body } = document;

    if (commandOpen) {
      lenisRef.current?.stop();
      body.style.overflow = "hidden";
      return () => {
        body.style.overflow = "";
        lenisRef.current?.start();
      };
    }

    body.style.overflow = "";
    lenisRef.current?.start();

    return () => {
      body.style.overflow = "";
    };
  }, [commandOpen]);

  useEffect(() => {
    if (flatCommandItems.length === 0) {
      setActiveCommandIndex(0);
      return;
    }

    setActiveCommandIndex((current) => Math.min(current, flatCommandItems.length - 1));
  }, [flatCommandItems]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const commandShortcut = (event.ctrlKey || event.metaKey || event.shiftKey) && event.key.toLowerCase() === "k";

      if (commandShortcut) {
        event.preventDefault();
        setCommandOpen(true);
        return;
      }

      if (!commandOpen) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        setCommandOpen(false);
        setCommandQuery("");
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveCommandIndex((current) => {
          if (flatCommandItems.length === 0) {
            return 0;
          }

          return (current + 1) % flatCommandItems.length;
        });
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveCommandIndex((current) => {
          if (flatCommandItems.length === 0) {
            return 0;
          }

          return (current - 1 + flatCommandItems.length) % flatCommandItems.length;
        });
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        const action = flatCommandItems[activeCommandIndex]?.action;
        setCommandOpen(false);
        setCommandQuery("");
        requestAnimationFrame(() => {
          action?.();
        });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCommandIndex, commandOpen, flatCommandItems]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 80);
      if (currentY > 80) {
        setNavHidden(currentY > lastScrollY.current);
      } else {
        setNavHidden(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (isMobile) return;
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    // Keep GSAP ScrollTrigger in step with Lenis so the 3D choreography and
    // the DOM animations read the same scroll position.
    lenis.on("scroll", ScrollTrigger.update);
    ScrollTrigger.refresh();

    let frameId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frameId = window.requestAnimationFrame(raf);
    };
    frameId = window.requestAnimationFrame(raf);

    return () => {
      lenisRef.current = null;
      window.cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, [isMobile]);

  // Choreographed hero exit: the Core drifts slower than the page as you
  // scroll past it (parallax depth), then hands off to the next scene. Starts
  // only once the sticky stage releases at the end of the descent runway.
  useEffect(() => {
    if (isLoading) return;
    const stage = document.querySelector<HTMLElement>(".core-stage");
    if (!stage) return;
    const tween = gsap.to(stage, {
      yPercent: 14,
      scale: 0.9,
      opacity: 0.25,
      ease: "none",
      scrollTrigger: {
        trigger: ".core-scene-shell",
        start: "bottom 95%",
        end: "bottom top",
        scrub: 0.5,
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [isLoading]);

  useEffect(() => {
    const root = document.documentElement;
    let lastX = window.innerWidth / 2;
    let lastY = window.innerHeight / 2;
    let lastTime = performance.now();

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0]?.clientX ?? lastX : e.clientX;
      const clientY = "touches" in e ? e.touches[0]?.clientY ?? lastY : e.clientY;
      const now = performance.now();
      const dt = Math.max(now - lastTime, 16);
      const speed = Math.min(Math.hypot(clientX - lastX, clientY - lastY) / dt, 1.5);
      lastX = clientX;
      lastY = clientY;
      lastTime = now;
      root.style.setProperty("--pointer-x", `${clientX}px`);
      root.style.setProperty("--pointer-y", `${clientY}px`);
      root.style.setProperty("--pointer-speed", `${speed.toFixed(3)}`);
    };

    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("touchmove", onPointerMove);
    };
  }, []);

  useEffect(() => {
    if (isLoading || isMobile) return;
    const body = document.body;
    const root = document.documentElement;
    const cursor = cursorRef.current;
    const cursorCore = cursorCoreRef.current;
    const dot = cursorDotRef.current;
    const canvas = particleCanvasRef.current;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    if (!cursor || !cursorCore || !dot || !canvas || !finePointer) {
      return;
    }

    body.classList.add("custom-cursor-enabled");

    const context = canvas.getContext("2d");
    if (!context) {
      return () => {
        body.classList.remove("custom-cursor-enabled");
      };
    }

    const ringSize = 44;
    const dotSize = 10;

    gsap.set([cursor, dot], { autoAlpha: 0, x: -999, y: -999 });

    let cursorX = -999;
    let cursorY = -999;
    let dotX = -999;
    let dotY = -999;
    const motion = { vx: 0, vy: 0, speed: 0 };
    const ambientParticles = Array.from({ length: 48 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.2 + 0.08,
    }));
    const trailParticles: Array<{ x: number; y: number; vx: number; vy: number; life: number; size: number }> = [];

    const trailPoints = Array.from({ length: 18 }, () => ({ x: 0, y: 0 }));

    let lastMoveX = 0;
    let lastMoveY = 0;
    let lastMoveTime = performance.now();
    let hoverActive = false;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const onMove = (event: MouseEvent) => {
      const now = performance.now();
      const deltaTime = Math.max(now - lastMoveTime, 16);
      motion.vx = event.clientX - lastMoveX;
      motion.vy = event.clientY - lastMoveY;
      motion.speed = Math.min(Math.hypot(motion.vx, motion.vy) / deltaTime, 1.5);
      lastMoveX = event.clientX;
      lastMoveY = event.clientY;
      lastMoveTime = now;

      cursorX = event.clientX - ringSize / 2;
      cursorY = event.clientY - ringSize / 2;
      dotX = event.clientX - dotSize / 2;
      dotY = event.clientY - dotSize / 2;

      root.style.setProperty("--pointer-x", `${event.clientX}px`);
      root.style.setProperty("--pointer-y", `${event.clientY}px`);
      root.style.setProperty("--pointer-speed", `${motion.speed.toFixed(3)}`);

      gsap.set([cursor, dot], { autoAlpha: 1 });

      for (let i = trailPoints.length - 1; i > 0; i--) {
        trailPoints[i].x = trailPoints[i - 1].x;
        trailPoints[i].y = trailPoints[i - 1].y;
      }
      trailPoints[0].x = event.clientX;
      trailPoints[0].y = event.clientY;

      if (motion.speed > 0.3) {
        trailParticles.push({
          x: event.clientX,
          y: event.clientY,
          vx: motion.vx * 0.05 + (Math.random() - 0.5) * 0.8,
          vy: motion.vy * 0.05 + (Math.random() - 0.5) * 0.8,
          life: 1,
          size: Math.random() * 2.5 + 0.8 + motion.speed * 1.5,
        });

        if (trailParticles.length > 32) {
          trailParticles.shift();
        }
      }
    };

    const interactiveSelector = "a, button, input, .project-marquee-card, .live-card, .command-item";
    const onEnter = () => {
      hoverActive = true;
      gsap.to(cursorCore, { scale: 1.2, duration: 0.18, overwrite: true });
      gsap.to(dot, { scale: 1.15, duration: 0.18, overwrite: true });
    };
    const onLeave = () => {
      hoverActive = false;
      gsap.to(cursorCore, { scale: 1, duration: 0.18, overwrite: true });
      gsap.to(dot, { scale: 1, duration: 0.18, overwrite: true });
    };
    const hideCursor = () => gsap.to([cursor, dot], { autoAlpha: 0, duration: 0.16, overwrite: true });
    const onDown = () => {
      gsap.to(cursorCore, { scale: hoverActive ? 1.3 : 1.1, duration: 0.22, ease: "power3.out", overwrite: true });
      gsap.to(dot, { scale: 1.6, duration: 0.18, overwrite: true });
    };
    const onUp = () => {
      gsap.to(cursorCore, { scale: hoverActive ? 1.2 : 1, duration: 0.18, ease: "power3.out", overwrite: true });
      gsap.to(dot, { scale: hoverActive ? 1.15 : 1, duration: 0.18, overwrite: true });
    };
    const onPointerOver = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(interactiveSelector)) {
        onEnter();
      }
    };
    const onPointerOut = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const relatedTarget = event.relatedTarget as HTMLElement | null;
      const leftInteractive = target?.closest(interactiveSelector);
      const nextInteractive = relatedTarget?.closest(interactiveSelector);

      if (leftInteractive && !nextInteractive) {
        onLeave();
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseover", onPointerOver);
    document.addEventListener("mouseout", onPointerOut);
    document.addEventListener("mouseleave", hideCursor);

    let frameId = 0;
    const render = () => {
      gsap.set(cursor, { x: cursorX, y: cursorY });
      gsap.set(dot, { x: dotX, y: dotY });

      context.clearRect(0, 0, canvas.width, canvas.height);

      ambientParticles.forEach((particle) => {
        const dx = (cursorX + ringSize / 2) - particle.x;
        const dy = (cursorY + ringSize / 2) - particle.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 180) {
          const force = ((180 - distance) / 180) * (0.4 + motion.speed * 0.8);
          particle.x -= (dx / distance) * force * 1.5 || 0;
          particle.y -= (dy / distance) * force * 1.5 || 0;
        }

        particle.vx *= 0.992;
        particle.vy *= 0.992;
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

        context.beginPath();
        context.fillStyle = `rgba(255, 255, 255, ${particle.alpha + motion.speed * 0.03})`;
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      });

      for (let index = trailParticles.length - 1; index >= 0; index -= 1) {
        const particle = trailParticles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.97;
        particle.vy *= 0.97;
        particle.life -= 0.028;

        if (particle.life <= 0) {
          trailParticles.splice(index, 1);
          continue;
        }

        context.beginPath();
        context.fillStyle = `rgba(255, 255, 255, ${particle.life * 0.15})`;
        context.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        context.fill();
      }

      if (trailPoints.length > 2 && motion.speed > 0.05) {
        context.beginPath();
        context.moveTo(trailPoints[0].x, trailPoints[0].y);

        for (let i = 1; i < trailPoints.length - 1; i++) {
          const p0 = trailPoints[i - 1];
          const p1 = trailPoints[i];
          const p2 = trailPoints[i + 1];

          const midX0 = (p0.x + p1.x) / 2;
          const midY0 = (p0.y + p1.y) / 2;
          const midX1 = (p1.x + p2.x) / 2;
          const midY1 = (p1.y + p2.y) / 2;

          context.quadraticCurveTo(midX0, midY0, midX1, midY1);
        }

        const lastPoint = trailPoints[trailPoints.length - 1];
        context.lineTo(lastPoint.x, lastPoint.y);

        const speedAlpha = Math.min(motion.speed * 0.6, 0.35);
        context.strokeStyle = `rgba(0, 212, 255, ${speedAlpha})`;
        context.lineWidth = 2.5;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.stroke();

        context.lineWidth = 1.2;
        context.strokeStyle = `rgba(160, 240, 255, ${speedAlpha * 0.6})`;
        context.stroke();
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      body.classList.remove("custom-cursor-enabled");
      root.style.removeProperty("--pointer-x");
      root.style.removeProperty("--pointer-y");
      root.style.removeProperty("--pointer-speed");
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseover", onPointerOver);
      document.removeEventListener("mouseout", onPointerOut);
      document.removeEventListener("mouseleave", hideCursor);
      window.cancelAnimationFrame(frameId);
    };
  }, [isLoading]);

  return (
    <BackgroundProvider>
    <AnimatePresence>
      {isLoading ? (
        <motion.div
          key="loader"
          className="boot-screen"
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="boot-mark">
            <span className="boot-mark__ring" aria-hidden="true" />
            <span className="boot-mark__monogram">MS</span>
          </div>
          <div className="boot-line" aria-hidden="true">
            <span />
          </div>
          <p className="boot-caption">Initializing core · Azure reliability stack</p>
        </motion.div>
      ) : (
        <motion.div
          key="portfolio"
          className="portfolio-shell"
          ref={rootRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
        >
      <Suspense fallback={null}><AppBackground /></Suspense>
      <ScrollProgress />
      {isMobile && <div className="liquid-field" aria-hidden="true" />}
      {!isMobile && <canvas className="particle-canvas" ref={particleCanvasRef} />}
      {!isMobile && <div className="cursor-ring" ref={cursorRef}>
        <div className="cursor-ring__core" ref={cursorCoreRef} />
      </div>}
      {!isMobile && <div className="cursor-dot" ref={cursorDotRef} />}
      <div className="noise-layer" aria-hidden="true" />
      <div className="ambient-blob ambient-blob--one" aria-hidden="true" />
      <div className="ambient-blob ambient-blob--two" aria-hidden="true" />

      <motion.header
        className={`site-header${scrolled ? " site-header--scrolled" : ""}`}
        animate={{ y: navHidden ? "-100%" : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <a className="site-mark" href="#top">
          <span>MS</span>
          <div>
            <strong>Md Sarfaraz Alam</strong>
            <small>Site Reliability Engineer</small>
          </div>
        </a>

        <nav className="site-nav" aria-label="Primary">
          <button onClick={() => scrollToSelector("#story")}>Story</button>
          <button onClick={() => scrollToSelector("#work")}>Work</button>
          <button onClick={() => scrollToSelector("#capabilities")}>Capabilities</button>
          <button onClick={() => scrollToSelector("#contact")}>Contact</button>
          <a href={blogHref()}>Blog</a>
        </nav>

        <div className="header-actions">
          <BgSwitcher />
          <motion.button
            aria-controls="command-palette"
            aria-expanded={commandOpen}
            aria-label="Open command palette"
            className="command-trigger"
            onClick={() => setCommandOpen(true)}
            type="button"
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <span className="command-trigger__icon" aria-hidden="true">
              /
            </span>
            <span className="command-trigger__hint">Shift K</span>
          </motion.button>

          <a className="resume-link" download={resumeFileName} href={resumePdf}>
            Resume
          </a>

          <button
            aria-controls="mobile-menu"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={`menu-toggle${menuOpen ? " menu-toggle--active" : ""}`}
            onClick={() => setMenuOpen((prev) => !prev)}
            type="button"
          >
            <span className="menu-toggle__bar" />
            <span className="menu-toggle__bar" />
            <span className="menu-toggle__bar" />
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              className="mobile-menu"
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeInOut" }}
            >
              <nav className="mobile-menu__nav" aria-label="Primary">
                <button
                  onClick={() => { scrollToSelector("#story"); setMenuOpen(false); }}
                  type="button"
                >
                  Story
                </button>
                <button
                  onClick={() => { scrollToSelector("#work"); setMenuOpen(false); }}
                  type="button"
                >
                  Work
                </button>
                <button
                  onClick={() => { scrollToSelector("#capabilities"); setMenuOpen(false); }}
                  type="button"
                >
                  Capabilities
                </button>
                <button
                  onClick={() => { scrollToSelector("#contact"); setMenuOpen(false); }}
                  type="button"
                >
                  Contact
                </button>
                <a href={blogHref()} onClick={() => setMenuOpen(false)}>
                  Blog
                </a>
              </nav>
              <a className="mobile-menu__resume" download={resumeFileName} href={resumePdf}>
                Resume
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <AnimatePresence>
        {commandOpen && (
          <motion.div
            aria-hidden={false}
            className="command-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={() => {
              setCommandOpen(false);
              setCommandQuery("");
            }}
          >
            <motion.section
              aria-label="Command palette"
              className="command-palette"
              id="command-palette"
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="command-palette__halo" aria-hidden="true" />
              <div className="command-palette__input-shell">
                <span className="command-palette__search-icon" aria-hidden="true">
                  Search
                </span>
                <input
                  onChange={(event) => {
                    setCommandQuery(event.target.value);
                    setActiveCommandIndex(0);
                  }}
                  placeholder="Type command or search signal..."
                  ref={commandInputRef}
                  type="text"
                  value={commandQuery}
                />
                <span className="command-palette__esc">ESC</span>
              </div>

              <div className="command-results" ref={commandResultsRef} role="listbox">
                {commandGroups.length > 0 ? (
                  commandGroups.map((group) => (
                    <div className="command-group" key={group.group}>
                      <div className="command-group__label">{group.group}</div>
                      <div className="command-group__items">
                        {group.items.map((item) => {
                          const itemIndex = flatCommandItems.findIndex((entry) => entry.id === item.id);

                          return (
                            <button
                              className={`command-item${itemIndex === activeCommandIndex ? " command-item--active" : ""}`}
                              key={item.id}
                              onClick={() => {
                                const action = item.action;
                                setCommandOpen(false);
                                setCommandQuery("");
                                requestAnimationFrame(() => {
                                  action();
                                });
                              }}
                              onMouseEnter={() => setActiveCommandIndex(itemIndex)}
                              type="button"
                            >
                              <span className="command-item__glyph" aria-hidden="true">
                                {item.group.slice(0, 1)}
                              </span>
                              <span className="command-item__copy">
                                <strong>{item.title}</strong>
                                <small>{item.description}</small>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="command-empty">
                    <strong>No signal found.</strong>
                    <small>Try project, resume, GitHub, Azure, work.</small>
                  </div>
                )}
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="portfolio-main" id="top">
        <motion.section
          className="core-scene-shell"
          id="story"
          ref={coreShellRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <div className="core-sticky">
            <div className="section-wash" aria-hidden="true" />

            <CoreStage
              descentTarget={coreShellRef}
              stageRef={coreStageRef}
              onJumpToContact={() => scrollToSelector("#contact")}
            />

            <motion.div
              className="hero-copy core-copy"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.p
                className="hero-kicker"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                Azure / AKS / observability / CI-CD / incident response
              </motion.p>

              <h1 className="hero-title" aria-label={heroLines.join(" ")}>
                {heroLines.map((line, index) => (
                  <span className="reveal-line" key={line}>
                    <motion.span
                      className="reveal-line__inner"
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 0.9, delay: 0.4 + index * 0.12, ease: [0.16, 1, 0.3, 1] }}
                    >
                      {index === heroLines.length - 1 ? <AuroraText>{line}</AuroraText> : line}
                    </motion.span>
                  </span>
                ))}
              </h1>

              <motion.p
                className="hero-summary"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.7 }}
              >
                I build calmer systems. Over the last 4+ years I have reduced MTTR, tuned cloud cost, improved AKS
                reliability, and supported enterprise production workloads where failure has real operational weight.
              </motion.p>

              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.8 }}
              >
                <Magnetic strength={6}>
                  <ShimmerButton href="#work">
                    View selected work
                    <span aria-hidden="true">↓</span>
                  </ShimmerButton>
                </Magnetic>
                <a className="text-button" href="https://github.com/mdsarfarazalam840">
                  GitHub ↗
                </a>
              </motion.div>

              <motion.div
                className="live-note"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 0.6 }}
              >
                <span>Now</span>
                <p>Improving Azure reliability, reducing incident noise, and building release confidence.</p>
              </motion.div>

              <motion.p
                className="core-scroll-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6, duration: 0.8 }}
                aria-hidden="true"
              >
                Scroll to descend the stack
                <span className="core-scroll-hint__line" />
              </motion.p>
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          className="scene-section impact-scene"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <motion.p
            className="scene-label"
            initial={{ opacity: 0, y: 42 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
          >
            Impact
          </motion.p>
          <div className="impact-grid">
            {signalPoints.map((point, index) => (
              <motion.article
                className="impact-item"
                key={point.label}
                initial={{ opacity: 0, y: 42 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 1, delay: index * 0.08, ease: [0.33, 1, 0.68, 1] }}
              >
                <span className="impact-value">
                  <NumberTicker value={point.value} delay={index * 0.12} />
                </span>
                <div>
                  <h2>{point.label}</h2>
                  <p>{point.detail}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="scene-section live-scene"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <motion.div
            className="scene-heading"
            initial={{ opacity: 0, y: 42 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
          >
            <p className="scene-label">Live</p>
            <h2>Live signal.</h2>
          </motion.div>

          <div className="live-grid">
            {[
              { content: "github", delay: 0 },
              { content: "cta", delay: 0.1 },
              { content: "spotify", delay: 0.2 },
            ].map((item) => (
              <motion.div
                key={item.content}
                initial={{ opacity: 0, y: 42 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 1, delay: item.delay, ease: [0.33, 1, 0.68, 1] }}
              >
              <SpotlightCard className={`live-card live-card--${item.content}`}>
                <div className="live-card__head">
                  <span>{item.content === "github" ? "Sarfaraz's Github" : item.content === "cta" ? "Visitors" : "Last played"}</span>
                  <a href={item.content === "spotify" ? spotifyProfileUrl : `https://github.com/${githubUsername}`}>
                    Open {item.content === "github" ? "profile" : item.content === "cta" ? "" : "Spotify"}
                  </a>
                </div>

                {item.content === "github" && (
                  <div className="github-stack">
                    {latestPush ? (
                      <motion.a
                        className="github-block"
                        href={latestPush.commitUrl}
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="github-block__meta">
                          <span>Latest push</span>
                          <small>{formatRelativeTime(latestPush.pushedAt)}</small>
                        </div>
                        <strong>"{latestPush.message}"</strong>
                        <p>Repo: {latestPush.repo}</p>
                      </motion.a>
                    ) : (
                      <div className="live-empty">{githubError ? "GitHub API blocked or rate limited." : "Push data loading..."}</div>
                    )}

                    {latestCommit ? (
                      <motion.a
                        className="github-block"
                        href={latestCommit.commitUrl}
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.18 }}
                      >
                        <div className="github-block__meta">
                          <span>Latest commit</span>
                          <small>{formatRelativeTime(latestCommit.pushedAt)}</small>
                        </div>
                        <strong>"{latestCommit.message}"</strong>
                        <p>Repo: {latestCommit.repo}</p>
                      </motion.a>
                    ) : (
                      <div className="live-empty">{githubError ? "Commit data unavailable." : "Commit data loading..."}</div>
                    )}
                  </div>
                )}

                {item.content === "cta" && (
                  <div className="signature-card">
                    <h3>
                      Leave your <em>signal</em>
                    </h3>
                    <p>Open for SRE, Azure reliability, and platform work.</p>
                    <motion.a
                      className="signature-link"
                      href="mailto:md.sarfarazalam840@gmail.com"
                      whileHover={{ y: -2, boxShadow: "0 0 36px rgba(255, 166, 71, 0.22)" }}
                      transition={{ duration: 0.18 }}
                    >
                      Contact me
                    </motion.a>
                  </div>
                )}

                {item.content === "spotify" && (
                  <motion.div
                    className="spotify-widget spotify-widget--futuristic"
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.18 }}
                  >
                    <span className="spotify-widget__glow" aria-hidden="true" />
                    <span className="spotify-widget__grid" aria-hidden="true" />
                    <span className="spotify-widget__orbit" aria-hidden="true" />
                    <div className="spotify-widget__chrome">
                      <span className="spotify-pill">
                        {spotifyNowPlaying ? "Now playing" : "Live audio · Spotify · Nuclear · YTM"}
                      </span>
                    </div>
                    <div className="spotify-tracklist">
                      {spotifyNowPlaying && (
                        <a
                          className="spotify-entry spotify-entry--now"
                          href={spotifyNowPlaying.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {spotifyNowPlaying.albumArt ? (
                            <img src={spotifyNowPlaying.albumArt} alt="" loading="lazy" />
                          ) : (
                            <span className="album-fallback">♫</span>
                          )}
                          <div>
                            <strong>{spotifyNowPlaying.title}</strong>
                            <small>{spotifyNowPlaying.artist}</small>
                            <p>Now playing{spotifyNowPlaying.source ? ` · ${spotifyNowPlaying.source}` : ""}</p>
                          </div>
                        </a>
                      )}
                      {spotifyError && !spotifyNowPlaying ? (
                        <div className="live-empty">
                          <a href={spotifyProfileUrl} target="_blank" rel="noopener noreferrer" style={{ color: "var(--signal-cyan)" }}>
                            Open Spotify
                          </a>
                          {" · "}Signal weak, proxy refreshing
                        </div>
                      ) : spotifyTracks.length === 0 && !spotifyNowPlaying ? (
                        <div className="live-empty">No recently played tracks.</div>
                      ) : (
                        spotifyTracks.slice(0, 5).map((track, i) => (
                          <a
                            key={`${track.url}-${i}`}
                            className="spotify-entry"
                            href={track.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {track.albumArt ? (
                              <img src={track.albumArt} alt="" loading="lazy" />
                            ) : (
                              <span className="album-fallback">♫</span>
                            )}
                            <div>
                              <strong>{track.title}</strong>
                              <small>{track.artist}</small>
                              <p>
                                {formatRelativeTime(track.playedAt)}
                                {track.source ? <span className="spotify-source">{track.source}</span> : null}
                              </p>
                            </div>
                          </a>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="scene-section narrative-scene"
          id="work"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <motion.div
            className="scene-heading"
            initial={{ opacity: 0, y: 42 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
          >
            <p className="scene-label">Experience</p>
            <h2>Production work, told as operating narrative not resume dump.</h2>
          </motion.div>
          <div className="story-list">
            {experienceStories.map((story, index) => (
              <motion.article
                className="story-item"
                key={story.title}
                initial={{ opacity: 0, y: 42 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 1, delay: index * 0.08, ease: [0.33, 1, 0.68, 1] }}
              >
                <span>{story.period}</span>
                <div>
                  <h3>{story.title}</h3>
                  <p className="story-subtitle">{story.subtitle}</p>
                  <ul className="story-bullets">
                    {story.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                  <p className="story-stack">{story.stack}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        <motion.section
          className="scene-section projects-scene"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <motion.div
            className="scene-heading"
            initial={{ opacity: 0, y: 42 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
          >
            <p className="scene-label">Projects</p>
            <h2>Projects that make a difference.</h2>
          </motion.div>

          <div className="project-marquee">
            {(() => {
              const ROW_COUNT = 4;
              const perRow = Math.ceil(projects.length / ROW_COUNT);
              const rows = Array.from({ length: ROW_COUNT }, (_, i) =>
                projects.slice(i * perRow, (i + 1) * perRow)
              ).filter(row => row.length > 0);
              return rows.map((row, i) => (
                <SimpleMarquee
                  key={i}
                  className={`w-full${i > 0 ? " mt-2 sm:mt-3 md:mt-4" : ""}`}
                  baseVelocity={8}
                  repeat={4}
                  slowdownOnHover
                  slowDownFactor={0.2}
                  slowDownSpringConfig={{ damping: 60, stiffness: 300 }}
                  useScrollVelocity
                  scrollAwareDirection
                  scrollSpringConfig={{ damping: 50, stiffness: 400 }}
                  direction={i % 2 === 0 ? "left" : "right"}
                >
                  {row.map((project) => (
                    <a
                      key={project.title}
                      href={project.href}
                      className="mx-3 w-72 sm:w-80 md:w-96 shrink-0 block group"
                    >
                      <div className="project-marquee-card">
                        <h3 className="text-white text-base sm:text-lg md:text-xl font-medium mb-1.5 sm:mb-2">
                          {project.title}
                        </h3>
                        <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed mb-2 sm:mb-3 line-clamp-2">
                          {project.impact}
                        </p>
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] sm:text-xs text-neutral-300">
                          {project.stack}
                        </span>
                      </div>
                    </a>
                  ))}
                </SimpleMarquee>
              ));
            })()}
          </div>
        </motion.section>

        <motion.section
          className="scene-section capabilities-scene"
          id="capabilities"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <motion.div
            className="scene-heading"
            initial={{ opacity: 0, y: 42 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
          >
            <p className="scene-label">Capabilities</p>
            <h2>Stack shown with restraint.</h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <div className="capability-marquee-wrap">
              <SimpleMarquee
                className="w-full"
                baseVelocity={5}
                repeat={3}
                direction="right"
                slowdownOnHover
              >
                {capabilityGroups.map((item) => (
                  <span
                    key={item}
                    className="capability-chip"
                  >
                    {item}
                  </span>
                ))}
              </SimpleMarquee>
            </div>
          </motion.div>
        </motion.section>

        <motion.section
          className="scene-section contact-scene"
          id="contact"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <Meteors number={16} />
          <motion.p
            className="contact-mega"
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          >
            Let&apos;s build
            <br />
            <span className="contact-mega__muted">something reliable.</span>
          </motion.p>

          <div className="contact-layout">
            <motion.div
              className="contact-copy"
              initial={{ opacity: 0, y: 42 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
            >
              <p className="scene-label">Contact</p>
              <h2>Open for reliability-first engineering, platform support, and cloud operations work.</h2>
              <p>
                Best fit for teams that care about release discipline, observability quality, AKS operations, incident
                response, and measurable production improvement.
              </p>
              <div className="contact-cta-row">
                <Magnetic strength={6}>
                  <ShimmerButton href="mailto:md.sarfarazalam840@gmail.com">Start a conversation</ShimmerButton>
                </Magnetic>
              </div>
            </motion.div>

            <motion.div
              className="contact-links"
              initial={{ opacity: 0, y: 42 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.33, 1, 0.68, 1] }}
            >
              <motion.a
                href={contactLinks[0].href}
                key={contactLinks[0].label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <CenterUnderline>
                  <span>{contactLinks[0].label}</span>
                  <strong>{contactLinks[0].value}</strong>
                </CenterUnderline>
              </motion.a>
              <motion.a
                href={contactLinks[1].href}
                key={contactLinks[1].label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.5, delay: 0.28 }}
              >
                <ComesInGoesOutUnderline direction="right">
                  <span>{contactLinks[1].label}</span>
                  <strong>{contactLinks[1].value}</strong>
                </ComesInGoesOutUnderline>
              </motion.a>
              <motion.a
                href={contactLinks[2].href}
                key={contactLinks[2].label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.5, delay: 0.36 }}
              >
                <ComesInGoesOutUnderline direction="left">
                  <span>{contactLinks[2].label}</span>
                  <strong>{contactLinks[2].value}</strong>
                </ComesInGoesOutUnderline>
              </motion.a>
              <motion.a
                download={contactLinks[3].label === "Resume" ? resumeFileName : undefined}
                href={contactLinks[3].href}
                key={contactLinks[3].label}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: false, amount: 0.5 }}
                transition={{ duration: 0.5, delay: 0.44 }}
              >
                <GoesOutComesInUnderline direction="left">
                  <span>{contactLinks[3].label}</span>
                  <strong>{contactLinks[3].value}</strong>
                </GoesOutComesInUnderline>
              </motion.a>
            </motion.div>
          </div>
        </motion.section>

        <motion.section
          className="scene-section github-graph-scene"
          initial={{ opacity: 0.5 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
        >
          <div className="section-wash" aria-hidden="true" />
          <motion.div
            className="scene-heading"
            initial={{ opacity: 0, y: 42 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.33, 1, 0.68, 1] }}
          >
            <p className="scene-label">GitHub graph</p>
            <h2>Contribution graph sits at bottom now.</h2>
          </motion.div>

          <div className="calendar-shell calendar-shell--bottom" data-animate style={{ contain: 'layout paint' }}>
            <GitHubCalendar
              blockMargin={4}
              blockRadius={3}
              blockSize={12}
              colorScheme="dark"
              fontSize={12}
              theme={calendarTheme}
              username={githubUsername}
            />
          </div>
        </motion.section>

        <footer className="site-footer" aria-hidden="true">
          <div className="footer-inner">
            <p className="footer-copyright">
              Built with React · Three.js · Framer Motion · Tailwind · Lenis
            </p>
            <p className="footer-copyright">
              &copy; {new Date().getFullYear()} Md Sarfaraz Alam
            </p>
            <div className="footer-links">
              <a href="https://github.com/mdsarfarazalam840" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="mailto:md.sarfarazalam840@gmail.com">Email</a>
              <a href="https://www.linkedin.com/in/mdsarfarazalam840/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              <a href={blogHref()}>Blog</a>
              <a href={`${blogHref()}tags/`}>Tags</a>
              <a href={new URL("rss.xml", document.baseURI).toString()}>RSS</a>
            </div>
          </div>
        </footer>
      </main>
    </motion.div>
      )}
    </AnimatePresence>
    </BackgroundProvider>
  );
}

export default App;
