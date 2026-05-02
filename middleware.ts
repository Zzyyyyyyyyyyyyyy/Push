import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_USE_MOCK === "1"
  ) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
      "placeholder-anon-key",
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  return supabase.auth.getUser().then(({ data }) => {
    if (data.user) {
      return response;
    }

    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/auth/login";
    loginUrl.searchParams.set(
      "redirectTo",
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
    );

    response = NextResponse.redirect(loginUrl);
    return response;
  });
}

export const config = {
  matcher: ["/merchant/:path*", "/redeem-terminal/:path*"],
};
