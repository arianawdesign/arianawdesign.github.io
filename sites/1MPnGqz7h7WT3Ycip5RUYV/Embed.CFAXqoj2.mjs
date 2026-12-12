import{t as e}from"./rolldown-runtime.Bi-D_2cA.mjs";import{I as t,R as n,_ as r,b as i,j as a,o,s,w as c,y as l}from"./react.Dxe_2v0O.mjs";import{C as u,V as d,s as f,xt as p}from"./framer.DynCDalW.mjs";var m,h;function g(){return(g=e((()=>{d(),m={position:`relative`,width:`100%`,height:`100%`,display:`flex`,justifyContent:`center`,alignItems:`center`},h={...m,borderRadius:6,background:`rgba(136, 85, 255, 0.3)`,color:`#85F`,border:`1px dashed #85F`,flexDirection:`column`},f.EventHandler,f.EventHandler,f.EventHandler,f.Number,f.Boolean,f.String,f.Enum})))()}function _(){return(_=e((()=>{d(),c()})))()}function v(){return(v=e((()=>{c()})))()}function y(){return(y=e((()=>{d()})))()}function b(){return(b=e((()=>{d()})))()}function x(){return(x=e((()=>{c()})))()}function S(){return(S=e((()=>{d()})))()}function C(){return(C=e((()=>{t(),c()})))()}function w(){return(w=e((()=>{c(),b()})))()}function T(){return(T=e((()=>{c(),d(),b(),v()})))()}function E(){return(E=e((()=>{d(),c(),g()})))()}function D(){return a(()=>p.current()===p.canvas,[])}function O(){return(O=e((()=>{c(),d()})))()}function k(){return(k=e((()=>{c()})))()}function A(){return(A=e((()=>{c(),d(),f.FusedNumber,f.FusedNumber})))()}function j(){return(j=e((()=>{g(),_(),v(),y(),b(),x(),S(),C(),w(),T(),E(),O(),k(),A()})))()}function M(){return(M=e((()=>{j()})))()}function N({type:e,url:t,html:n,zoom:r,radius:i,border:a,style:s={}}){return e===`url`&&t?/*#__PURE__*/ o(F,{url:t,zoom:r,radius:i,border:a,style:s}):e===`html`&&n?/*#__PURE__*/ o(L,{html:n,style:s}):/*#__PURE__*/ o(P,{style:s})}function P({style:e}){return/*#__PURE__*/ o(`div`,{style:{minHeight:W(e),...h,overflow:`hidden`,...e},children:/*#__PURE__*/ o(`div`,{style:q,children:`Add a URL to embed a website.`})})}function F({url:e,zoom:t,radius:n,border:i,style:a}){let s=!a.height;/[a-z]+:\/\//.test(e)||(e=`https://`+e);let c=D(),[u,d]=r(c?void 0:!1);if(l(()=>{if(!c)return;let t=!0;d(void 0);async function n(){let n=await fetch(`https://api.framer.com/functions/check-iframe-url?url=`+encodeURIComponent(e));if(n.status==200){let{isBlocked:e}=await n.json();t&&d(e)}else{let e=await n.text();console.error(e),d(/* @__PURE__ */ Error(`This site can’t be reached.`))}}return n().catch(e=>{console.error(e),d(e)}),()=>{t=!1}},[e]),c&&s)return/*#__PURE__*/ o(U,{message:`URL embeds do not support auto height.`,style:a});if(!e.startsWith(`https://`))return/*#__PURE__*/ o(U,{message:`Unsupported protocol.`,style:a});if(u===void 0)return/*#__PURE__*/ o(H,{});if(u instanceof Error)return/*#__PURE__*/ o(U,{message:u.message,style:a});if(u===!0){let t=`Can’t embed ${e} due to its content security policy.`;return/*#__PURE__*/ o(U,{message:t,style:a})}return/*#__PURE__*/ o(`iframe`,{src:e,style:{...G,...a,...i,zoom:t,borderRadius:n,transformOrigin:`top center`},loading:`lazy`,fetchPriority:c?`low`:`auto`,referrerPolicy:`no-referrer`,sandbox:I(c),allowFullScreen:!0,allow:`presentation; fullscreen; accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; clipboard-write`})}function I(e){let t=[`allow-same-origin`,`allow-scripts`];return e||t.push(`allow-downloads`,`allow-forms`,`allow-modals`,`allow-orientation-lock`,`allow-pointer-lock`,`allow-popups`,`allow-popups-to-escape-sandbox`,`allow-presentation`,`allow-storage-access-by-user-activation`,`allow-top-navigation-by-user-activation`),t.join(` `)}function L({html:e,...t}){if(e.includes(`<\/script>`)){let n=e.includes(`</spline-viewer>`),r=e.includes(`<!-- framer-direct-embed -->`);return o(n||r?z:R,{html:e,...t})}return/*#__PURE__*/ o(B,{html:e,...t})}function R({html:e,style:t}){let a=i(),[s,c]=r(0);l(()=>{let e=a.current?.contentWindow;function t(t){if(t.source!==e)return;let n=t.data;if(typeof n!=`object`||!n)return;let r=n.embedHeight;typeof r==`number`&&c(r)}return n.addEventListener(`message`,t),e?.postMessage(`getEmbedHeight`,`*`),()=>{n.removeEventListener(`message`,t)}},[]);let u=`
<html>
    <head>
        <style>
            html, body {
                margin: 0;
                padding: 0;
            }

            body {
                display: flex;
                justify-content: center;
                align-items: center;
            }

            :root {
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }

            * {
                box-sizing: border-box;
                -webkit-font-smoothing: inherit;
            }

            h1, h2, h3, h4, h5, h6, p, figure {
                margin: 0;
            }

            body, input, textarea, select, button {
                font-size: 12px;
                font-family: sans-serif;
            }
        </style>
    </head>
    <body>
        ${e}
        <script type="module">
            let height = 0

            function sendEmbedHeight() {
                window.parent.postMessage({
                    embedHeight: height
                }, "*")
            }

            const observer = new ResizeObserver((entries) => {
                if (entries.length !== 1) return
                const entry = entries[0]
                if (entry.target !== document.body) return

                height = entry.contentRect.height
                sendEmbedHeight()
            })

            observer.observe(document.body)

            window.addEventListener("message", (event) => {
                if (event.source !== window.parent) return
                if (event.data !== "getEmbedHeight") return
                sendEmbedHeight()
            })
        <\/script>
    <body>
</html>
`,d={...G,...t};return t.height||(d.height=s+`px`),/*#__PURE__*/ o(`iframe`,{ref:a,style:d,srcDoc:u})}function z({html:e,style:t}){let n=i();return l(()=>{let t=n.current;if(t)return t.innerHTML=e,V(t),()=>{t.innerHTML=``}},[e]),/*#__PURE__*/ o(`div`,{ref:n,style:{...K,...t}})}function B({html:e,style:t}){return/*#__PURE__*/ o(`div`,{style:{...K,...t},dangerouslySetInnerHTML:{__html:e}})}function V(e){if(e instanceof Element&&e.tagName===`SCRIPT`){let t=document.createElement(`script`);t.text=e.innerHTML;for(let{name:n,value:r}of e.attributes)t.setAttribute(n,r);e.parentElement.replaceChild(t,e)}else for(let t of e.childNodes)V(t)}function H(){return/*#__PURE__*/ o(`div`,{className:`framerInternalUI-componentPlaceholder`,style:{...m,overflow:`hidden`},children:/*#__PURE__*/ o(`div`,{style:q,children:`Loading…`})})}function U({message:e,style:t}){return/*#__PURE__*/ o(`div`,{className:`framerInternalUI-errorPlaceholder`,style:{minHeight:W(t),...m,overflow:`hidden`,...t},children:/*#__PURE__*/ o(`div`,{style:q,children:e})})}function W(e){if(!e.height)return 200}var G,K,q,J;function Y(){return(Y=e((()=>{t(),s(),c(),d(),M(),u(N,{type:{type:f.Enum,defaultValue:`url`,displaySegmentedControl:!0,options:[`url`,`html`],optionTitles:[`URL`,`HTML`]},url:{title:`URL`,type:f.String,description:`Some websites don’t support embedding.`,hidden(e){return e.type!==`url`}},html:{title:`HTML`,type:f.String,displayTextArea:!0,hidden(e){return e.type!==`html`}},border:{title:`Border`,type:f.Border,optional:!0,hidden(e){return e.type!==`url`}},radius:{type:f.BorderRadius,title:`Radius`,hidden(e){return e.type!==`url`}},zoom:{title:`Zoom`,defaultValue:1,type:f.Number,hidden(e){return e.type!==`url`},min:.1,max:1,step:.1,displayStepper:!0}}),G={width:`100%`,height:`100%`,border:`none`},K={width:`100%`,height:`100%`,display:`flex`,flexDirection:`column`,justifyContent:`center`,alignItems:`center`},q={textAlign:`center`,minWidth:140},J={exports:{default:{type:`reactComponent`,name:`Embed`,slots:[],annotations:{framerDisableUnlink:``,framerSupportedLayoutWidth:`fixed`,framerIntrinsicHeight:`400`,framerIntrinsicWidth:`600`,framerSupportedLayoutHeight:`any-prefer-fixed`,framerContractVersion:`1`}},__FramerMetadata__:{type:`variable`}}}})))()}Y();export{J as __FramerMetadata__,N as default};
//# sourceMappingURL=Embed.CFAXqoj2.mjs.map