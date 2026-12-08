import { Html, Head, Main, NextScript } from "next/document";
import { lookInit, lookSchemeInit } from "@/lib/look";
import { accentSets, DEFAULT_SET } from "@/lib/configs/accents.config";
import { flowInit } from "@/components/themes/elegant/flow";
import { xmasInit } from "@/components/themes/snowy/xmas";
import { expandableApps } from "@/lib/configs/nav.config";
import { TABLET_TEST, TABLET_WINDOWS_KEY } from "@/lib/functions/useWindowed";

const accentDefaults = JSON.stringify(Object.fromEntries(accentSets.map((s) => [s.key, s.defaultKey])));
const accentTable = (tone: "dark" | "light") =>
  JSON.stringify(
    Object.fromEntries(
      accentSets.map((s) => [s.key, Object.fromEntries(s.colors.map((c) => [c.key, [c[tone].accent, c[tone].soft, c[tone].contrast]]))])
    )
  );

const themeInit = `(function(){try{var n=parseFloat(localStorage.getItem("hubar-fit"));if(!(n>0))n=850;var nar=window.innerWidth<=n;var c=document.documentElement.classList;if(nar)c.add("narrow");if(nar||window.innerHeight<=600||window.innerWidth<=1024)c.add("compact");}catch(e){};try{var wc=document.documentElement.classList;if(${TABLET_TEST}?localStorage.getItem(${JSON.stringify(TABLET_WINDOWS_KEY)})!=="0":!wc.contains("compact"))wc.add("windowed");}catch(e){};try{if(localStorage.getItem("lite-mode")==="1")document.documentElement.classList.add("lite-mode");if(localStorage.getItem("stars")==="1")document.documentElement.classList.add("stars");var g=localStorage.getItem("glass-fx");if(g==="1"||g==="2"){document.documentElement.classList.add("glass-fx");if(g==="2")document.documentElement.classList.add("glass-fx--all");}var bm=localStorage.getItem("bar-mode");document.documentElement.dataset.barMode=bm==="hubar"||bm==="mono"?"mono":"duo";var gt=parseFloat(localStorage.getItem("glass-tint"));if(!(gt>=0&&gt<=100))gt=50;document.documentElement.style.setProperty("--surface-tint",gt+"%");if(gt<40)document.documentElement.dataset.tintLow="true";}catch(e){};var t="dark";try{t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t;}catch(e){t="dark";document.documentElement.dataset.theme="dark";}try{if(localStorage.getItem("box-tone")==="lighten")document.documentElement.dataset.boxTone="lighten";}catch(e){}try{document.documentElement.lang=localStorage.getItem("lang")==="vi"?"vi":"en";}catch(e){}${lookSchemeInit}try{var DEF=${accentDefaults};var D=${accentTable("dark")};var L=${accentTable("light")};var sk=localStorage.getItem("accent-set");if(!DEF[sk])sk=${JSON.stringify(DEFAULT_SET)};var table=(t==="light"?L:D)[sk];var ek=localStorage.getItem("accent-element-"+sk);if(!ek||!table[ek])ek=DEF[sk];if(!(sk===${JSON.stringify(DEFAULT_SET)}&&ek===DEF[sk])){var a=table[ek];var dk=D[sk][ek];var s=document.documentElement.style;s.setProperty("--accent-custom",a[0]);s.setProperty("--accent-soft-custom",a[1]);s.setProperty("--accent-contrast-custom",a[2]);s.setProperty("--accent-dark-custom",dk[0]);s.setProperty("--accent-soft-dark-custom",dk[1]);s.setProperty("--accent-contrast-dark-custom",dk[2]);}}catch(e){};try{var l=localStorage.getItem("logo-custom");if(l){document.documentElement.style.setProperty("--logo-custom","url(/logos/"+l+")");document.documentElement.dataset.customLogo="1";}}catch(e){}try{var r=document.documentElement;if(localStorage.getItem("accent-bg")==="1")r.classList.add("accent-bg");var mx=localStorage.getItem("accent-bg-mix");r.setAttribute("data-accent-bg-mix",mx===null||mx==="theme"?"theme":"strong");if(localStorage.getItem("accent-bg-motion")!=="0")r.classList.add("accent-bg-motion");r.setAttribute("data-accent-bg-style",localStorage.getItem("accent-bg-style")==="linear"?"linear":"hulight");var gd=localStorage.getItem("accent-bg-dir")==="left";var ga=parseFloat(localStorage.getItem("accent-bg-angle"));if(!(ga>=0&&ga<=90))ga=45;r.style.setProperty("--grad-angle",(gd?180+ga:180-ga)+"deg");var gs=parseFloat(localStorage.getItem("accent-bg-speed"));if(!(gs>=0.25&&gs<=3))gs=1;r.style.setProperty("--drift-dur",(48/gs).toFixed(1)+"s");var gn=parseFloat(localStorage.getItem("accent-bg-grain"));if(!(gn>=0&&gn<=100))gn=30;r.style.setProperty("--grad-grain",(gn/100).toFixed(3));}catch(e){}try{var bd=localStorage.getItem("bg-backdrop");if(bd==="illuminated")bd="luminated";if(bd!=="none"&&bd!=="gradient"&&bd!=="luminated")bd="gradient";document.documentElement.dataset.backdrop=bd;document.documentElement.dataset.entranceEnd=(localStorage.getItem("entrance-shuffle")==="1"?Math.random()<0.5:localStorage.getItem("entrance-ending")==="fade")?"fade":"blow";document.documentElement.dataset.entrance=(localStorage.getItem("entrance-shuffle")==="1"?Math.random()<0.5:localStorage.getItem("entrance-style")==="outline")?"outline":"solid";}catch(e){}try{var X=${JSON.stringify(expandableApps)};var ap=location.pathname;while(ap.length>1&&ap.charAt(ap.length-1)==="/")ap=ap.slice(0,-1);if((X.indexOf(ap)>-1||ap.length>1)&&localStorage.getItem("app-max:"+ap)==="1")document.documentElement.dataset.appMax="1";}catch(e){}${lookInit}try{if(document.documentElement.dataset.look==="cyber")document.documentElement.classList.remove("glass-fx","glass-fx--all");}catch(e){}${flowInit}})();`;

export default function Document() {
  return (
    <Html lang="en" data-scroll-behavior="smooth">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <script dangerouslySetInnerHTML={{ __html: xmasInit }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
