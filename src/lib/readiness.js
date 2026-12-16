export function paidEvent(value) {
 return /^https:\/\/cal\.com\/[a-z0-9_-]+\/[a-z0-9_-]+\/?$/i.test(value || "") ? value : null;
}

export function requestFields(input) {
 const clean = key => typeof input?.[key] === "string" ? input[key].trim() : "";
 const name = clean("name"), email = clean("email").toLowerCase();
 const availability = clean("availability"), goal = clean("goal");
 if (!name || name.length > 80 || availability.length < 3 || availability.length > 180 ||
     goal.length > 400 || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
     [name,email,availability,goal].some(s => s.includes("\0"))) return null;
 return { name, email, availability, goal };
}
