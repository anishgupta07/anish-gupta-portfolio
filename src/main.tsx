import { createRoot } from "react-dom/client";
import { lazy, Suspense } from "react";
import "./app/globals.css";
const Brain = lazy(() => import("./App"));
const Overview = lazy(() => import("./app/overview/page"));
const Recruiter = lazy(() => import("./app/recruiter/page"));
const Resume = lazy(() => import("./components/ui/ResumePage"));
const routes: Record<string, typeof Brain> = {
  overview: Overview,
  recruiter: Recruiter,
  resume: Resume,
};
const Page = routes[location.pathname.split("/")[1]] || Brain;
createRoot(document.getElementById("root")!).render(
  <Suspense fallback={null}>
    <Page />
  </Suspense>,
);
