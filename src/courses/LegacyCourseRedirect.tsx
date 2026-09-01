import { Navigate, useLocation } from "react-router-dom";
import { DEFAULT_COURSE_SLUG } from "./paths";

/** Stare adresy /course/... przekierowujemy na /course/zerodymu/... */
const LegacyCourseRedirect = () => {
  const { pathname, search, hash } = useLocation();
  const rest = pathname.replace(/^\/course/, "");
  return <Navigate to={`/course/${DEFAULT_COURSE_SLUG}${rest}${search}${hash}`} replace />;
};

export default LegacyCourseRedirect;
