import type { CocpitRoute, RewriteOptions } from './config';

export interface ToolRoute extends CocpitRoute {
  /** Human-friendly name shown in tooling UIs */
  name?: string;
  /** Icon name (from the icon set) */
  icon?: string;
  /** Visibility: hidden tools are routed but not listed */
  hidden?: boolean;
  /** Tags for categorization */
  tags?: string[];
}

export interface RouteMatch {
  route: ToolRoute;
  /** The matched path portion */
  matchedPath: string;
  /** Remaining path after the route prefix */
  rest: string;
  /** Resolved upstream URL */
  targetUrl: string;
}

export interface ProxyRequest {
  method: string;
  url: string;
  headers: Headers;
  body?: ReadableStream | null;
}

export interface ProxyResponse {
  status: number;
  headers: Headers;
  body: BodyInit | null;
}

export type RewriteContext = {
  route: ToolRoute;
  options: RewriteOptions;
};
