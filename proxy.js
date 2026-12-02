import {clerkMiddleware} from "@clerk/nextjs/server";
import {NextResponse} from "next/server";
import {hostRoute} from "./src/lib/hosts";
const middleware=clerkMiddleware();
const privateHeaders={"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"};
export default async function proxy(req,event){
 const host=req.headers.get("host")||req.nextUrl.hostname;
 const route=hostRoute(host,req.nextUrl.pathname,req.nextUrl.search,req.method);
 if(route.kind==="robots")return new NextResponse("User-agent: *\nDisallow: /\n",{headers:{"Content-Type":"text/plain; charset=utf-8",...privateHeaders}});
 if(route.kind==="deny")return new NextResponse(null,{status:404,headers:privateHeaders});
 if(route.kind==="redirect")return NextResponse.redirect(route.url,307);
 const configured=Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY&&process.env.CLERK_SECRET_KEY);
 const ownAuth=req.nextUrl.pathname.startsWith("/api/mcp")||req.nextUrl.pathname.startsWith("/.well-known/oauth-protected-resource/");
 const result=configured&&!ownAuth?await middleware(req,event):NextResponse.next();
 const res=result||NextResponse.next();
 if(route.kind==="portal")for(const [key,value] of Object.entries(privateHeaders))res.headers.set(key,value);
 return res;
}
export const config={matcher:["/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|woff2?|ico|txt|xml)).*)","/(api)(.*)","/robots.txt","/sitemap.xml","/llms.txt","/llms-full.txt","/rss.xml","/.well-known/oauth-protected-resource/:path*"]};
