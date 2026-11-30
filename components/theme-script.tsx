/**
 * Apply the stored color scheme before first paint.
 * Unset storage keeps the dark default. Only an explicit "system" value
 * follows the OS. Theme is not bound to a letter hotkey: a bare "d"
 * must not flip light and dark while someone is typing or reading.
 */
const boot = `(function(){try{var t=localStorage.getItem("theme");var dark=t==="light"?false:t==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches:true;document.documentElement.classList.toggle("dark",dark);}catch(e){document.documentElement.classList.add("dark")}})()`

export function ThemeScript() {
	return <script dangerouslySetInnerHTML={{ __html: boot }} />
}
