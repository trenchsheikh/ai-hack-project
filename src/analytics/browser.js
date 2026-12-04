import posthog from "posthog-js";
import {cleanUrl,publicPath} from "./safe.js";
const token=process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim(),host=process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
const pref="fhilo_analytics";
let started=false;
export function analyticsChoice(){if(typeof document==="undefined")return "";return document.cookie.split(";").map(s=>s.trim()).find(s=>s.startsWith(pref+"="))?.split("=")[1]||"";}
function sanitize(event){if(!event)return event;const properties={...event.properties};for(const key of Object.keys(properties)){if(/(?:url|referrer|href|pathname)/i.test(key)&&typeof properties[key]==="string")properties[key]=key==="$pathname"?publicPath(properties[key]):cleanUrl(properties[key]);if(/(?:search_query|search_keyword|\$search_keyword|\$initial_utm_|utm_)/i.test(key)&&typeof properties[key]==="string"&&!/^(tiktok|social|launch|organic|direct|referral|google|linkedin|instagram|youtube|email|newsletter|twitter|x|facebook)$/i.test(properties[key]))delete properties[key];}delete properties.$set;delete properties.$set_once;return {...event,properties};}
export function startAnalytics(){if(!token||!host||typeof window==="undefined"||analyticsChoice()!=="yes")return;if(started){if(posthog.has_opted_out_capturing()){posthog.opt_in_capturing();posthog.capture("$pageview");}return;}
 started=true;posthog.init(token,{api_host:host,defaults:"2026-08-30",capture_pageview:"history_change",capture_pageleave:true,person_profiles:"never",cross_subdomain_cookie:true,disable_session_recording:true,capture_exceptions:false,mask_all_text:true,mask_all_element_attributes:true,autocapture:{dom_event_allowlist:["click"],element_allowlist:["a","button"],css_selector_ignorelist:[".ph-no-autocapture","[data-ph-no-autocapture]","form","[data-private-analytics]"]},rageclick:false,capture_performance:{web_vitals:true,network_timing:false},before_send:sanitize,debug:false});
}
export function setAnalyticsChoice(allowed){const domain=/(^|\.)fhilo\.io$/.test(location.hostname)?"; Domain=fhilo.io":"";document.cookie=pref+"="+(allowed?"yes":"no")+"; Path=/; Max-Age=15552000; SameSite=Lax"+domain+(location.protocol==="https:"?"; Secure":"");if(allowed)startAnalytics();else if(started)posthog.opt_out_capturing({clear_persistence:true});}
export function track(name,properties={}){if(!started||analyticsChoice()!=="yes")return;try{posthog.capture(name,{...properties,surface:location.hostname==="sophia.fhilo.io"?"sophia":"website"});}catch{}}
export function analyticsHeaders(){if(!started||analyticsChoice()!=="yes")return {};try{return {"X-Fhilo-Analytics":"yes","X-POSTHOG-DISTINCT-ID":posthog.get_distinct_id(),"X-POSTHOG-SESSION-ID":posthog.get_session_id()};}catch{return {};}}
export const analyticsConfigured=!!(token&&host);
