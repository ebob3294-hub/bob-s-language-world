import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { registerPWA } from "../lib/pwa";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [role="button"], [tabindex]:not([tabindex="-1"])';

type RemoteDirection = "up" | "down" | "left" | "right";

function getRemoteDirection(event: KeyboardEvent): RemoteDirection | null {
  switch (event.key) {
    case "ArrowUp":
    case "Up":
      return "up";
    case "ArrowDown":
    case "Down":
      return "down";
    case "ArrowLeft":
    case "Left":
      return "left";
    case "ArrowRight":
    case "Right":
      return "right";
  }

  switch (event.keyCode) {
    case 19:
    case 38:
      return "up";
    case 20:
    case 40:
      return "down";
    case 21:
    case 37:
      return "left";
    case 22:
    case 39:
      return "right";
    default:
      return null;
  }
}

function isTextEntryTarget(target: EventTarget | null): boolean {
  if (
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    (target instanceof HTMLElement && target.isContentEditable)
  ) {
    return true;
  }

  if (!(target instanceof HTMLInputElement)) return false;
  return !["button", "checkbox", "radio", "submit", "reset", "range", "color", "file"].includes(
    target.type,
  );
}

function getFocusableControls(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.closest('[hidden], [inert], [aria-hidden="true"]') &&
      element.getClientRects().length > 0,
  );
}

function findDirectionalControl(
  current: HTMLElement,
  controls: HTMLElement[],
  direction: RemoteDirection,
): HTMLElement | null {
  const currentRect = current.getBoundingClientRect();
  const currentX = currentRect.left + currentRect.width / 2;
  const currentY = currentRect.top + currentRect.height / 2;
  let bestControl: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of controls) {
    if (candidate === current) continue;

    const rect = candidate.getBoundingClientRect();
    const deltaX = rect.left + rect.width / 2 - currentX;
    const deltaY = rect.top + rect.height / 2 - currentY;
    const primaryDistance =
      direction === "left" ? -deltaX : direction === "right" ? deltaX : direction === "up" ? -deltaY : deltaY;

    if (primaryDistance <= 4) continue;

    const crossDistance = direction === "left" || direction === "right" ? Math.abs(deltaY) : Math.abs(deltaX);
    const score = primaryDistance + crossDistance * 1.6;
    if (score < bestScore) {
      bestControl = candidate;
      bestScore = score;
    }
  }

  return bestControl;
}

function setupTvRemoteNavigation() {
  const userAgent = navigator.userAgent;
  const tvUserAgent = /android\s?tv|google\s?tv|smart[- ]?tv|bravia|aft[a-z0-9]+|mitv/i.test(userAgent);
  const androidDevice = /android/i.test(userAgent);
  const tvSizedAndroidViewport =
    androidDevice &&
    (window.matchMedia("(min-width: 720px)").matches ||
      (!/mobile/i.test(userAgent) && window.matchMedia("(orientation: landscape)").matches));
  const supportsRemoteNavigation = tvUserAgent || androidDevice;

  if (tvUserAgent || tvSizedAndroidViewport) {
    document.documentElement.dataset.tvUi = "true";
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!supportsRemoteNavigation) return;

    const isDpadCenter = event.keyCode === 23 || event.key === "Select";
    if (isDpadCenter && !isTextEntryTarget(event.target)) {
      const activeElement = document.activeElement;
      if (
        activeElement instanceof HTMLElement &&
        activeElement.matches('a[href], button, [role="button"], input[type="checkbox"], input[type="radio"]')
      ) {
        event.preventDefault();
        activeElement.click();
      }
      return;
    }

    const direction = getRemoteDirection(event);
    if (!direction || isTextEntryTarget(event.target)) return;

    const controls = getFocusableControls();
    const activeElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const nextControl =
      !activeElement || activeElement === document.body || !controls.includes(activeElement)
        ? controls[0]
        : findDirectionalControl(activeElement, controls, direction);

    if (nextControl) {
      event.preventDefault();
      nextControl.focus();
    }
  };

  document.addEventListener("keydown", handleKeyDown, true);

  return () => {
    document.removeEventListener("keydown", handleKeyDown, true);
    delete document.documentElement.dataset.tvUi;
  };
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Learn with Chama — English & French for Kids" },
      {
        name: "description",
        content:
          "A joyful language learning playground for kids 3-16. Discover animals, food, clothes and more in English and French with Chama the friendly mascot.",
      },
      { name: "author", content: "Learn with Chama" },
      { property: "og:title", content: "Learn with Chama — English & French for Kids" },
      {
        property: "og:description",
        content:
          "A joyful language learning playground for kids 3-16. Discover animals, food, clothes and more in English and French with Chama the friendly mascot.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#4CC9FE" },
      { name: "twitter:title", content: "Learn with Chama — English & French for Kids" },
      { name: "twitter:description", content: "A joyful language learning playground for kids 3-16. Discover animals, food, clothes and more in English and French with Chama the friendly mascot." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Vazirmatn:wght@400;500;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    registerPWA();
    return setupTvRemoteNavigation();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. */}
      <Outlet />
    </QueryClientProvider>
  );
}
