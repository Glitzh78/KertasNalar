// Simple Hash-based Router
export class Router {
  constructor(routes) {
    this.routes = routes;
    this.currentRoute = null;
  }

  navigate(path) {
    // Match route
    for (const [pattern, handler] of Object.entries(this.routes)) {
      const params = this.matchRoute(pattern, path);
      if (params !== null) {
        this.currentRoute = path;
        handler(params);
        return;
      }
    }
    
    // No match found - 404
    console.warn(`No route found for: ${path}`);
  }

  matchRoute(pattern, path) {
    // Exact match
    if (pattern === path) {
      return {};
    }
    
    // Pattern with params (e.g., /exam/:id)
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');
    
    if (patternParts.length !== pathParts.length) {
      return null;
    }
    
    const params = {};
    
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        // This is a param
        const paramName = patternParts[i].slice(1);
        params[paramName] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        // Doesn't match
        return null;
      }
    }
    
    return params;
  }
}
