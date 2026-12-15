import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {hostRoute,PORTAL_ORIGIN} from "../src/lib/hosts.js";
test("Open App offers guest access without bypassing member authentication",()=>{const nav=readFileSync(new URL("../src/components/ui/navbar2.tsx",import.meta.url),"utf8");assert.match(nav,/href="\/demo" onClick=\{close\}>Open App<\/a>/);assert.equal(hostRoute("www.fhilo.io","/demo").url,PORTAL_ORIGIN+"/demo");assert.equal(hostRoute("sophia.fhilo.io","/demo").kind,"portal");const layout=readFileSync(new URL("../app/(platform)/app/layout.jsx",import.meta.url),"utf8");assert.match(layout,/if\(!s\)redirect\("\/sign-in"\)/);});
