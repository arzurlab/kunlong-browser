(function(){"use strict";const F=JSON.parse(`[{"name":"React","category":"Frontend Frameworks","dom":["[data-reactroot]","[data-reactid]","[data-react-helmet]","[id^='mount_0_0_']"],"js":["React"],"probes":["react-fiber"],"scripts":["react(?:-dom)?(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.production|\\\\.development)?(?:\\\\.min)?\\\\.js"]},{"name":"Next.js","category":"Frontend Frameworks","headers":{"x-powered-by":"Next\\\\.js\\\\s*([\\\\d.]+)?","x-nextjs-cache":".+","x-nextjs-matched-path":".+","x-nextjs-prerender":".+"},"url":["/_next/static/","/_next/image"],"dom":["#__next","script#__NEXT_DATA__","next-route-announcer"],"js":["__NEXT_DATA__","__next_f","next"],"probes":["nextjs-app-router"],"scripts":["/_next/static/"],"inlineScripts":["self\\\\.__next_f\\\\.push","__NEXT_DATA__"],"implies":["React"]},{"name":"Vue.js","category":"Frontend Frameworks","dom":["[data-v-]","[data-server-rendered]","[v-cloak]"],"js":["Vue","__VUE__"],"probes":["vue-instance"],"scripts":["vue(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.global|\\\\.runtime|\\\\.esm-browser)?(?:\\\\.prod|\\\\.min)?\\\\.js"]},{"name":"Nuxt.js","category":"Frontend Frameworks","headers":{"x-powered-by":"Nuxt"},"url":["/_nuxt/"],"dom":["#__nuxt","#__layout"],"js":["__NUXT__","$nuxt","useNuxtApp"],"scripts":["/_nuxt/"],"inlineScripts":["window\\\\.__NUXT__"],"meta":{"generator":"^Nuxt(?:\\\\s+([\\\\d.]+))?"},"implies":["Vue.js"]},{"name":"Angular","category":"Frontend Frameworks","dom":["[ng-version]","[ng-app]","[ng-controller]","app-root[_nghost-ng-c]","[_ngcontent-ng-c]"],"js":["angular","getAllAngularRootElements"],"probes":["angular-ivy"],"scripts":["angular(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.js"]},{"name":"Svelte","category":"Frontend Frameworks","dom":["[class*='svelte-']","#svelte"],"js":["__svelte"],"probes":["svelte-runtime"]},{"name":"SvelteKit","category":"Frontend Frameworks","headers":{"x-sveltekit-page":".+"},"url":["/_app/immutable/"],"dom":["[data-sveltekit-preload-data]","[data-sveltekit-hydrate]"],"scripts":["/_app/immutable/"],"inlineScripts":["__sveltekit_"],"meta":{"generator":"SvelteKit"},"implies":["Svelte"]},{"name":"Astro","category":"Frontend Frameworks","dom":["astro-island","astro-slot","astro-dev-toolbar","[data-astro-cid]"],"url":["/_astro/"],"scripts":["/_astro/"],"meta":{"generator":"^Astro\\\\s*v?([\\\\d.]+)?"}},{"name":"Remix","category":"Frontend Frameworks","js":["__remixContext","__remixManifest","__remixRouteModules"],"inlineScripts":["window\\\\.__remixContext"],"implies":["React"]},{"name":"SolidJS","category":"Frontend Frameworks","js":["_$HY"],"probes":["solid-runtime"]},{"name":"Preact","category":"Frontend Frameworks","probes":["preact-vnode"],"scripts":["preact(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min|\\\\.umd|\\\\.module)?\\\\.js"]},{"name":"Qwik","category":"Frontend Frameworks","dom":["[q\\\\:container]","[q\\\\:version]"],"probes":["qwik-container"]},{"name":"Gatsby","category":"Frontend Frameworks","dom":["#___gatsby","#gatsby-focus-wrapper"],"js":["___gatsby","___loader"],"meta":{"generator":"^Gatsby(?:\\\\s+([\\\\d.]+))?"},"implies":["React"]},{"name":"Alpine.js","category":"Frontend Frameworks","dom":["[x-data]","[x-init]","[x-cloak]"],"js":["Alpine"],"scripts":["alpinejs(?:@(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"HTMX","category":"Frontend Frameworks","dom":["[hx-get]","[hx-post]","[hx-target]","[hx-swap]","[data-hx-get]","[data-hx-post]"],"js":["htmx"],"scripts":["htmx\\\\.org(?:@(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?","htmx(?:\\\\.min)?\\\\.js"]},{"name":"Lit","category":"Frontend Frameworks","js":["litElementVersions","litHtmlVersions","reactiveElementVersions"]},{"name":"Ember.js","category":"Frontend Frameworks","dom":[".ember-view",".ember-application"],"js":["Ember"],"meta":{"ember-cli-head-start":".*"}},{"name":"Polymer","category":"Frontend Frameworks","dom":["dom-module","iron-icon","polymer-element","ytd-app","yt-icon"],"js":["Polymer","ytcfg"],"scripts":["polymer(?:\\\\.min)?\\\\.js","desktop_polymer"],"inlineScripts":["window\\\\.Polymer\\\\s*=","ytInitialData"]},{"name":"Vite","category":"Build Tools & Bundlers","dom":["script[src*='/@vite/client']"],"js":["__vite_plugin_react_preamble_installed__"],"probes":["vite-bundle"]},{"name":"Webpack","category":"Build Tools & Bundlers","probes":["webpack-chunk"]},{"name":"Turbopack","category":"Build Tools & Bundlers","js":["TURBOPACK"],"probes":["turbopack-chunk"]},{"name":"Parcel","category":"Build Tools & Bundlers","probes":["parcel-bundle"]},{"name":"Tailwind CSS","category":"UI Libraries & CSS","dom":["[class*='tw-']"],"cssVars":["--tw-ring-offset-shadow","--tw-border-spacing-x","--tw-translate-x","--tw-gradient-from","--tw-shadow"],"probes":["tailwind-jit"],"scripts":["cdn\\\\.tailwindcss\\\\.com(?:/(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"],"stylesheets":["tailwind(?:css)?(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.css"]},{"name":"shadcn/ui","category":"UI Libraries & CSS","dom":["[data-slot='button']","[data-slot='card']","[data-slot='dialog-content']","[data-slot='dropdown-menu-trigger']"],"probes":["shadcn-ui"],"implies":["Tailwind CSS","Radix UI"]},{"name":"Radix UI","category":"UI Libraries & CSS","dom":["[data-radix-popper-content-wrapper]","[data-radix-collection-item]","[data-radix-scroll-area-viewport]","[data-radix-focus-guard]"],"cssVars":["--radix-popper-transform-origin","--radix-dropdown-menu-content-transform-origin","--radix-accordion-content-height","--radix-collapsible-content-height"],"probes":["radix-ui"]},{"name":"Headless UI","category":"UI Libraries & CSS","dom":["[id^='headlessui-']","[data-headlessui-state]"]},{"name":"Bootstrap","category":"UI Libraries & CSS","dom":["[data-bs-toggle]","[data-bs-target]",".navbar-toggler"],"cssVars":["--bs-blue","--bs-primary","--bs-body-font-family","--bs-gutter-x"],"js":["bootstrap"],"scripts":["bootstrap(?:\\\\.bundle)?(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.js"],"stylesheets":["bootstrap(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.css"]},{"name":"Material UI (MUI)","category":"UI Libraries & CSS","dom":[".MuiButton-root",".MuiBox-root",".MuiTypography-root",".MuiPaper-root",".MuiSvgIcon-root","[data-mui-color-scheme]"],"cssVars":["--mui-palette-primary-main","--mui-shape-borderRadius"],"implies":["React"]},{"name":"Ant Design","category":"UI Libraries & CSS","dom":[".ant-btn",".ant-layout",".ant-form",".ant-modal",".ant-ConfigProvider"],"cssVars":["--ant-primary-color","--ant-color-primary"],"stylesheets":["antd(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.css"]},{"name":"Chakra UI","category":"UI Libraries & CSS","dom":["[class*='chakra-']","[data-chakra-component]"],"cssVars":["--chakra-colors-transparent","--chakra-colors-whiteAlpha-50","--chakra-ring-offset-shadow"],"implies":["React"]},{"name":"Mantine","category":"UI Libraries & CSS","dom":["[data-mantine-color-scheme]","[class*='mantine-']"],"cssVars":["--mantine-color-body","--mantine-font-family","--mantine-scale"],"implies":["React"]},{"name":"DaisyUI","category":"UI Libraries & CSS","cssVars":["--rounded-box","--rounded-btn","--animation-btn","--btn-focus-scale"],"implies":["Tailwind CSS"]},{"name":"Element Plus","category":"UI Libraries & CSS","dom":[".el-button",".el-input",".el-dialog",".el-popper"],"cssVars":["--el-color-primary","--el-font-size-base"],"implies":["Vue.js"]},{"name":"Vuetify","category":"UI Libraries & CSS","dom":[".v-application",".v-btn",".v-card"],"cssVars":["--v-theme-primary","--v-theme-surface"],"implies":["Vue.js"]},{"name":"Styled Components","category":"UI Libraries & CSS","dom":["style[data-styled]","style[data-styled-version]"]},{"name":"Emotion","category":"UI Libraries & CSS","dom":["style[data-emotion]"]},{"name":"Lucide Icons","category":"UI Libraries & CSS","dom":["svg.lucide","[class*='lucide-']","[data-lucide]"],"scripts":["lucide(?:@(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"Font Awesome","category":"UI Libraries & CSS","dom":["i.fa-solid","i.fa-regular","i.fa-brands","svg.svg-inline--fa"],"cssVars":["--fa-style-family","--fa-font-solid"],"scripts":["kit\\\\.fontawesome\\\\.com","fontawesome(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"],"stylesheets":["font-?awesome(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"Google Fonts","category":"UI Libraries & CSS","url":["fonts\\\\.googleapis\\\\.com","fonts\\\\.gstatic\\\\.com"],"dom":["link[href*='fonts.googleapis.com']","link[href*='fonts.gstatic.com']"],"stylesheets":["fonts\\\\.googleapis\\\\.com"]},{"name":"jQuery","category":"JavaScript Libraries","js":["jQuery"],"scripts":["jquery[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+)(?:\\\\.slim)?(?:\\\\.min)?\\\\.js","jquery(?:\\\\.slim)?(?:\\\\.min)?\\\\.js(?:\\\\?ver=([\\\\d.]+))?"]},{"name":"Lodash","category":"JavaScript Libraries","js":["_"],"scripts":["lodash(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.core)?(?:\\\\.min)?\\\\.js"]},{"name":"GSAP","category":"JavaScript Libraries","js":["gsap","TweenMax","ScrollTrigger"],"scripts":["gsap(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:/gsap)?(?:\\\\.min)?\\\\.js"]},{"name":"Framer Motion","category":"JavaScript Libraries","dom":["[data-framer-appear-id]","[data-projection-id]"]},{"name":"Three.js","category":"JavaScript Libraries","js":["THREE","__THREE__"],"scripts":["three(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.module)?(?:\\\\.min)?\\\\.js"]},{"name":"Swiper","category":"JavaScript Libraries","dom":[".swiper",".swiper-wrapper",".swiper-slide","swiper-container"],"cssVars":["--swiper-theme-color","--swiper-navigation-size"],"js":["Swiper"],"scripts":["swiper(?:[.-/@](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"Chart.js","category":"JavaScript Libraries","js":["Chart"],"scripts":["chart\\\\.js(?:@(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?","chart(?:\\\\.umd)?(?:\\\\.min)?\\\\.js"]},{"name":"D3.js","category":"JavaScript Libraries","js":["d3"],"scripts":["d3(?:[.-/]v?(\\\\d+(?:\\\\.\\\\d+\\\\.\\\\d+)?))?(?:\\\\.min)?\\\\.js"]},{"name":"ECharts","category":"JavaScript Libraries","dom":["[_echarts_instance_]"],"js":["echarts"],"scripts":["echarts(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.js"]},{"name":"Lottie","category":"JavaScript Libraries","dom":["lottie-player","dotlottie-player"],"js":["lottie","bodymovin"],"scripts":["lottie(?:-player|-web)?(?:@(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"Lenis","category":"JavaScript Libraries","dom":["html.lenis","[data-lenis-prevent]"],"js":["Lenis"]},{"name":"Socket.IO","category":"JavaScript Libraries","url":["/socket\\\\.io/\\\\?EIO="],"js":["io"],"scripts":["socket\\\\.io(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.js"]},{"name":"GraphQL / Apollo","category":"JavaScript Libraries","js":["__APOLLO_CLIENT__","__APOLLO_STATE__","__RELAY_INTERNAL__"],"inlineScripts":["RelayModern|__bbox.*graphql"],"probes":["graphql"]},{"name":"TanStack Query","category":"JavaScript Libraries","js":["__TANSTACK_QUERY_CLIENT__"],"dom":[".tsqd-parent-container"]},{"name":"HLS.js","category":"Media & Streaming","js":["Hls"],"probes":["hls-stream"],"scripts":["hls(?:[.-@](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.light)?(?:\\\\.min)?\\\\.js"]},{"name":"Video.js","category":"Media & Streaming","dom":[".video-js",".vjs-tech"],"js":["videojs"],"scripts":["video(?:[.-](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?(?:\\\\.min)?\\\\.js"],"stylesheets":["video-js(?:\\\\.min)?\\\\.css"]},{"name":"Plyr","category":"Media & Streaming","dom":[".plyr",".plyr__video-wrapper"],"cssVars":["--plyr-color-main"],"js":["Plyr"],"scripts":["plyr(?:[.-/@](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"JW Player","category":"Media & Streaming","dom":[".jwplayer","[id^='jwplayer']"],"js":["jwplayer"],"scripts":["jwpsrv\\\\.com","jwpcdn\\\\.com"]},{"name":"Shaka Player","category":"Media & Streaming","js":["shaka"],"scripts":["shaka-player(?:[.-/](\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"MPEG-DASH","category":"Media & Streaming","js":["dashjs"],"probes":["dash-stream"],"scripts":["dash\\\\.all(?:\\\\.min)?\\\\.js"]},{"name":"WebRTC / MediaStream","category":"Media & Streaming","probes":["webrtc"]},{"name":"Twitch Embed / Player","category":"Media & Streaming","url":["player\\\\.twitch\\\\.tv","embed\\\\.twitch\\\\.tv","twitch\\\\.tv/embed"],"dom":["iframe[src*='player.twitch.tv']","iframe[src*='twitch.tv/embed']"],"js":["Twitch"],"scripts":["embed\\\\.twitch\\\\.tv/embed/v1\\\\.js","player\\\\.twitch\\\\.tv/js/embed/v1\\\\.js"]},{"name":"YouTube Player API","category":"Media & Streaming","url":["youtube\\\\.com/iframe_api","youtube\\\\.com/embed/","youtube-nocookie\\\\.com/embed/"],"dom":["iframe[src*='youtube.com/embed/']","iframe[src*='youtube-nocookie.com/embed/']"],"js":["YT"],"scripts":["youtube\\\\.com/iframe_api","s\\\\.ytimg\\\\.com/yts/jsbin/www-widgetapi"]},{"name":"Kick Player","category":"Media & Streaming","url":["player\\\\.kick\\\\.com"],"dom":["iframe[src*='player.kick.com']"]},{"name":"Mux","category":"Media & Streaming","url":["stream\\\\.mux\\\\.com","image\\\\.mux\\\\.com","inferred\\\\.litix\\\\.io"],"dom":["mux-player","mux-video"]},{"name":"Cloudflare Stream","category":"Media & Streaming","url":["cloudflarestream\\\\.com","videodelivery\\\\.net"],"dom":["stream[src]","iframe[src*='cloudflarestream.com']","iframe[src*='videodelivery.net']"]},{"name":"LiveKit","category":"Media & Streaming","url":["\\\\.livekit\\\\.cloud"],"dom":["[data-lk-theme]"],"js":["LivekitClient"]},{"name":"Google Analytics (GA4)","category":"Analytics & Monitoring","cookies":["^_ga$","^_ga_"],"url":["google-analytics\\\\.com/g/collect","googletagmanager\\\\.com/gtag/js"],"js":["gtag","ga"],"scripts":["googletagmanager\\\\.com/gtag/js","google-analytics\\\\.com/analytics\\\\.js"],"inlineScripts":["gtag\\\\s*\\\\(\\\\s*['\\"]config['\\"]\\\\s*,\\\\s*['\\"](?:G-[A-Z0-9]+|UA-\\\\d+-\\\\d+)['\\"]"]},{"name":"Google Tag Manager","category":"Analytics & Monitoring","url":["googletagmanager\\\\.com/(?:gtm\\\\.js|gtag/js)"],"js":["google_tag_manager","dataLayer"],"scripts":["googletagmanager\\\\.com/(?:gtm\\\\.js|gtag/js)"],"inlineScripts":["GTM-[A-Z0-9]{5,}","window\\\\.dataLayer\\\\s*="]},{"name":"Cloudflare Web Analytics","category":"Analytics & Monitoring","url":["static\\\\.cloudflareinsights\\\\.com/beacon\\\\.min\\\\.js"],"scripts":["static\\\\.cloudflareinsights\\\\.com/beacon\\\\.min\\\\.js"],"js":["__cfQR"]},{"name":"Vercel Analytics","category":"Analytics & Monitoring","url":["/_vercel/insights/","/_vercel/speed-insights/","va\\\\.vercel-scripts\\\\.com"],"scripts":["/_vercel/insights/script\\\\.js","va\\\\.vercel-scripts\\\\.com"]},{"name":"PostHog","category":"Analytics & Monitoring","cookies":["^ph_.*_posthog$"],"url":["\\\\.posthog\\\\.com"],"js":["posthog"],"scripts":["posthog\\\\.com/static/array\\\\.js"]},{"name":"Sentry","category":"Analytics & Monitoring","url":["\\\\.ingest(?:\\\\.[a-z]+)?\\\\.sentry\\\\.io","browser\\\\.sentry-cdn\\\\.com"],"js":["Sentry","__SENTRY__"],"scripts":["browser\\\\.sentry-cdn\\\\.com/(\\\\d+\\\\.\\\\d+\\\\.\\\\d+)/"]},{"name":"Microsoft Clarity","category":"Analytics & Monitoring","cookies":["^_clck$","^_clsk$"],"url":["clarity\\\\.ms/tag/"],"js":["clarity"],"scripts":["clarity\\\\.ms/tag/"]},{"name":"Hotjar","category":"Analytics & Monitoring","cookies":["^_hjSession"],"url":["static\\\\.hotjar\\\\.com"],"js":["hj","_hjSettings"],"scripts":["static\\\\.hotjar\\\\.com"]},{"name":"Plausible Analytics","category":"Analytics & Monitoring","url":["plausible\\\\.io/js/"],"js":["plausible"],"scripts":["plausible\\\\.io/js/"]},{"name":"Umami","category":"Analytics & Monitoring","dom":["script[data-website-id][src*='umami']"],"js":["umami"]},{"name":"Mixpanel","category":"Analytics & Monitoring","cookies":["^mp_.*_mixpanel$"],"url":["cdn\\\\.mxpnl\\\\.com","api(?:-js)?\\\\.mixpanel\\\\.com"],"js":["mixpanel"]},{"name":"Datadog RUM","category":"Analytics & Monitoring","cookies":["^_dd_s$"],"url":["datadoghq-browser-agent\\\\.com","browser-intake-datadoghq\\\\.com"],"js":["DD_RUM"]},{"name":"Supabase","category":"Auth, BaaS & Payments","cookies":["^sb-.*-auth-token"],"url":["\\\\.supabase\\\\.co/","\\\\.supabase\\\\.in/"],"inlineScripts":["\\\\.supabase\\\\.co"]},{"name":"Firebase","category":"Auth, BaaS & Payments","url":["firebaseio\\\\.com","firebase\\\\.googleapis\\\\.com","firestore\\\\.googleapis\\\\.com","identitytoolkit\\\\.googleapis\\\\.com"],"js":["firebase","__FIREBASE_DEFAULTS__"],"scripts":["gstatic\\\\.com/firebasejs/(\\\\d+\\\\.\\\\d+\\\\.\\\\d+)/"]},{"name":"Clerk","category":"Auth, BaaS & Payments","cookies":["^__clerk_","^__client_uat$"],"url":["\\\\.clerk\\\\.accounts\\\\.dev","clerk\\\\.[a-z0-9.-]+/npm/@clerk/clerk-js"],"dom":["[data-clerk-component]",".cl-rootBox"],"js":["Clerk"],"scripts":["@clerk/clerk-js(?:@(\\\\d+\\\\.\\\\d+\\\\.\\\\d+))?"]},{"name":"Auth0","category":"Auth, BaaS & Payments","cookies":["^auth0\\\\.","^a0\\\\.spajs\\\\."],"url":["\\\\.auth0\\\\.com/"],"js":["auth0"]},{"name":"Auth.js / NextAuth","category":"Auth, BaaS & Payments","cookies":["^(?:__Secure-|__Host-)?next-auth\\\\.","^(?:__Secure-|__Host-)?authjs\\\\."],"url":["/api/auth/session"]},{"name":"Stripe","category":"Auth, BaaS & Payments","cookies":["^__stripe_mid$","^__stripe_sid$"],"url":["js\\\\.stripe\\\\.com","hooks\\\\.stripe\\\\.com","m\\\\.stripe\\\\.network"],"dom":["iframe[src*='js.stripe.com']","stripe-pricing-table"],"js":["Stripe"],"scripts":["js\\\\.stripe\\\\.com/v(\\\\d+)/"]},{"name":"PayPal","category":"Auth, BaaS & Payments","url":["paypal\\\\.com/sdk/js","paypalobjects\\\\.com"],"js":["paypal"],"scripts":["paypal\\\\.com/sdk/js"]},{"name":"Paddle","category":"Auth, BaaS & Payments","url":["cdn\\\\.paddle\\\\.com"],"js":["Paddle"],"scripts":["cdn\\\\.paddle\\\\.com"]},{"name":"Intercom","category":"Auth, BaaS & Payments","cookies":["^intercom-id-","^intercom-session-"],"url":["widget\\\\.intercom\\\\.io"],"dom":["#intercom-container"],"js":["Intercom","intercomSettings"]},{"name":"Crisp Chat","category":"Auth, BaaS & Payments","url":["client\\\\.crisp\\\\.chat"],"dom":[".crisp-client"],"js":["$crisp","CRISP_WEBSITE_ID"]},{"name":"WordPress","category":"CMS & E-Commerce","headers":{"link":"rel=\\"https://api\\\\.w\\\\.org/\\"","x-pingback":"/xmlrpc\\\\.php$"},"cookies":["^wp-settings","^wordpress_logged_in"],"url":["/wp-content/","/wp-includes/"],"dom":["link[href*='/wp-content/']","link[rel='https://api.w.org/']"],"scripts":["/wp-includes/js/[^?]+\\\\?ver=([\\\\d.]+)","/wp-content/"],"meta":{"generator":"^WordPress\\\\s*([\\\\d.]+)?"},"implies":["PHP"]},{"name":"WooCommerce","category":"CMS & E-Commerce","cookies":["^woocommerce_"],"dom":["body.woocommerce",".woocommerce-Price-amount"],"url":["/wp-content/plugins/woocommerce/"],"meta":{"generator":"WooCommerce\\\\s*([\\\\d.]+)?"},"implies":["WordPress","PHP"]},{"name":"Elementor","category":"CMS & E-Commerce","dom":["[data-elementor-type]",".elementor-section",".elementor-widget"],"url":["/wp-content/plugins/elementor/"],"js":["elementorFrontend"],"implies":["WordPress"]},{"name":"Shopify","category":"CMS & E-Commerce","headers":{"x-shopid":".+","x-shopify-stage":".+"},"cookies":["^_shopify_s$","^_shopify_y$","^cart_currency$"],"url":["cdn\\\\.shopify\\\\.com"],"js":["Shopify"],"scripts":["cdn\\\\.shopify\\\\.com"]},{"name":"Webflow","category":"CMS & E-Commerce","dom":["html[data-wf-site]","html[data-wf-page]"],"url":["website-files\\\\.com","assets\\\\.website-files\\\\.com"],"js":["Webflow"],"meta":{"generator":"^Webflow$"}},{"name":"Framer","category":"CMS & E-Commerce","dom":["[data-framer-hydrate-v2]","[data-framer-name]","#main[data-framer-hydrate-v2]"],"url":["framerusercontent\\\\.com"],"meta":{"generator":"^Framer"},"implies":["React"]},{"name":"Wix","category":"CMS & E-Commerce","headers":{"x-wix-request-id":".+"},"url":["static\\\\.wixstatic\\\\.com","static\\\\.parastorage\\\\.com"],"dom":["#SITE_CONTAINER"],"meta":{"generator":"Wix\\\\.com"}},{"name":"Squarespace","category":"CMS & E-Commerce","headers":{"x-contextid":".+","server":"Squarespace"},"cookies":["^crumb$"],"url":["static1\\\\.squarespace\\\\.com","images\\\\.squarespace-cdn\\\\.com"],"js":["Static"]},{"name":"Ghost","category":"CMS & E-Commerce","headers":{"x-ghost-cache-status":".+"},"dom":["script[data-ghost]"],"meta":{"generator":"^Ghost\\\\s*([\\\\d.]+)?"},"implies":["Node.js"]},{"name":"Drupal","category":"CMS & E-Commerce","headers":{"x-drupal-cache":".+","x-drupal-dynamic-cache":".+","x-generator":"^Drupal\\\\s*([\\\\d.]+)?"},"dom":["[data-drupal-selector]"],"js":["Drupal"],"meta":{"generator":"^Drupal\\\\s*([\\\\d.]+)?"},"implies":["PHP"]},{"name":"Contentful","category":"CMS & E-Commerce","url":["images\\\\.ctfassets\\\\.net","cdn\\\\.contentful\\\\.com"]},{"name":"Sanity","category":"CMS & E-Commerce","url":["cdn\\\\.sanity\\\\.io"]},{"name":"Node.js","category":"Backend & Runtime","headers":{"x-powered-by":"Express|Next\\\\.js|Nuxt|Fastify|NestJS|Koa"}},{"name":"Express","category":"Backend & Runtime","headers":{"x-powered-by":"^Express$"},"cookies":["^connect\\\\.sid$"],"implies":["Node.js"]},{"name":"PHP","category":"Backend & Runtime","headers":{"x-powered-by":"PHP/?([\\\\d.]+)?","server":"PHP/?([\\\\d.]+)?"},"cookies":["^PHPSESSID$"]},{"name":"Laravel","category":"Backend & Runtime","cookies":["^laravel_session$"],"js":["Livewire"],"dom":["[wire\\\\:id]","[wire\\\\:snapshot]"],"implies":["PHP"]},{"name":"Python","category":"Backend & Runtime","headers":{"server":"Python/?([\\\\d.]+)?|WSGIServer/?([\\\\d.]+)?|Werkzeug/?([\\\\d.]+)?|gunicorn/?([\\\\d.]+)?|uvicorn"}},{"name":"Django","category":"Backend & Runtime","cookies":["^csrftoken$","^django_language$"],"dom":["input[name='csrfmiddlewaretoken']"],"implies":["Python"]},{"name":"Gunicorn / Uvicorn","category":"Backend & Runtime","headers":{"server":"(?:gunicorn|uvicorn)(?:/([\\\\d.]+))?"},"implies":["Python"]},{"name":"ASP.NET","category":"Backend & Runtime","headers":{"x-aspnet-version":"^([\\\\d.]+)","x-aspnetmvc-version":"^([\\\\d.]+)","x-powered-by":"ASP\\\\.NET"},"cookies":["^ASP\\\\.NET_SessionId$","^\\\\.AspNetCore\\\\."],"dom":["input[name='__VIEWSTATE']","input[name='__RequestVerificationToken']"]},{"name":"Java / Servlet","category":"Backend & Runtime","headers":{"x-powered-by":"(?:Servlet|JSP|Spring)/?([\\\\d.]+)?"},"cookies":["^JSESSIONID$"]},{"name":"Ruby on Rails","category":"Backend & Runtime","headers":{"x-powered-by":"Phusion Passenger\\\\s*([\\\\d.]+)?","x-runtime":"^\\\\d+\\\\.\\\\d+$"},"cookies":["^_rails_session$"],"meta":{"csrf-param":"^authenticity_token$"}},{"name":"Elixir / Phoenix","category":"Backend & Runtime","dom":["[data-phx-main]","[data-phx-session]"],"js":["liveSocket"]},{"name":"Cloudflare","category":"Web Servers & CDN","headers":{"cf-ray":".+","cf-cache-status":".+","server":"^cloudflare$"},"cookies":["^__cf_bm$","^cf_clearance$","^_cfuvid$"],"url":["/cdn-cgi/"]},{"name":"Vercel","category":"Web Servers & CDN","headers":{"server":"^Vercel$","x-vercel-id":".+","x-vercel-cache":".+"}},{"name":"Netlify","category":"Web Servers & CDN","headers":{"server":"^Netlify$","x-nf-request-id":".+"}},{"name":"Amazon CloudFront","category":"Web Servers & CDN","headers":{"via":"CloudFront","x-amz-cf-id":".+","x-amz-cf-pop":".+"}},{"name":"Amazon S3","category":"Web Servers & CDN","headers":{"server":"^AmazonS3$","x-amz-request-id":".+"},"url":["\\\\.s3(?:[.-][a-z0-9-]+)?\\\\.amazonaws\\\\.com"]},{"name":"Fastly","category":"Web Servers & CDN","headers":{"x-served-by":"cache-","x-fastly-request-id":".+","via":"varnish"}},{"name":"Akamai","category":"Web Servers & CDN","headers":{"x-akamai-transformed":".+","server":"AkamaiGHost"},"cookies":["^ak_bmsc$","^bm_sz$"]},{"name":"BunnyCDN","category":"Web Servers & CDN","headers":{"server":"^BunnyCDN","cdn-pullzone":".+"},"url":["\\\\.b-cdn\\\\.net/"]},{"name":"GitHub Pages","category":"Web Servers & CDN","headers":{"server":"^GitHub\\\\.com$","x-github-request-id":".+"}},{"name":"Fly.io","category":"Web Servers & CDN","headers":{"fly-request-id":".+","server":"^Fly/"}},{"name":"Render","category":"Web Servers & CDN","headers":{"x-render-origin-server":".+"}},{"name":"Railway","category":"Web Servers & CDN","headers":{"server":"^railway","x-railway-edge":".+"}},{"name":"Nginx","category":"Web Servers & CDN","headers":{"server":"nginx(?:/([\\\\d.]+))?"}},{"name":"OpenResty","category":"Web Servers & CDN","headers":{"server":"openresty(?:/([\\\\d.]+))?"},"implies":["Nginx"]},{"name":"Apache","category":"Web Servers & CDN","headers":{"server":"Apache(?:/([\\\\d.]+))?"}},{"name":"LiteSpeed","category":"Web Servers & CDN","headers":{"server":"^LiteSpeed$","x-litespeed-cache":".+"}},{"name":"Caddy","category":"Web Servers & CDN","headers":{"server":"^Caddy$"}},{"name":"Envoy","category":"Web Servers & CDN","headers":{"server":"^istio-envoy$|^envoy$","x-envoy-upstream-service-time":".+"}},{"name":"Microsoft IIS","category":"Web Servers & CDN","headers":{"server":"Microsoft-IIS(?:/([\\\\d.]+))?"}},{"name":"Google Web Server (ESF)","category":"Web Servers & CDN","headers":{"server":"^(?:ESF|gws|sffe|GSE)$"}},{"name":"HTTP/3 (QUIC)","category":"Security & Protocols","headers":{"alt-svc":"\\\\bh3(?:-[a-z0-9]+)?="},"probes":["http3"]},{"name":"HTTP/2","category":"Security & Protocols","probes":["http2"]},{"name":"HSTS","category":"Security & Protocols","headers":{"strict-transport-security":"max-age=\\\\d+"}},{"name":"Content Security Policy","category":"Security & Protocols","headers":{"content-security-policy":".+"},"meta":{"content-security-policy":".+"}},{"name":"PWA / Service Worker","category":"Security & Protocols","dom":["link[rel='manifest']"],"probes":["service-worker"]},{"name":"WebAssembly","category":"Security & Protocols","probes":["wasm"]},{"name":"Cloudflare Turnstile","category":"Security & Protocols","url":["challenges\\\\.cloudflare\\\\.com/turnstile/"],"dom":[".cf-turnstile","iframe[src*='challenges.cloudflare.com']"],"js":["turnstile"]},{"name":"Google reCAPTCHA","category":"Security & Protocols","url":["google\\\\.com/recaptcha/","gstatic\\\\.com/recaptcha/"],"dom":[".g-recaptcha","iframe[src*='google.com/recaptcha']"],"js":["grecaptcha"]},{"name":"hCaptcha","category":"Security & Protocols","url":["js\\\\.hcaptcha\\\\.com","hcaptcha\\\\.com/1/api\\\\.js"],"dom":[".h-captcha","iframe[src*='hcaptcha.com']"],"js":["hcaptcha"]},{"name":"Open Graph","category":"SEO & Metadata","dom":["meta[property^='og:']"],"meta":{"og:title":".+","og:type":".+","og:image":".+","og:url":".+"}},{"name":"Twitter Cards","category":"SEO & Metadata","dom":["meta[name^='twitter:']","meta[property^='twitter:']"],"meta":{"twitter:card":".+","twitter:title":".+"}},{"name":"JSON-LD (Schema.org)","category":"SEO & Metadata","dom":["script[type='application/ld+json']"]},{"name":"RSS / Atom","category":"SEO & Metadata","dom":["link[type='application/rss+xml']","link[type='application/atom+xml']"]}]`),q=new Map(F.map(r=>[r.name,r])),H=Array.from(new Set(F.flatMap(r=>r.dom??[]))),U=Array.from(new Set(F.flatMap(r=>r.js??[]))),J=Array.from(new Set(F.flatMap(r=>r.cssVars??[])));function B(r,e){const t=r.exec(e);if(!t||!t[1])return;const o=t[1].trim();return/^\d+(?:\.\d+)*[a-zA-Z0-9.-]*$/.test(o)?o:void 0}function ee(r,e){if(!e)return r;const t={};for(const[o,s]of Object.entries(r))t[o.toLowerCase()]=[...s];for(const[o,s]of Object.entries(e)){const a=o.toLowerCase();t[a]||(t[a]=[]);for(const i of s)i&&!t[a].includes(i)&&t[a].length<12&&t[a].push(i)}return t}function te(r){const e=r.domData,t=e?.url||r.url||"",o=ee(r.headers,e?.clientHeaders),s=r.extraResourceUrls??[],a=Array.from(new Set([...e?.scripts??[],...s.filter(d=>/\.m?js(?:$|\?)/i.test(d))])),i=e?.inlineScripts??[],n=Array.from(new Set([...e?.stylesheets??[],...s.filter(d=>/\.css(?:$|\?)/i.test(d))])),c=e?.meta??{},l=new Set(e?.matchedDomSelectors??[]),x=new Set([...e?.cssVars??[],...r.extraCssVars??[]]),f={...e?.domVersions??{},...r.extraVersions??{}},g={...e?.globals??{},...r.extraGlobals??{}},y={...e?.detectedProbes??{},...r.extraProbes??{}},w=Array.from(new Set([...r.cookies,...e?.cookies??[]])),S=Array.from(new Set([t,...a,...n,...e?.resourceUrls??[],...s,...r.networkUrls].filter(Boolean))),k=new Map;for(const d of F){let h=0,v=f[d.name];const b=new Set;if(d.headers)for(const[u,p]of Object.entries(d.headers)){const m=o[u.toLowerCase()];if(!m||m.length===0)continue;const E=new RegExp(p,"i");for(const A of m)E.test(A)&&(b.add(`header:${u.toLowerCase()}`),h+=u.toLowerCase()==="via"?65:90,v||(v=B(E,A)))}if(d.cookies)for(const u of d.cookies){const p=new RegExp(u,"i");w.some(m=>p.test(m))&&(b.add("cookie"),h+=85)}if(d.url)for(const u of d.url){const p=new RegExp(u,"i");for(const m of S)if(p.test(m)){b.add("network"),h+=75,v||(v=B(p,m));break}}if(d.dom){let u=0;for(const p of d.dom)l.has(p)&&(u+=1);if(u>0){b.add("dom");const p=d.dom.some(m=>l.has(m)&&(m.includes("react")||m.includes("ng-version")||m.includes("__next")||m.includes("__nuxt")||m.includes("data-v-")||m.includes("astro-")||m.includes("svelte")||m.includes("radix")||m.includes("chakra")||m.includes("mantine")||m.includes("framer")||m.includes("og:")||m.includes("twitter:")||m.includes("ld+json")||m.includes("__VIEWSTATE")));h+=p||u>=2?88:65}}if(d.js)for(const u of d.js){const p=g[u];p&&(b.add(`js:${u}`),h+=95,!v&&typeof p=="string"&&(v=p))}if(d.probes)for(const u of d.probes){const p=y[u];p&&(b.add(`runtime:${u}`),h+=92,!v&&typeof p=="string"&&(v=p))}if(d.scripts)for(const u of d.scripts){const p=new RegExp(u,"i");for(const m of a)if(p.test(m)){b.add("script"),h+=85,v||(v=B(p,m));break}}if(d.inlineScripts)for(const u of d.inlineScripts){const p=new RegExp(u,"i");for(const m of i)if(p.test(m)){b.add("inline-script"),h+=85,v||(v=B(p,m));break}}if(d.stylesheets)for(const u of d.stylesheets){const p=new RegExp(u,"i");for(const m of n)if(p.test(m)){b.add("stylesheet"),h+=80,v||(v=B(p,m));break}}if(d.cssVars){let u=0;for(const p of d.cssVars)x.has(p)&&(u+=1);u>0&&(b.add("css-vars"),h+=u>=2?90:75)}if(d.meta)for(const[u,p]of Object.entries(d.meta)){const m=c[u.toLowerCase()];if(!m)continue;const E=new RegExp(p,"i");E.test(m)&&(b.add(`meta:${u.toLowerCase()}`),h+=95,v||(v=B(E,m)))}if(b.size>0){const u=Math.min(100,h),p=h>=80||b.size>=2?"High":"Medium";k.set(d.name,{name:d.name,category:d.category,...v?{version:v}:{},confidence:p,score:u,signals:Array.from(b)})}}const _=Array.from(k.keys());for(;_.length>0;){const d=_.shift(),h=k.get(d),v=q.get(d);if(!(!v?.implies||!h))for(const b of v.implies){const u=q.get(b);if(!u)continue;const p=k.get(b);p?(p.signals.includes(`implied:${d}`)||p.signals.push(`implied:${d}`),p.score=Math.min(100,Math.max(p.score,85)),p.confidence="High"):(k.set(b,{name:u.name,category:u.category,...f[b]?{version:f[b]}:{},confidence:h.confidence,score:h.confidence==="High"?85:70,signals:[`implied:${d}`]}),_.push(b))}}const C=Array.from(k.values());return C.sort((d,h)=>d.confidence!==h.confidence?d.confidence==="High"?-1:1:h.score!==d.score?h.score-d.score:d.name.localeCompare(h.name)),C}const Y="tct-tech-detector-host",K="__TCT_TECH_DETECTOR_INITIALIZED__",Q="tct_tech_detector_theme",re=["Frontend Frameworks","Build Tools & Bundlers","UI Libraries & CSS","JavaScript Libraries","Media & Streaming","Analytics & Monitoring","Auth, BaaS & Payments","CMS & E-Commerce","Backend & Runtime","Web Servers & CDN","Security & Protocols","SEO & Metadata"],O={"Frontend Frameworks":"#a855f7","Build Tools & Bundlers":"#818cf8","UI Libraries & CSS":"#38bdf8","JavaScript Libraries":"#facc15","Media & Streaming":"#fb7185","Analytics & Monitoring":"#2dd4bf","Auth, BaaS & Payments":"#c084fc","CMS & E-Commerce":"#f472b6","Backend & Runtime":"#34d399","Web Servers & CDN":"#fb923c","Security & Protocols":"#60a5fa","SEO & Metadata":"#a3e635"},oe=`
:host {
  all: initial;
  position: fixed;
  top: 10px;
  right: 14px;
  z-index: 2147483647;
  font-family: 'Inter', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif;
  will-change: transform;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.panel {
  --surface-bg: #15151d;
  --surface-card: #1e1e2a;
  --surface-card-hover: #262636;
  --surface-subtle: #1a1a24;
  --surface-input: #121219;
  --border-color: rgba(255, 255, 255, 0.08);
  --border-strong: rgba(255, 255, 255, 0.14);
  --text-primary: #f4f4f8;
  --text-secondary: #a1a1b5;
  --text-muted: #6e6e84;
  --tab-bar-bg: #1a1a24;
  --tab-active-text: #c084fc;
  --chip-bg: rgba(168, 85, 247, 0.14);
  --chip-border: rgba(168, 85, 247, 0.3);
  --chip-text: #d8b4fe;
  --signal-bg: rgba(255, 255, 255, 0.05);
  --signal-text: #9ca3af;
  --high-bg: rgba(16, 185, 129, 0.14);
  --high-border: rgba(16, 185, 129, 0.32);
  --high-text: #6ee7b7;
  --high-dot: #10b981;
  --med-bg: rgba(245, 158, 11, 0.14);
  --med-border: rgba(245, 158, 11, 0.32);
  --med-text: #fcd34d;
  --med-dot: #f59e0b;
  --shadow: 0 24px 64px rgba(0, 0, 0, 0.62), 0 0 0 1px rgba(168, 85, 247, 0.24);

  width: 448px;
  max-width: calc(100vw - 24px);
  max-height: min(640px, calc(100vh - 28px));
  display: flex;
  flex-direction: column;
  background-color: var(--surface-bg);
  color: var(--text-primary);
  border-radius: 16px;
  box-shadow: var(--shadow);
  overflow: hidden;
  font-size: 13px;
  line-height: 1.4;
  -webkit-font-smoothing: antialiased;
  animation: tctPopIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.panel[data-theme='light'] {
  --surface-bg: #f8f8fc;
  --surface-card: #ffffff;
  --surface-card-hover: #f5f2ff;
  --surface-subtle: #ffffff;
  --surface-input: #f1f1f7;
  --border-color: rgba(17, 24, 39, 0.08);
  --border-strong: rgba(17, 24, 39, 0.14);
  --text-primary: #18181b;
  --text-secondary: #52525b;
  --text-muted: #71717a;
  --tab-bar-bg: #ffffff;
  --tab-active-text: #6d28d9;
  --chip-bg: rgba(124, 58, 237, 0.1);
  --chip-border: rgba(124, 58, 237, 0.24);
  --chip-text: #6d28d9;
  --signal-bg: rgba(17, 24, 39, 0.05);
  --signal-text: #52525b;
  --high-bg: rgba(16, 185, 129, 0.12);
  --high-border: rgba(16, 185, 129, 0.28);
  --high-text: #047857;
  --high-dot: #10b981;
  --med-bg: rgba(245, 158, 11, 0.14);
  --med-border: rgba(245, 158, 11, 0.3);
  --med-text: #b45309;
  --med-dot: #f59e0b;
  --shadow: 0 22px 54px rgba(15, 23, 42, 0.24), 0 0 0 1px rgba(109, 40, 217, 0.18);
}

@keyframes tctPopIn {
  from {
    opacity: 0;
    transform: translate3d(0, -8px, 0) scale(0.975);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0) scale(1);
  }
}

@keyframes tctFadeSlide {
  from {
    opacity: 0;
    transform: translate3d(0, 5px, 0);
  }
  to {
    opacity: 1;
    transform: translate3d(0, 0, 0);
  }
}

@keyframes tctShimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(220%); }
}

@keyframes tctPulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.9; }
}

/* Vibrant Gradient Header Banner */
.header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 15px 16px 13px;
  background:
    radial-gradient(circle at 12% 0%, rgba(216, 180, 254, 0.28), transparent 45%),
    linear-gradient(135deg, #7c3aed 0%, #5b21b6 55%, #3b0764 100%);
  color: #ffffff;
  cursor: grab;
  user-select: none;
}

.header:active {
  cursor: grabbing;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.brand-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.26);
  backdrop-filter: blur(8px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}

.brand-title {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ffffff;
  line-height: 1.15;
}

.site-hostname {
  font-size: 11.5px;
  font-weight: 500;
  color: rgba(243, 232, 255, 0.86);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 195px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 31px;
  height: 31px;
  border-radius: 9px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.92);
  cursor: pointer;
  outline: none;
  transition: background-color 0.15s ease, transform 0.12s ease, border-color 0.15s ease;
}

.icon-btn:focus-visible {
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.65);
}

.icon-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.22);
  border-color: rgba(255, 255, 255, 0.35);
  transform: translateY(-1px);
}

.icon-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.icon-btn:disabled {
  opacity: 0.65;
  cursor: wait;
}

.icon-btn.is-spinning svg {
  animation: tctSpin 0.75s linear infinite;
}

@keyframes tctSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Modern Tab Bar + Smooth Scan Progress Track */
.tabs-wrapper {
  position: relative;
  background-color: var(--tab-bar-bg);
  border-bottom: 1px solid var(--border-color);
}

.tabs {
  display: flex;
  align-items: center;
  padding: 0 12px;
  gap: 4px;
}

.scan-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
}

.scan-progress-track.is-active {
  opacity: 1;
}

.scan-progress-bar {
  width: 48%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, #c084fc, #38bdf8, transparent);
  animation: tctShimmer 1.05s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  will-change: transform;
}

.tab-btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 12px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  cursor: pointer;
  border-radius: 6px 6px 0 0;
  transition: color 0.15s ease;
}

.tab-btn:focus-visible {
  box-shadow: inset 0 0 0 1.5px rgba(168, 85, 247, 0.6);
}

.tab-btn:hover {
  color: var(--text-primary);
}

.tab-btn.is-active {
  color: var(--tab-active-text);
}

.tab-btn.is-active::after {
  content: '';
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: 0;
  height: 2.5px;
  border-radius: 999px 999px 0 0;
  background: linear-gradient(90deg, #a855f7, #6366f1);
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 19px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0;
  background: var(--chip-bg);
  color: var(--chip-text);
  transition: transform 0.18s ease;
}

/* Search Bar */
.search-bar {
  padding: 10px 14px 4px;
  display: none;
  flex-direction: column;
  gap: 8px;
}

.search-bar.is-visible {
  display: flex;
}

.filter-pills {
  display: flex;
  align-items: center;
  gap: 5px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}

.filter-pills::-webkit-scrollbar {
  display: none;
}

.filter-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3.5px 9px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--surface-card);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  outline: none;
  flex-shrink: 0;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.filter-pill:hover {
  border-color: rgba(168, 85, 247, 0.35);
  color: var(--text-primary);
}

.filter-pill:focus-visible {
  box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.45);
}

.filter-pill.is-active {
  background: var(--chip-bg);
  border-color: var(--chip-border);
  color: var(--chip-text);
}

.filter-pill-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex-shrink: 0;
}

.filter-pill-count {
  font-size: 9.5px;
  opacity: 0.72;
}

.search-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 10px;
  color: var(--text-muted);
  pointer-events: none;
  display: flex;
}

.search-input {
  width: 100%;
  padding: 7px 10px 7px 31px;
  border-radius: 9px;
  border: 1px solid var(--border-color);
  background: var(--surface-input);
  color: var(--text-primary);
  font-family: inherit;
  font-size: 12px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.search-input::placeholder {
  color: var(--text-muted);
}

.search-input:focus {
  border-color: rgba(168, 85, 247, 0.55);
  box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.15);
}

/* Main Scrollable Body */
.body-container {
  flex: 1;
  overflow-y: auto;
  padding: 12px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-height: 230px;
  scroll-behavior: smooth;
}

.body-container.is-refreshing {
  opacity: 0.88;
  transition: opacity 0.18s ease;
}

.body-container::-webkit-scrollbar {
  width: 6px;
}

.body-container::-webkit-scrollbar-track {
  background: transparent;
}

.body-container::-webkit-scrollbar-thumb {
  background-color: rgba(168, 85, 247, 0.24);
  border-radius: 999px;
}

.body-container::-webkit-scrollbar-thumb:hover {
  background-color: rgba(168, 85, 247, 0.42);
}

/* Category Groups */
.category-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  animation: tctFadeSlide 0.2s ease both;
}

.category-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 2px 3px;
  border: none;
  background: transparent;
  cursor: pointer;
  outline: none;
  border-radius: 6px;
  font-family: inherit;
  transition: opacity 0.14s ease;
}

.category-header:hover {
  opacity: 0.9;
}

.category-header:focus-visible {
  box-shadow: 0 0 0 1.5px rgba(168, 85, 247, 0.5);
}

.category-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.065em;
  color: var(--text-secondary);
}

.category-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.category-right {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.category-count {
  font-size: 10px;
  font-weight: 700;
  color: var(--text-muted);
  background: var(--signal-bg);
  padding: 0 6px;
  border-radius: 999px;
  line-height: 16px;
}

.category-chevron {
  color: var(--text-muted);
  transition: transform 0.16s ease;
  display: inline-flex;
}

.category-group.is-collapsed .category-chevron {
  transform: rotate(-90deg);
}

.category-group.is-collapsed .category-list {
  display: none;
}

.category-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.tech-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 6px;
  padding: 8px 9px;
  background-color: var(--surface-card);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  cursor: pointer;
  transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.12s ease, box-shadow 0.14s ease;
}

.tech-item:hover {
  background-color: var(--surface-card-hover);
  border-color: rgba(168, 85, 247, 0.42);
  transform: translate3d(0, -1px, 0);
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.12);
}

.tech-item.is-copied {
  border-color: var(--high-border);
  background-color: var(--high-bg);
}

.tech-left {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.tech-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  font-size: 9.5px;
  font-weight: 700;
  color: #ffffff;
  flex-shrink: 0;
  margin-top: 1px;
  letter-spacing: -0.02em;
}

.tech-meta-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 3px;
  flex: 1;
}

.tech-title-row {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  flex-wrap: wrap;
}

.tech-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  line-height: 1.25;
}

.tech-version {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 9px;
  font-weight: 600;
  color: var(--chip-text);
  background-color: var(--chip-bg);
  border: 1px solid var(--chip-border);
  padding: 0 5px;
  border-radius: 999px;
  flex-shrink: 0;
  line-height: 14px;
}

.tech-signals {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
}

.signal-pill {
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.015em;
  color: var(--signal-text);
  background: var(--signal-bg);
  padding: 0.5px 4.5px;
  border-radius: 3.5px;
  line-height: 13px;
}

.confidence-pip {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 4px;
}

.confidence-pip.is-high {
  background-color: var(--high-dot);
  box-shadow: 0 0 6px var(--high-dot);
}

.confidence-pip.is-medium {
  background-color: var(--med-dot);
  box-shadow: 0 0 6px var(--med-dot);
}

/* Breakdown bars in Deep Info */
.breakdown-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 4px;
}

.breakdown-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.breakdown-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--text-secondary);
}

.breakdown-bar-bg {
  height: 5px;
  border-radius: 999px;
  background: var(--signal-bg);
  overflow: hidden;
}

.breakdown-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.info-url-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mini-copy-btn {
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.14s ease, border-color 0.14s ease;
}

.mini-copy-btn:hover {
  color: var(--text-primary);
  border-color: rgba(168, 85, 247, 0.45);
}

/* Deep Scan Skeleton Loader */
.scan-stage-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 2px;
  animation: tctFadeSlide 0.18s ease;
}

.scan-stage-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 13px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.16), rgba(56, 189, 248, 0.08));
  border: 1px solid rgba(168, 85, 247, 0.28);
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2.5px solid rgba(168, 85, 247, 0.25);
  border-top-color: #c084fc;
  border-radius: 50%;
  flex-shrink: 0;
  animation: tctSpin 0.7s linear infinite;
}

.scan-stage-texts {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.scan-stage-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.scan-stage-sub {
  font-size: 11px;
  color: var(--text-secondary);
}

.skeleton-card {
  height: 46px;
  border-radius: 11px;
  background: var(--surface-card);
  border: 1px solid var(--border-color);
  animation: tctPulse 1.2s ease-in-out infinite;
}

/* More Info View */
.info-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: tctFadeSlide 0.18s ease;
}

.info-card {
  background-color: var(--surface-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  padding: 11px 13px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.info-card-label {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.info-card-value {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-primary);
  word-break: break-all;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.stat-tile {
  background-color: var(--surface-card);
  border: 1px solid var(--border-color);
  border-radius: 11px;
  padding: 9px 8px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-num {
  font-size: 16px;
  font-weight: 700;
  color: var(--tab-active-text);
}

.stat-label {
  font-size: 10px;
  color: var(--text-secondary);
}

.privacy-banner {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 13px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(124, 58, 237, 0.14), rgba(99, 102, 241, 0.08));
  border: 1px solid rgba(168, 85, 247, 0.28);
}

.privacy-title {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 2px;
}

.privacy-desc {
  font-size: 11.5px;
  color: var(--text-secondary);
  line-height: 1.45;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 32px 20px;
  gap: 10px;
  animation: tctFadeSlide 0.2s ease;
}

.empty-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border-radius: 13px;
  background: var(--chip-bg);
  border: 1px solid var(--chip-border);
  color: var(--tab-active-text);
}

.empty-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
}

.empty-subtitle {
  font-size: 12px;
  color: var(--text-secondary);
  max-width: 275px;
}

.empty-actions {
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.reload-cta {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 15px;
  border-radius: 9px;
  border: none;
  background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
  color: #ffffff;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(124, 58, 237, 0.35);
  transition: filter 0.15s ease, transform 0.12s ease;
}

.reload-cta:hover {
  filter: brightness(1.1);
  transform: translateY(-1px);
}

/* Footer */
.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 16px;
  border-top: 1px solid var(--border-color);
  background-color: var(--surface-subtle);
}

.footer-meta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: var(--text-secondary);
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 6px #10b981;
  flex-shrink: 0;
}

.live-dot.is-scanning {
  background: #c084fc;
  box-shadow: 0 0 8px #c084fc;
  animation: tctPulse 0.8s ease-in-out infinite;
}

.footer-actions {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

.secondary-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--border-strong);
  background: var(--surface-card);
  color: var(--text-primary);
  font-size: 11.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.secondary-btn:hover:not(:disabled) {
  background: var(--surface-card-hover);
  border-color: rgba(168, 85, 247, 0.45);
}

.secondary-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.export-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid rgba(168, 85, 247, 0.45);
  background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(124, 58, 237, 0.28);
  transition: filter 0.15s ease, transform 0.1s ease, opacity 0.15s ease;
}

.export-btn:hover:not(:disabled) {
  filter: brightness(1.1);
}

.export-btn:active:not(:disabled) {
  transform: scale(0.97);
}

.export-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  box-shadow: none;
}
`;let j=null,D;function X(){const r=window.trustedTypes;if(!r)return null;if(D===void 0&&(D=null,r.createPolicy))try{D=r.createPolicy("tct-tech-detector-probe",{createScriptURL:e=>e,createHTML:e=>e})}catch{D=null}return D??(r.defaultPolicy?.createScriptURL?r.defaultPolicy:null)}function L(r,e){try{r.innerHTML=e;return}catch{}const t=X();if(t?.createHTML)try{r.innerHTML=t.createHTML(e);return}catch{}r.textContent=e.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim()}async function ae(r){if(!r.startsWith("http://")&&!r.startsWith("https://"))return{};if(j&&j.url===r)return j.headers;const e={},t=async s=>{const a=new AbortController,i=window.setTimeout(()=>a.abort(),2400);try{const n=await window.fetch(r,{method:s,cache:"no-store",credentials:"same-origin",redirect:"follow",signal:a.signal});return n.headers.forEach((c,l)=>{const x=l.toLowerCase().trim(),f=c.trim();!x||!f||(e[x]||(e[x]=[]),e[x].includes(f)||e[x].push(f))}),s==="GET"&&n.body&&n.body.cancel().catch(()=>{}),n.status!==405&&n.status!==501&&Object.keys(e).length>0}catch{return!1}finally{window.clearTimeout(i)}};return!await t("HEAD")&&Object.keys(e).length===0&&await t("GET"),Object.keys(e).length>0&&(j={url:r,headers:e}),e}async function se(r,e){const t={globals:{},probes:{},versions:{},cssVars:[],resourceUrls:[],domNodesScanned:0};return typeof chrome>"u"||!chrome.runtime?.getURL?t:new Promise(o=>{const s=`__TCT_PROBE_${Math.random().toString(36).slice(2)}__`;let a=!1;const i=c=>{a||(a=!0,window.removeEventListener(s,n),o(c))},n=c=>{try{const l=c.detail;if(typeof l=="string"){i(JSON.parse(l));return}}catch{}i(t)};window.addEventListener(s,n,{once:!0});try{const c=document.createElement("script"),l=chrome.runtime.getURL("assets/page-probe.js"),x=window.trustedTypes;if(x){let f=null;const g=X();try{g?.createScriptURL?f=g.createScriptURL(l):x.defaultPolicy?.createScriptURL&&(f=x.defaultPolicy.createScriptURL(l))}catch{f=null}if(f)c.src=f;else{i(t);return}}else c.src=l;c.setAttribute("data-tct-event",s),c.setAttribute("data-tct-globals",JSON.stringify(r)),c.setAttribute("data-tct-cssvars",JSON.stringify(e)),c.onload=()=>{c.remove(),window.setTimeout(()=>i(t),120)},c.onerror=()=>{c.remove(),i(t)},(document.head||document.documentElement).appendChild(c)}catch{i(t)}window.setTimeout(()=>i(t),1200)})}function ne(){const r=new Set;return document.querySelectorAll("script[src]").forEach(e=>{const t=e.src||e.getAttribute("src");t&&r.add(t)}),document.querySelectorAll('link[rel="modulepreload"][href], link[rel="preload"][as="script"][href]').forEach(e=>{const t=e.href||e.getAttribute("href");t&&r.add(t)}),Array.from(r).slice(0,300)}function ie(){const r=[],e=document.querySelectorAll("script:not([src])"),t=e.length,o=Math.min(t,100);for(let s=0;s<t&&r.length<o;s+=1){if(t>100&&s>=60&&s<t-40)continue;const a=e[s].textContent?.trim();a&&a.length>4&&r.push(a.slice(0,4e3))}return r}function ce(){const r=new Set;return document.querySelectorAll('link[rel~="stylesheet"][href], link[rel="preload"][as="style"][href]').forEach(e=>{const t=e.href||e.getAttribute("href");t&&r.add(t)}),Array.from(r).slice(0,150)}function le(){const r=new Set,e={};try{const s=performance.getEntriesByType("navigation");if(s.length>0){const i=s[0].nextHopProtocol?.toLowerCase()??"";i.startsWith("h3")||i.includes("quic")?e.http3=!0:i==="h2"&&(e.http2=!0)}const a=performance.getEntriesByType("resource");for(let i=0;i<a.length;i+=1){const n=a[i].name;n&&(r.size<600&&r.add(n),/\.m3u8(?:$|\?)/i.test(n)&&(e["hls-stream"]=!0),/\.mpd(?:$|\?)/i.test(n)&&(e["dash-stream"]=!0),/\.wasm(?:$|\?)/i.test(n)&&(e.wasm=!0),/\/graphql(?:$|\?|\/)/i.test(n)&&(e.graphql=!0))}navigator.serviceWorker?.controller&&(e["service-worker"]=!0),typeof window.RTCPeerConnection=="function"&&document.querySelector('video[autoplay], video[playsinline], [data-lk-theme], [class*="webrtc"]')&&(e.webrtc=!0)}catch{}document.querySelectorAll("iframe[src]").forEach(s=>{s.src&&r.size<350&&r.add(s.src)}),document.querySelectorAll("video[src], source[src]").forEach(s=>{const a=s.getAttribute("src");a&&r.size<350&&r.add(a)});const t=document.querySelector('link[rel="modulepreload"][href]')!==null,o=document.querySelector('script[type="module"][src*="/assets/"]')!==null||document.querySelector('link[rel="stylesheet"][href*="/assets/"]')!==null;return t&&o&&(e["vite-bundle"]=!0),{urls:Array.from(r),probes:e}}function de(r){const e=new Set,t={};try{const o=document.documentElement?getComputedStyle(document.documentElement):null,s=document.body?getComputedStyle(document.body):null,a=l=>!!(o?.getPropertyValue(l).trim()||s?.getPropertyValue(l).trim());for(const l of r)a(l)&&e.add(l);const i=["--background","--foreground","--primary","--muted-foreground","--radius","--ring"];let n=0;for(const l of i)a(l)&&(n+=1);n>=5&&(t["shadcn-ui"]=!0);const c=Array.from(document.styleSheets).slice(0,40);for(const l of c)try{const x=l.cssRules,f=Math.min(x.length,400);for(let g=0;g<f;g+=1){const y=x[g].cssText;if(y){y.includes("--tw-")&&(t["tailwind-jit"]=!0),y.includes("--radix-")&&(t["radix-ui"]=!0);for(const w of r)!e.has(w)&&y.includes(w)&&e.add(w)}}}catch{}}catch{}return{cssVars:Array.from(e),probes:t}}function pe(){const r={};return document.querySelectorAll("meta").forEach(e=>{const t=(e.getAttribute("name")||e.getAttribute("property")||e.getAttribute("http-equiv")||"").trim().toLowerCase(),o=(e.getAttribute("content")||"").trim();t&&o&&(r[t]=o)}),r}function me(){const r=document.cookie;if(!r)return[];const e=new Set;return r.split(";").forEach(t=>{const o=t.indexOf("="),s=(o>=0?t.slice(0,o):t).trim();s&&e.add(s)}),Array.from(e)}function he(){const r=new Set,e={},t={},o=document.documentElement||document.body;if(!o)return{specialMatches:[],versions:e,probes:t,scannedCount:0};const s=o.getElementsByTagName("*"),a=s.length>2e3?Math.max(1,Math.floor(s.length/2e3)):1;let i=0;const n=new Set,c=[["flex",/^(?:inline-)?flex$|^items-(?:center|start|end|stretch)$/],["justify",/^justify-(?:between|center|start|end)$/],["space",/^(?:p|px|py|m|mx|my|gap)-\d+$/],["round",/^rounded(?:-(?:sm|md|lg|xl|2xl|full))?$/],["text",/^text-(?:xs|sm|base|lg|xl|2xl)$|^font-(?:medium|semibold|bold)$/],["color",/^(?:bg|text|border)-(?:slate|gray|zinc|neutral|red|blue|indigo|violet|purple|emerald|white|black)(?:-\d{2,3})?$/]];for(let l=0;l<s.length;l+=a){i+=1;const x=s[l],f=x.attributes;for(let g=0;g<f.length;g+=1){const y=f[g].name;if(y.startsWith("data-v-"))r.add("[data-v-]");else if(y.startsWith("data-astro-cid"))r.add("[data-astro-cid]");else if(y.startsWith("_nghost-")||y.startsWith("_ngcontent-"))r.add("[_ngcontent-ng-c]");else if(y.startsWith("data-radix-"))t["radix-ui"]=!0;else if(y==="ng-version"){const w=f[g].value.trim();r.add("[ng-version]"),w&&(e.Angular=w)}else y==="q:container"?(r.add("[q\\:container]"),t["qwik-container"]=!0):y==="q:version"&&f[g].value.trim()?(r.add("[q\\:version]"),e.Qwik=f[g].value.trim()):(y==="wire:id"||y==="wire:snapshot")&&r.add("[wire\\:id]")}if(n.size<5&&typeof x.className=="string"&&x.className.length>0){const g=x.className.split(/\s+/);for(let y=0;y<g.length&&y<20;y+=1)for(let w=0;w<c.length;w+=1)!n.has(c[w][0])&&c[w][1].test(g[y])&&n.add(c[w][0])}}return n.size>=5&&(t["tailwind-jit"]=!0),{specialMatches:Array.from(r),versions:e,probes:t,scannedCount:i}}function ue(r){const{specialMatches:e,versions:t,probes:o,scannedCount:s}=he(),a=new Set(e),i={...t};for(const n of r)if(!a.has(n)&&!(n==="[data-v-]"||n==="[data-astro-cid]"||n==="[_ngcontent-ng-c]"))try{const c=document.querySelector(n);if(c){if(a.add(n),n==="[ng-version]"&&!i.Angular){const l=c.getAttribute("ng-version")?.trim();l&&(i.Angular=l)}if(n==="style[data-styled-version]"){const l=c.getAttribute("data-styled-version")?.trim();l&&(i["Styled Components"]=l)}}}catch{}return{matchedDomSelectors:Array.from(a),domVersions:i,detectedProbes:o,domNodesScanned:s}}function W(r=H){const{matchedDomSelectors:e,domVersions:t,detectedProbes:o,domNodesScanned:s}=ue(r),{urls:a,probes:i}=le(),{cssVars:n,probes:c}=de(J);return{url:window.location.href,scripts:ne(),inlineScripts:ie(),stylesheets:ce(),resourceUrls:a,cssVars:n,meta:pe(),cookies:me(),globals:{},matchedDomSelectors:e,domVersions:t,detectedProbes:{...o,...i,...c},domNodesScanned:s}}async function $(r=H,e=U){const t=W(r),[o,s]=await Promise.all([ae(t.url),se(e,J)]);return{...t,cssVars:Array.from(new Set([...t.cssVars,...s.cssVars])),resourceUrls:Array.from(new Set([...t.resourceUrls,...s.resourceUrls])).slice(0,350),globals:{...t.globals,...s.globals},domVersions:{...t.domVersions,...s.versions},detectedProbes:{...t.detectedProbes,...s.probes},clientHeaders:Object.keys(o).length>0?o:void 0,domNodesScanned:Math.max(t.domNodesScanned??0,s.domNodesScanned)}}function V(r,e){const t=te({url:r.url,headers:r.clientHeaders??{},cookies:r.cookies,networkUrls:r.resourceUrls,domData:r});return{tabId:-1,url:r.url,scannedAt:new Date().toISOString(),technologies:t,telemetry:{headersCount:Object.keys(r.clientHeaders??{}).length,scriptsCount:r.scripts.length,stylesheetsCount:r.stylesheets.length,resourcesCount:r.resourceUrls.length,cookiesCount:r.cookies.length,globalsCount:Object.keys(r.globals).length+Object.keys(r.detectedProbes).length,domNodesScanned:r.domNodesScanned??0,scanDurationMs:Math.max(1,Math.round(e)),deepMode:!0}}}async function P(r,e=2600){if(!(typeof chrome>"u"||!chrome.runtime?.sendMessage))return new Promise(t=>{let o=!1;const s=window.setTimeout(()=>{o||(o=!0,t(void 0))},e);try{chrome.runtime.sendMessage(r).then(a=>{o||(o=!0,window.clearTimeout(s),t(a))}).catch(()=>{o||(o=!0,window.clearTimeout(s),t(void 0))})}catch{o||(o=!0,window.clearTimeout(s),t(void 0))}})}function N(r){try{return new URL(r).hostname||r}catch{return r||"Unknown page"}}function ge(r){return r.startsWith("header:")?"Header":r.startsWith("js:")?"JS Global":r.startsWith("runtime:")?"Deep Runtime":r.startsWith("meta:")?"Meta":r.startsWith("implied:")?"Stack Link":r==="dom"?"DOM":r==="script"?"Script":r==="inline-script"?"Inline JS":r==="stylesheet"?"CSS":r==="css-vars"?"CSS Tokens":r==="cookie"?"Cookie":r==="network"?"Network":r}function Z(r){const e=new Set;for(const t of r)if(e.add(ge(t)),e.size>=3)break;return Array.from(e)}function z(r){const e=new Map;for(const t of re){const o=r.filter(s=>s.category===t);o.length>0&&e.set(t,o)}return e}function fe(r){const e=r.replace(/[^a-zA-Z0-9\s]/g,"").trim(),t=e.split(/\s+/).filter(Boolean);return t.length>=2?(t[0][0]+t[1][0]).toUpperCase():e.slice(0,2).toUpperCase()||"TS"}function ye(){try{return window.localStorage.getItem(Q)==="light"?"light":"dark"}catch{return"dark"}}function be(r){try{window.localStorage.setItem(Q,r)}catch{}}class xe{constructor(){this.host=null,this.panelEl=null,this.bodyContainer=null,this.siteHostnameEl=null,this.tabCountEl=null,this.progressTrackEl=null,this.searchBarEl=null,this.searchInputEl=null,this.filterPillsEl=null,this.footerStatusTextEl=null,this.liveDotEl=null,this.techTabBtn=null,this.infoTabBtn=null,this.themeBtn=null,this.refreshBtn=null,this.copyBtn=null,this.copyBtnLabel=null,this.exportBtn=null,this.exportBtnLabel=null,this.currentAnalysis=null,this.ruleSelectors=[...H],this.ruleGlobals=[...U],this.searchQuery="",this.activeCategory="all",this.collapsedCategories=new Set,this.activeTab="technologies",this.theme=ye(),this.isOpen=!1,this.isScanning=!1,this.lastKnownHref=window.location.href,this.routePollTimer=null,this.cleanupDragListeners=null,this.onKeyDownBound=e=>{e.key==="Escape"&&this.isOpen&&this.close()}}applyBackgroundUpdate(e){if(!this.isOpen)return;const t=this.currentAnalysis?.technologies.length??-1;(e.technologies.length>=t||this.currentAnalysis?.url!==e.url)&&(this.currentAnalysis=e,this.updateHeaderAndFooter(e),this.renderCurrentView())}toggle(){this.isOpen?this.close():this.open()}open(){if(!this.isOpen){this.isOpen=!0,this.lastKnownHref=window.location.href;try{this.mount()}catch{this.isOpen=!1;return}this.notifyState(!0),window.addEventListener("keydown",this.onKeyDownBound),this.startSpaRouteWatcher(),this.hydrateThenDeepScan()}}close(){this.isOpen&&(this.isOpen=!1,window.removeEventListener("keydown",this.onKeyDownBound),this.stopSpaRouteWatcher(),this.cleanupDragListeners&&(this.cleanupDragListeners(),this.cleanupDragListeners=null),this.host&&(this.host.remove(),this.host=null),this.notifyState(!1))}startSpaRouteWatcher(){this.stopSpaRouteWatcher(),this.routePollTimer=window.setInterval(()=>{this.isOpen&&window.location.href!==this.lastKnownHref&&(this.lastKnownHref=window.location.href,j=null,this.siteHostnameEl&&(this.siteHostnameEl.textContent=N(this.lastKnownHref)),this.runScan({deep:!0,forceVisualFeedback:!1}))},1200)}stopSpaRouteWatcher(){this.routePollTimer!==null&&(window.clearInterval(this.routePollTimer),this.routePollTimer=null)}notifyState(e){P({type:"TCT_SET_STATE",open:e},800)}getThemeIconSvg(e){return e==="dark"?'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>':'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>'}mount(){const e=document.getElementById(Y);e&&e.remove();const t=document.createElement("div");t.id=Y;const o=t.attachShadow({mode:"open"}),s=document.createElement("style");s.textContent=oe;const a=document.createElement("div");a.className="panel",a.setAttribute("data-theme",this.theme),L(a,`
      <header class="header" id="tct-drag-handle">
        <div class="brand">
          <div class="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="tctDiamondGrad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#F5D0FE" />
                  <stop offset="100%" stop-color="#C084FC" />
                </linearGradient>
              </defs>
              <path d="M12 2L22 12L12 22L2 12L12 2Z" fill="url(#tctDiamondGrad)" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round" />
              <path d="M12 6.5L17.5 12L12 17.5L6.5 12L12 6.5Z" fill="#FFFFFF" fill-opacity="0.32" />
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-title">TCT-Tech-Detector <span style="font-size:10px;font-weight:600;opacity:0.78;background:rgba(255,255,255,0.16);padding:1px 6px;border-radius:999px;vertical-align:middle;margin-left:3px;">v2.1</span></span>
            <span id="site-hostname" class="site-hostname"></span>
          </div>
        </div>
        <div class="header-actions">
          <button id="theme-btn" class="icon-btn" type="button" title="Toggle Dark / Light mode" aria-label="Toggle theme">
            ${this.getThemeIconSvg(this.theme)}
          </button>
          <button id="refresh-btn" class="icon-btn" type="button" title="Run Deep Scan" aria-label="Deep Scan">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
          </button>
          <button id="close-btn" class="icon-btn" type="button" title="Close (Esc)" aria-label="Close">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      </header>

      <div class="tabs-wrapper">
        <nav class="tabs" role="tablist">
          <button id="tab-technologies" class="tab-btn is-active" type="button" role="tab" aria-selected="true">
            <span>Technologies</span>
            <span id="tab-count" class="tab-count">0</span>
          </button>
          <button id="tab-info" class="tab-btn" type="button" role="tab" aria-selected="false">
            <span>Deep Info</span>
          </button>
        </nav>
        <div id="scan-progress-track" class="scan-progress-track" aria-hidden="true">
          <div class="scan-progress-bar"></div>
        </div>
      </div>

      <div id="search-bar" class="search-bar">
        <div class="search-input-wrap">
          <span class="search-icon" aria-hidden="true">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
          </span>
          <input id="search-input" class="search-input" type="text" placeholder="Filter technologies, categories, signals..." autocomplete="off" spellcheck="false" />
        </div>
        <div id="filter-pills" class="filter-pills" role="tablist" aria-label="Filter by category"></div>
      </div>

      <main id="body-container" class="body-container" aria-live="polite"></main>

      <footer class="footer">
        <span class="footer-meta">
          <span id="live-dot" class="live-dot" aria-hidden="true"></span>
          <span id="footer-status-text">Local Deep Scan</span>
        </span>
        <div class="footer-actions">
          <button id="copy-btn" class="secondary-btn" type="button" disabled>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
              <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
            </svg>
            <span id="copy-btn-label">Copy</span>
          </button>
          <button id="export-btn" class="export-btn" type="button" disabled>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span id="export-btn-label">Export JSON</span>
          </button>
        </div>
      </footer>
    `),o.appendChild(s),o.appendChild(a),(document.documentElement||document.body).appendChild(t),this.host=t,this.panelEl=a,this.bodyContainer=o.getElementById("body-container"),this.siteHostnameEl=o.getElementById("site-hostname"),this.tabCountEl=o.getElementById("tab-count"),this.progressTrackEl=o.getElementById("scan-progress-track"),this.searchBarEl=o.getElementById("search-bar"),this.searchInputEl=o.getElementById("search-input"),this.filterPillsEl=o.getElementById("filter-pills"),this.footerStatusTextEl=o.getElementById("footer-status-text"),this.liveDotEl=o.getElementById("live-dot"),this.techTabBtn=o.getElementById("tab-technologies"),this.infoTabBtn=o.getElementById("tab-info"),this.themeBtn=o.getElementById("theme-btn"),this.refreshBtn=o.getElementById("refresh-btn"),this.copyBtn=o.getElementById("copy-btn"),this.copyBtnLabel=o.getElementById("copy-btn-label"),this.exportBtn=o.getElementById("export-btn"),this.exportBtnLabel=o.getElementById("export-btn-label"),this.siteHostnameEl&&(this.siteHostnameEl.textContent=N(window.location.href)),o.getElementById("close-btn")?.addEventListener("click",()=>this.close()),this.themeBtn?.addEventListener("click",()=>this.toggleTheme()),this.refreshBtn?.addEventListener("click",()=>{this.refreshBtn?.blur(),j=null,this.runScan({deep:!0,forceVisualFeedback:!0})}),this.copyBtn?.addEventListener("click",()=>void this.copyJson()),this.exportBtn?.addEventListener("click",()=>this.exportJson()),this.techTabBtn?.addEventListener("click",()=>this.switchTab("technologies")),this.infoTabBtn?.addEventListener("click",()=>this.switchTab("info")),this.searchInputEl?.addEventListener("input",()=>{this.searchQuery=(this.searchInputEl?.value||"").trim().toLowerCase(),this.activeTab==="technologies"&&this.currentAnalysis&&this.renderTechnologies(this.currentAnalysis)});const i=o.getElementById("tct-drag-handle");i&&this.attachDragHandler(t,i)}toggleTheme(){this.theme=this.theme==="dark"?"light":"dark",be(this.theme),this.panelEl?.setAttribute("data-theme",this.theme),this.themeBtn&&L(this.themeBtn,this.getThemeIconSvg(this.theme))}switchTab(e){this.activeTab!==e&&(this.activeTab=e,this.techTabBtn?.classList.toggle("is-active",e==="technologies"),this.techTabBtn?.setAttribute("aria-selected",String(e==="technologies")),this.infoTabBtn?.classList.toggle("is-active",e==="info"),this.infoTabBtn?.setAttribute("aria-selected",String(e==="info")),this.updateSearchBarVisibility(),this.renderCurrentView())}hasCoreTechnology(e){return e.some(t=>t.category!=="Security & Protocols"&&t.category!=="SEO & Metadata"&&t.name!=="Google Fonts")}updateSearchBarVisibility(){const e=this.currentAnalysis?.technologies??[],t=this.hasCoreTechnology(e)&&e.length>=4,o=this.activeTab==="technologies"&&t;this.searchBarEl?.classList.toggle("is-visible",o)}attachDragHandler(e,t){let o=!1,s=0,a=0,i=0,n=0,c=0,l=0,x=null;const f=()=>{x=null,e.style.transform=`translate3d(${c}px, ${l}px, 0)`},g=S=>{S.target?.closest("button")||(o=!0,s=S.clientX,a=S.clientY)},y=S=>{if(!o)return;const k=S.clientX-s,_=S.clientY-a,C=-(window.innerWidth-160),d=window.innerHeight-90;c=Math.min(8,Math.max(C,i+k)),l=Math.max(-6,Math.min(d,n+_)),x===null&&(x=window.requestAnimationFrame(f))},w=()=>{o&&(o=!1,i=c,n=l)};t.addEventListener("mousedown",g),window.addEventListener("mousemove",y,{passive:!0}),window.addEventListener("mouseup",w,{passive:!0}),this.cleanupDragListeners=()=>{x!==null&&window.cancelAnimationFrame(x),window.removeEventListener("mousemove",y),window.removeEventListener("mouseup",w)}}setScanningVisualState(e,t){this.isScanning=e,this.refreshBtn&&(this.refreshBtn.disabled=e,this.refreshBtn.classList.toggle("is-spinning",e)),this.progressTrackEl?.classList.toggle("is-active",e),this.liveDotEl?.classList.toggle("is-scanning",e);const o=(this.currentAnalysis?.technologies.length??0)>0;this.bodyContainer?.classList.toggle("is-refreshing",e&&o),this.footerStatusTextEl&&(e?this.footerStatusTextEl.textContent=t||"Deep scanning stack...":this.currentAnalysis?.telemetry?this.footerStatusTextEl.textContent=`Deep Scan • ${this.currentAnalysis.telemetry.scanDurationMs}ms`:this.footerStatusTextEl.textContent="Local Deep Scan")}renderDeepScanSkeleton(e,t){if(!this.bodyContainer)return;this.bodyContainer.replaceChildren();const o=document.createElement("div");o.className="scan-stage-box",L(o,`
      <div class="scan-stage-header">
        <div class="spinner" aria-hidden="true"></div>
        <div class="scan-stage-texts">
          <span class="scan-stage-title">${e}</span>
          <span class="scan-stage-sub">${t}</span>
        </div>
      </div>
      <div class="skeleton-card"></div>
      <div class="skeleton-card" style="animation-delay: 0.15s"></div>
      <div class="skeleton-card" style="animation-delay: 0.3s"></div>
    `),this.bodyContainer.appendChild(o)}renderEmptyState(e,t){if(!this.bodyContainer)return;this.bodyContainer.replaceChildren();const o=document.createElement("div");o.className="empty-state";const s=document.createElement("div");s.className="empty-icon",L(s,'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>'),o.appendChild(s);const a=document.createElement("p");a.className="empty-title",a.textContent=e,o.appendChild(a);const i=document.createElement("p");i.className="empty-subtitle",i.textContent=t,o.appendChild(i);const n=document.createElement("div");n.className="empty-actions";const c=document.createElement("button");c.type="button",c.className="reload-cta",c.textContent="Run Deep Scan",c.addEventListener("click",()=>{j=null,this.runScan({deep:!0,forceVisualFeedback:!0})}),n.appendChild(c);const l=document.createElement("button");l.type="button",l.className="secondary-btn",l.textContent="Reload Page",l.addEventListener("click",()=>window.location.reload()),n.appendChild(l),o.appendChild(n),this.bodyContainer.appendChild(o)}updateHeaderAndFooter(e){const o=this.hasCoreTechnology(e.technologies)?e.technologies.length:0;this.tabCountEl&&(this.tabCountEl.textContent=String(o)),this.exportBtn&&(this.exportBtn.disabled=o===0),this.copyBtn&&(this.copyBtn.disabled=o===0),this.siteHostnameEl&&e.url&&(this.siteHostnameEl.textContent=N(e.url)),this.updateSearchBarVisibility()}renderCurrentView(){this.currentAnalysis&&(this.activeTab==="info"?this.renderMoreInfo(this.currentAnalysis):this.renderTechnologies(this.currentAnalysis))}renderTechnologies(e){if(this.updateHeaderAndFooter(e),e.technologies.length===0||!this.hasCoreTechnology(e.technologies)){this.renderEmptyState("Cannot detect","Unable to detect the technology stack on this website. Try reloading the page or running a Deep Scan.");return}if(!this.bodyContainer)return;this.bodyContainer.replaceChildren();const t={"Frontend Frameworks":"Frontend","Build Tools & Bundlers":"Build","UI Libraries & CSS":"UI & CSS","JavaScript Libraries":"JS Libs","Media & Streaming":"Media","Analytics & Monitoring":"Analytics","Auth, BaaS & Payments":"Auth & Pay","CMS & E-Commerce":"CMS","Backend & Runtime":"Backend","Web Servers & CDN":"Server/CDN","Security & Protocols":"Security","SEO & Metadata":"SEO"},o=z(e.technologies);if(this.activeCategory!=="all"&&!o.has(this.activeCategory)&&(this.activeCategory="all"),this.filterPillsEl&&(this.filterPillsEl.replaceChildren(),o.size>1)){const n=(c,l,x,f)=>{const g=document.createElement("button");if(g.type="button",g.className=`filter-pill${this.activeCategory===c?" is-active":""}`,g.setAttribute("role","tab"),g.setAttribute("aria-selected",String(this.activeCategory===c)),f){const S=document.createElement("span");S.className="filter-pill-dot",S.style.backgroundColor=f,g.appendChild(S)}const y=document.createElement("span");y.textContent=l,g.appendChild(y);const w=document.createElement("span");return w.className="filter-pill-count",w.textContent=String(x),g.appendChild(w),g.addEventListener("click",()=>{this.activeCategory=c,this.renderTechnologies(e)}),g};this.filterPillsEl.appendChild(n("all","All",e.technologies.length));for(const[c,l]of o.entries())this.filterPillsEl.appendChild(n(c,t[c],l.length,O[c]))}const s=e.technologies.filter(n=>this.activeCategory!=="all"&&n.category!==this.activeCategory?!1:this.searchQuery?n.name.toLowerCase().includes(this.searchQuery)||n.category.toLowerCase().includes(this.searchQuery)||n.signals.some(c=>c.toLowerCase().includes(this.searchQuery)):!0);if(s.length===0){const n=document.createElement("div");n.className="empty-state",L(n,`<p class="empty-title">No matches for "${this.searchQuery.replace(/[<>&"]/g,"")}"</p><p class="empty-subtitle">Try another technology name, category, or signal.</p>`),this.bodyContainer.appendChild(n);return}const a=z(s);let i=0;for(const[n,c]of a.entries()){const l=O[n],x=this.collapsedCategories.has(n)&&this.activeCategory==="all"&&!this.searchQuery,f=document.createElement("section");f.className=`category-group${x?" is-collapsed":""}`,f.style.animationDelay=`${Math.min(i*20,100)}ms`,i+=1;const g=document.createElement("button");g.type="button",g.className="category-header",g.setAttribute("aria-expanded",String(!x)),g.addEventListener("click",()=>{this.collapsedCategories.has(n)?this.collapsedCategories.delete(n):this.collapsedCategories.add(n),f.classList.toggle("is-collapsed"),g.setAttribute("aria-expanded",String(!f.classList.contains("is-collapsed")))});const y=document.createElement("span");y.className="category-label";const w=document.createElement("span");w.className="category-dot",w.style.backgroundColor=l,y.appendChild(w);const S=document.createElement("span");S.textContent=n,y.appendChild(S),g.appendChild(y);const k=document.createElement("span");k.className="category-right";const _=document.createElement("span");_.className="category-count",_.textContent=String(c.length),k.appendChild(_);const C=document.createElement("span");C.className="category-chevron",L(C,'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>'),k.appendChild(C),g.appendChild(k);const d=document.createElement("ul");d.className="category-list";for(const h of c){const v=h.confidence==="High",b=document.createElement("li");b.className="tech-item";const u=h.version?` v${h.version.replace(/^v/i,"")}`:"";b.title=`${h.name}${u} • ${h.confidence} confidence (${h.score}%) • Signals: ${Z(h.signals).join(", ")} — Click to copy`,b.addEventListener("click",()=>{navigator.clipboard?.writeText(`${h.name}${u}`).catch(()=>{}),b.classList.add("is-copied"),window.setTimeout(()=>b.classList.remove("is-copied"),700)});const p=document.createElement("div");p.className="tech-left";const m=document.createElement("span");m.className="tech-avatar",m.style.background=`linear-gradient(135deg, ${l}, #6d28d9)`,m.textContent=fe(h.name),p.appendChild(m);const E=document.createElement("div");E.className="tech-meta-col";const A=document.createElement("div");A.className="tech-title-row";const R=document.createElement("span");if(R.className="tech-name",R.textContent=h.name,A.appendChild(R),h.version){const M=document.createElement("span");M.className="tech-version",M.textContent=`v${h.version.replace(/^v/i,"")}`,A.appendChild(M)}E.appendChild(A);const I=Z(h.signals);if(I.length>0){const M=document.createElement("div");M.className="tech-signals";for(const we of I){const G=document.createElement("span");G.className="signal-pill",G.textContent=we,M.appendChild(G)}E.appendChild(M)}p.appendChild(E);const T=document.createElement("span");T.className=`confidence-pip ${v?"is-high":"is-medium"}`,T.setAttribute("aria-label",`${h.confidence} confidence`),b.appendChild(p),b.appendChild(T),d.appendChild(b)}f.appendChild(g),f.appendChild(d),this.bodyContainer.appendChild(f)}}renderMoreInfo(e){if(!this.bodyContainer)return;this.bodyContainer.replaceChildren();const t=document.createElement("div");t.className="info-grid";const o=document.createElement("div");o.className="stats-row";const s=e.technologies.filter(C=>C.confidence==="High").length,a=e.telemetry,i=[[String(e.technologies.length),"Detected"],[String(s),"High Conf."],[String(a?.headersCount??0),"HTTP Headers"],[String(a?.globalsCount??0),"JS & Fibers"],[String(a?.resourcesCount??a?.scriptsCount??0),"Net Assets"],[a?`${a.scanDurationMs}ms`:"—","Scan Time"]];for(const[C,d]of i){const h=document.createElement("div");h.className="stat-tile";const v=document.createElement("span");v.className="stat-num",v.textContent=C,h.appendChild(v);const b=document.createElement("span");b.className="stat-label",b.textContent=d,h.appendChild(b),o.appendChild(h)}if(t.appendChild(o),e.technologies.length>0){const C=document.createElement("div");C.className="info-card";const d=document.createElement("span");d.className="info-card-label",d.textContent="Stack Breakdown",C.appendChild(d);const h=document.createElement("div");h.className="breakdown-list";const v=z(e.technologies),b=Math.max(1,...Array.from(v.values()).map(u=>u.length));for(const[u,p]of v.entries()){const m=document.createElement("div");m.className="breakdown-row";const E=document.createElement("div");E.className="breakdown-top";const A=document.createElement("span");A.textContent=u;const R=document.createElement("span");R.textContent=String(p.length),E.appendChild(A),E.appendChild(R);const I=document.createElement("div");I.className="breakdown-bar-bg";const T=document.createElement("div");T.className="breakdown-bar-fill",T.style.width=`${Math.round(p.length/b*100)}%`,T.style.backgroundColor=O[u],I.appendChild(T),m.appendChild(E),m.appendChild(I),h.appendChild(m)}C.appendChild(h),t.appendChild(C)}const n=document.createElement("div");n.className="info-card";const c=document.createElement("div");c.className="info-url-row";const l=document.createElement("span");l.className="info-card-label",l.textContent="Analyzed URL";const x=e.url||window.location.href,f=document.createElement("button");f.type="button",f.className="mini-copy-btn",f.textContent="Copy URL",f.addEventListener("click",()=>{navigator.clipboard?.writeText(x).catch(()=>{}),f.textContent="Copied!",window.setTimeout(()=>{f.textContent="Copy URL"},1200)}),c.appendChild(l),c.appendChild(f);const g=document.createElement("span");g.className="info-card-value",g.textContent=x,n.appendChild(c),n.appendChild(g),t.appendChild(n);const y=document.createElement("div");y.className="info-card";const w=document.createElement("span");w.className="info-card-label",w.textContent="Last Deep Scan";const S=document.createElement("span");S.className="info-card-value";const k=a?.domNodesScanned?` • ${a.domNodesScanned} DOM nodes inspected`:"";S.textContent=`${new Date(e.scannedAt).toLocaleTimeString()}${k}`,y.appendChild(w),y.appendChild(S),t.appendChild(y);const _=document.createElement("div");_.className="privacy-banner",L(_,`
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-top:2px;">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="m9 12 2 2 4-4" />
      </svg>
      <div>
        <div class="privacy-title">Deep Multi-Layer Engine • 100% Local</div>
        <div class="privacy-desc">Inspects React/Vue/Svelte/Angular runtime fibers, CSS custom properties, active HTTP headers, cookies, Open Graph metadata, inline scripts, and network resources directly inside your browser.</div>
      </div>
    `),t.appendChild(_),this.bodyContainer.appendChild(t)}async hydrateThenDeepScan(){const e=W(this.ruleSelectors),t=V(e,4);t.technologies.length>0&&(this.currentAnalysis=t,this.renderCurrentView());const o=await P({type:"GET_CACHED_ANALYSIS"},800);o?.selectors?.length&&(this.ruleSelectors=o.selectors),o?.globals?.length&&(this.ruleGlobals=o.globals),o?.data&&o.data.technologies.length>(this.currentAnalysis?.technologies.length??0)&&N(o.data.url)===N(window.location.href)&&(this.currentAnalysis=o.data,this.renderCurrentView()),await this.runScan({deep:!0,forceVisualFeedback:!1})}mergeBestAnalysis(e,t){if(!e)return t;if(t.technologies.length===0)return e;if(e.technologies.length===0)return t;const o=new Map;for(const a of t.technologies)o.set(a.name,{...a,signals:[...a.signals]});for(const a of e.technologies){const i=o.get(a.name);if(!i)o.set(a.name,{...a,signals:[...a.signals]});else{const n=Array.from(new Set([...i.signals,...a.signals]));o.set(a.name,{...i,version:i.version||a.version,confidence:i.confidence==="High"||a.confidence==="High"?"High":"Medium",score:Math.max(i.score,a.score),signals:n})}}const s=Array.from(o.values()).sort((a,i)=>a.confidence!==i.confidence?a.confidence==="High"?-1:1:i.score!==a.score?i.score-a.score:a.name.localeCompare(i.name));return{...e,technologies:s,telemetry:{headersCount:Math.max(e.telemetry?.headersCount??0,t.telemetry?.headersCount??0),scriptsCount:Math.max(e.telemetry?.scriptsCount??0,t.telemetry?.scriptsCount??0),stylesheetsCount:Math.max(e.telemetry?.stylesheetsCount??0,t.telemetry?.stylesheetsCount??0),resourcesCount:Math.max(e.telemetry?.resourcesCount??0,t.telemetry?.resourcesCount??0),cookiesCount:Math.max(e.telemetry?.cookiesCount??0,t.telemetry?.cookiesCount??0),globalsCount:Math.max(e.telemetry?.globalsCount??0,t.telemetry?.globalsCount??0),domNodesScanned:Math.max(e.telemetry?.domNodesScanned??0,t.telemetry?.domNodesScanned??0),scanDurationMs:e.telemetry?.scanDurationMs??t.telemetry?.scanDurationMs??1,deepMode:!0}}}async runScan(e){if(this.isScanning)return;const o=!((this.currentAnalysis?.technologies.length??0)>0);this.setScanningVisualState(!0,"Scanning DOM, JS fibers & HTTP headers..."),o&&this.activeTab==="technologies"&&this.renderDeepScanSkeleton("Deep scanning technology stack...","Probing DOM fibers, JS globals, CSS tokens & HTTP headers");const s=performance.now();try{let a=await $(this.ruleSelectors,this.ruleGlobals),i=V(a,performance.now()-s),n=await P({type:"TRIGGER_RESCAN",domData:a,deep:e.deep},4800),c=this.mergeBestAnalysis(n?.success?n.data:void 0,i);if((c.technologies.length===0||document.readyState!=="complete")&&(this.footerStatusTextEl&&(this.footerStatusTextEl.textContent="Verifying dynamic SPA assets..."),await new Promise(l=>window.setTimeout(l,600)),a=await $(this.ruleSelectors,this.ruleGlobals),i=V(a,performance.now()-s),n=await P({type:"TRIGGER_RESCAN",domData:a,deep:!0},4800),c=this.mergeBestAnalysis(n?.success?n.data:void 0,i)),o){const l=performance.now()-s;l<200&&await new Promise(x=>window.setTimeout(x,200-l))}this.currentAnalysis=c,this.renderCurrentView()}catch{const a=W(this.ruleSelectors);this.currentAnalysis=V(a,performance.now()-s),this.renderCurrentView()}finally{this.setScanningVisualState(!1)}}buildExportPayload(){return!this.currentAnalysis||this.currentAnalysis.technologies.length===0?null:{url:this.currentAnalysis.url,scannedAt:this.currentAnalysis.scannedAt,totalDetected:this.currentAnalysis.technologies.length,telemetry:this.currentAnalysis.telemetry,technologies:this.currentAnalysis.technologies.map(({name:e,category:t,version:o,confidence:s,signals:a})=>({name:e,category:t,...o?{version:o}:{},confidence:s,signals:a}))}}async copyJson(){const e=this.buildExportPayload();if(e)try{await navigator.clipboard.writeText(JSON.stringify(e,null,2)),this.copyBtnLabel&&(this.copyBtnLabel.textContent="Copied!",window.setTimeout(()=>{this.copyBtnLabel&&(this.copyBtnLabel.textContent="Copy")},1500))}catch{}}exportJson(){const e=this.buildExportPayload();if(!e||!this.currentAnalysis)return;const t=N(this.currentAnalysis.url).replace(/[^a-zA-Z0-9.-]/g,"_"),o=this.currentAnalysis.scannedAt.slice(0,10),s=`TCT-Tech-Detector-${t}-${o}.json`,a=new Blob([JSON.stringify(e,null,2)],{type:"application/json"}),i=URL.createObjectURL(a),n=document.createElement("a");n.href=i,n.download=s,document.body.appendChild(n),n.click(),n.remove(),URL.revokeObjectURL(i),this.exportBtnLabel&&(this.exportBtnLabel.textContent="Exported!",window.setTimeout(()=>{this.exportBtnLabel&&(this.exportBtnLabel.textContent="Export JSON")},1500))}}function ve(){const r=window;if(r[K])return;r[K]=!0;const t=window===window.top?new xe:null;t&&window.addEventListener("tct-toggle-tech-detector",()=>t.toggle());const o=async()=>{if(!window.location.href.startsWith("http://")&&!window.location.href.startsWith("https://"))return;const s=await $();P({type:"DOM_DATA_COLLECTED",payload:s})};typeof chrome<"u"&&chrome.runtime?.onMessage&&chrome.runtime.onMessage.addListener((s,a,i)=>{if(s?.type==="TCT_TOGGLE_OVERLAY"&&t)return t.toggle(),i({ok:!0}),!1;if(s?.type==="ANALYSIS_UPDATED"&&t)return t.applyBackgroundUpdate(s.data),i({ok:!0}),!1;if(s?.type==="REQUEST_DOM_SCAN"){const n=Array.from(new Set([...H,...s.selectors||[]])),c=Array.from(new Set([...U,...s.globals||[]]));return $(n,c).then(l=>{i(l)}),!0}return!1}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{o(),window.setTimeout(()=>void o(),1400)},{once:!0}):(o(),window.setTimeout(()=>void o(),1400)),t&&P({type:"TCT_GET_STATE"},800).then(s=>{s?.open&&t.open()})}ve()})();
