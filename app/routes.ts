import { type RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

/**
 * React Router 7+ requires routes to be declared. `flatRoutes` keeps the
 * Remix flat-file convention this project already uses, so `app/routes/
 * docs.$.tsx` still maps to `/docs/*`.
 */
export default flatRoutes() satisfies RouteConfig;
