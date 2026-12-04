export const CONSENT_VERSION="2026-12-community-v1";
export function emailAddress(value){if(typeof value!=="string")return null;const email=value.trim().toLowerCase();return email.length<=254&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)?email:null;}
export function subscription(b){if(!b||typeof b!=="object"||b.consent!==true||b.adult!==true||b.website!==""||!["website","sophia"].includes(b.source))return null;const email=emailAddress(b.email);return email?{email,source:b.source,consent_version:CONSENT_VERSION}:null;}
export function privacyRequest(b){if(!b||b.website!==""||!["unsubscribe","access","correction","deletion","other"].includes(b.kind))return null;const email=emailAddress(b.email);return email?{email,kind:b.kind}:null;}
