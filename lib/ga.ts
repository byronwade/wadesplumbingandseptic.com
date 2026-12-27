/** Production GA4 measurement ID. Public by design; not a secret. */
export const DEFAULT_GA_MEASUREMENT_ID = "G-0XZEMVRJF1"

const GTAG_HOST = "www.googletagmanager.com"

/**
 * Hardcoded production ID, optionally overridden by NEXT_PUBLIC_GA_ID.
 * Production does not require an env var; an empty override is ignored.
 */
export function resolveGaMeasurementId(
	envId = process.env.VITE_GA_ID ?? process.env.NEXT_PUBLIC_GA_ID,
) {
	const trimmed = envId?.trim()
	return trimmed || DEFAULT_GA_MEASUREMENT_ID
}

export function gaLoaderSrc(measurementId = resolveGaMeasurementId()) {
	return `https://${GTAG_HOST}/gtag/js?id=${measurementId}`
}

/**
 * Inline boot: queue gtag() immediately so page_view is sent as soon as the
 * library runs. Fetch gtag.js after window load plus idle (Next.js
 * lazyOnload equivalent) so every visit counts without waiting on input.
 * First pointer/key/touch/click still loads immediately so Call and quote
 * taps do not wait for idle. Click/submit listeners live here so lead
 * events do not need a React island. The loader URL stays in the HTML so
 * crawlers and ci:google-analytics still see it.
 */
export function gaBootScript(measurementId = resolveGaMeasurementId()) {
	const src = gaLoaderSrc(measurementId)
	return `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}',{allow_google_signals:false,allow_ad_personalization_signals:false});(function(src){function load(){if(window.__ga4loaded)return;window.__ga4loaded=1;var s=document.createElement('script');s.src=src;s.async=true;s.fetchPriority='low';document.head.appendChild(s)}function idle(){if(window.requestIdleCallback)requestIdleCallback(load,{timeout:2500});else setTimeout(load,1)}if(document.readyState==='complete')idle();else addEventListener('load',idle);function leadFromHref(h){if(!h)return null;var t=String(h).trim();if(!t)return null;var c=t.indexOf(':');var proto=c===-1?'':t.slice(0,c).toLowerCase();if(proto==='tel')return{n:'phone_call_click'};if(proto==='mailto')return{n:'email_click'};try{var u=new URL(t,location.origin);var host=u.hostname.toLowerCase();if(host!==location.hostname.toLowerCase()&&host!=='www.wadesplumbingandseptic.com'&&host!=='wadesplumbingandseptic.com')return null;var path=u.pathname.replace(/\\/+$/,'')||'/';if(path==='/review')return{n:'generate_lead',p:'review'};if(path==='/contact'&&u.hash.replace(/^#/,'')==='quote')return{n:'generate_lead',p:'quote'}}catch(e){}return null}function hideNav(){var p=document.getElementById('header-mobile-panel');if(p&&p.hidePopover)try{p.hidePopover()}catch(e){}}function onClick(e){load();var t=e.target;if(!t||!t.closest)return;var a=t.closest('a');if(a){var lead=leadFromHref(a.getAttribute('href'));if(lead){if(lead.p)gtag('event',lead.n,{method:lead.p,transport_type:'beacon'});else gtag('event',lead.n,{transport_type:'beacon'})}if(a.closest('#header-mobile-panel'))hideNav()}}function onSubmit(e){var f=e.target;if(!f||f.tagName!=='FORM')return;if(e.defaultPrevented)return;var aria=f.getAttribute('aria-label');var action=f.getAttribute('action')||'';if(aria!=='Free quote request'&&action.indexOf('/api/quote')===-1)return;gtag('event','generate_lead',{method:'form',transport_type:'beacon'})}addEventListener('click',onClick);addEventListener('submit',onSubmit);var ev=['pointerdown','keydown','touchstart','click'];for(var i=0;i<ev.length;i++)addEventListener(ev[i],load,{once:true,passive:true})})('${src}')`
}

/** True when rendered HTML includes the GA4 measurement ID and gtag loader. */
export function htmlIncludesGa4Tag(
	html: string,
	measurementId = DEFAULT_GA_MEASUREMENT_ID,
) {
	return html.includes(measurementId) && html.includes(`${GTAG_HOST}/gtag/js`)
}
