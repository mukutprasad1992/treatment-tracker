import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const rolesCookieName = "access-roles";
  const superUserCookieName = "isSuperUser";

  const rolesCookie: any = req.cookies.get(rolesCookieName);
  const superUserCookie: any = req.cookies.get(superUserCookieName);

  const rolesData = rolesCookie ? JSON.parse(rolesCookie.value) : null;
  // const isSuperUser = superUserCookie
  //   ? JSON.parse(superUserCookie.value)
  //   : false;

  const routeExists = rolesData?.some(
    (route: any) => route.route === url.pathname
  );

  const loginCookie = req.cookies.get("isLoggedIn");
  if (loginCookie?.value) {
    return NextResponse.next();
  } else {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (!routeExists) {
    url.pathname = "/accessDenied";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/organization',
    '/worklist',
    '/roles',
    '/auditTrail',
    '/dashboard',
    '/therapy',
    '/users',
    '/treatment',
    '/coi-coc',
    '/shipments',
    '/drugProducts',
    '/'
  ],
};
