import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Não insira código entre createServerClient e getClaims():
  // isso renova o token de sessão quando necessário.
  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims);

  // Redirecionamentos rápidos (HTTP 307, antes de renderizar). A checagem
  // definitiva de sessão e papel continua no layout do /admin.
  const { pathname } = request.nextUrl;
  if (!logado && pathname.startsWith("/admin")) {
    return redirecionar(request, "/login", supabaseResponse);
  }
  if (logado && pathname === "/login") {
    return redirecionar(request, "/admin", supabaseResponse);
  }

  return supabaseResponse;
}

// Redirect que preserva os cookies de sessão renovados acima.
function redirecionar(
  request: NextRequest,
  destino: string,
  origem: NextResponse,
) {
  const url = request.nextUrl.clone();
  url.pathname = destino;
  url.search = "";
  const resposta = NextResponse.redirect(url);
  origem.cookies.getAll().forEach((c) => resposta.cookies.set(c));
  return resposta;
}

export const config = {
  // Páginas públicas não usam sessão: o proxy só roda no admin e no login.
  matcher: ["/admin/:path*", "/login"],
};
