// Pure release decision. A pilot cannot be switched on in production.
export function mayUseMemberPortal(kind,{environment,pilotEnabled,liveEnabled}) {
 return kind==="pilot" ? environment==="preview"&&pilotEnabled===true : kind==="live"&&environment==="production"&&liveEnabled===true;
}
export const canWithdraw=status=>["submitted","reviewing"].includes(status);
export const applicationStatusLabel=status=>({submitted:"Submitted",reviewing:"In review",accepted:"Accepted",declined:"Not selected",withdrawn:"Withdrawn"}[status]||"Unknown");
