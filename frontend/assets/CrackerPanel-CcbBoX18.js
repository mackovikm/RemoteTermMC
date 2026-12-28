import{c as e,n as t,o as n,r,s as i,t as a}from"./jsx-runtime--xlxkTSU.js";import{$t as o,R as s,Yt as c,an as l,in as u,nn as d,on as f,rn as p,sn as m,tn as h,un as g,y as _,yn as v}from"./index-1QvPewbR.js";import{t as y}from"./utils-DvLKkqqr.js";var b=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.RequestType=e.AdvertFlags=e.DeviceRole=e.PayloadVersion=e.ControlSubType=e.PayloadType=e.RouteType=void 0;var t;(function(e){e[e.TransportFlood=0]=`TransportFlood`,e[e.Flood=1]=`Flood`,e[e.Direct=2]=`Direct`,e[e.TransportDirect=3]=`TransportDirect`})(t||(e.RouteType=t={}));var n;(function(e){e[e.Request=0]=`Request`,e[e.Response=1]=`Response`,e[e.TextMessage=2]=`TextMessage`,e[e.Ack=3]=`Ack`,e[e.Advert=4]=`Advert`,e[e.GroupText=5]=`GroupText`,e[e.GroupData=6]=`GroupData`,e[e.AnonRequest=7]=`AnonRequest`,e[e.Path=8]=`Path`,e[e.Trace=9]=`Trace`,e[e.Multipart=10]=`Multipart`,e[e.Control=11]=`Control`,e[e.RawCustom=15]=`RawCustom`})(n||(e.PayloadType=n={}));var r;(function(e){e[e.NodeDiscoverReq=128]=`NodeDiscoverReq`,e[e.NodeDiscoverResp=144]=`NodeDiscoverResp`})(r||(e.ControlSubType=r={}));var i;(function(e){e[e.Version1=0]=`Version1`,e[e.Version2=1]=`Version2`,e[e.Version3=2]=`Version3`,e[e.Version4=3]=`Version4`})(i||(e.PayloadVersion=i={}));var a;(function(e){e[e.Unknown=0]=`Unknown`,e[e.ChatNode=1]=`ChatNode`,e[e.Repeater=2]=`Repeater`,e[e.RoomServer=3]=`RoomServer`,e[e.Sensor=4]=`Sensor`})(a||(e.DeviceRole=a={}));var o;(function(e){e[e.HasLocation=16]=`HasLocation`,e[e.HasFeature1=32]=`HasFeature1`,e[e.HasFeature2=64]=`HasFeature2`,e[e.HasName=128]=`HasName`})(o||(e.AdvertFlags=o={}));var s;(function(e){e[e.GetStats=1]=`GetStats`,e[e.Keepalive=2]=`Keepalive`,e[e.GetTelemetryData=3]=`GetTelemetryData`,e[e.GetMinMaxAvgData=4]=`GetMinMaxAvgData`,e[e.GetAccessList=5]=`GetAccessList`})(s||(e.RequestType=s={}))})),x=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.byteToHex=t,e.bytesToHex=n,e.numberToHex=r,e.hexToBytes=i;function t(e){return e.toString(16).padStart(2,`0`).toUpperCase()}function n(e){return Array.from(e).map(t).join(``)}function r(e,t=8){return(e>>>0).toString(16).padStart(t,`0`).toUpperCase()}function i(e){let t=e.replace(/\s/g,``).toUpperCase();if(!/^[0-9A-F]*$/.test(t))throw Error(`Invalid hex string: invalid characters at position 0`);if(t.length%2!=0)throw Error(`Invalid hex string: odd length`);let n=new Uint8Array(t.length/2);for(let e=0;e<t.length;e+=2)n[e/2]=parseInt(t.substr(e,2),16);return n}})),S=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.getRouteTypeName=n,e.getPayloadTypeName=r,e.getPayloadVersionName=i,e.getDeviceRoleName=a,e.getRequestTypeName=o,e.getControlSubTypeName=s;var t=b();function n(e){switch(e){case t.RouteType.Flood:return`Flood`;case t.RouteType.Direct:return`Direct`;case t.RouteType.TransportFlood:return`TransportFlood`;case t.RouteType.TransportDirect:return`TransportDirect`;default:return`Unknown (${e})`}}function r(e){switch(e){case t.PayloadType.RawCustom:return`RawCustom`;case t.PayloadType.Trace:return`Trace`;case t.PayloadType.Advert:return`Advert`;case t.PayloadType.GroupText:return`GroupText`;case t.PayloadType.GroupData:return`GroupData`;case t.PayloadType.Request:return`Request`;case t.PayloadType.Response:return`Response`;case t.PayloadType.TextMessage:return`TextMessage`;case t.PayloadType.AnonRequest:return`AnonRequest`;case t.PayloadType.Ack:return`Ack`;case t.PayloadType.Path:return`Path`;case t.PayloadType.Multipart:return`Multipart`;case t.PayloadType.Control:return`Control`;default:return`Unknown (0x${e.toString(16)})`}}function i(e){switch(e){case t.PayloadVersion.Version1:return`Version 1`;case t.PayloadVersion.Version2:return`Version 2`;case t.PayloadVersion.Version3:return`Version 3`;case t.PayloadVersion.Version4:return`Version 4`;default:return`Unknown (${e})`}}function a(e){switch(e){case t.DeviceRole.Unknown:return`Unknown`;case t.DeviceRole.ChatNode:return`Chat Node`;case t.DeviceRole.Repeater:return`Repeater`;case t.DeviceRole.RoomServer:return`Room Server`;case t.DeviceRole.Sensor:return`Sensor`;default:return`Unknown (${e})`}}function o(e){switch(e){case t.RequestType.GetStats:return`Get Stats`;case t.RequestType.Keepalive:return`Keepalive (deprecated)`;case t.RequestType.GetTelemetryData:return`Get Telemetry Data`;case t.RequestType.GetMinMaxAvgData:return`Get Min/Max/Avg Data`;case t.RequestType.GetAccessList:return`Get Access List`;default:return`Unknown (${e})`}}function s(e){switch(e){case t.ControlSubType.NodeDiscoverReq:return`Node Discover Request`;case t.ControlSubType.NodeDiscoverResp:return`Node Discover Response`;default:return`Unknown (0x${e.toString(16)})`}}})),C=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.ChannelCrypto=void 0;var t=p(),n=x();e.ChannelCrypto=class{static decryptGroupTextMessage(e,r,i){try{let a=(0,n.hexToBytes)(i),o=(0,n.hexToBytes)(r),s=new Uint8Array(32);s.set(a,0);let c=(0,t.HmacSHA256)(t.enc.Hex.parse(e),t.enc.Hex.parse((0,n.bytesToHex)(s))),l=(0,n.hexToBytes)(c.toString(t.enc.Hex)).slice(0,2);if(l[0]!==o[0]||l[1]!==o[1])return{success:!1,error:`MAC verification failed`};let u=t.enc.Hex.parse(i),d=t.enc.Hex.parse(e),f=t.AES.decrypt(t.lib.CipherParams.create({ciphertext:d}),u,{mode:t.mode.ECB,padding:t.pad.NoPadding}),p=(0,n.hexToBytes)(f.toString(t.enc.Hex));if(!p||p.length<5)return{success:!1,error:`Decrypted content too short`};let m=p[0]|p[1]<<8|p[2]<<16|p[3]<<24,h=p[4],g=p.slice(5),_=new TextDecoder(`utf-8`).decode(g),v=_.indexOf(`\0`);v>=0&&(_=_.substring(0,v));let y=_.indexOf(`: `),b,x;if(y>0&&y<50){let e=_.substring(0,y);/[:\[\]]/.test(e)?x=_:(b=e,x=_.substring(y+2))}else x=_;return{success:!0,data:{timestamp:m,flags:h,sender:b,message:x}}}catch(e){return{success:!1,error:e instanceof Error?e.message:`Decryption failed`}}}static calculateChannelHash(e){let r=(0,t.SHA256)(t.enc.Hex.parse(e));return(0,n.hexToBytes)(r.toString(t.enc.Hex))[0].toString(16).padStart(2,`0`)}}})),w=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.MeshCoreKeyStore=void 0;var t=C();e.MeshCoreKeyStore=class{constructor(e){this.nodeKeys=new Map,this.channelHashToKeys=new Map,e?.channelSecrets&&this.addChannelSecrets(e.channelSecrets),e?.nodeKeys&&Object.entries(e.nodeKeys).forEach(([e,t])=>{this.addNodeKey(e,t)})}addNodeKey(e,t){let n=e.toUpperCase();this.nodeKeys.set(n,t)}hasChannelKey(e){let t=e.toLowerCase();return this.channelHashToKeys.has(t)}hasNodeKey(e){let t=e.toUpperCase();return this.nodeKeys.has(t)}getChannelKeys(e){let t=e.toLowerCase();return this.channelHashToKeys.get(t)||[]}getNodeKey(e){let t=e.toUpperCase();return this.nodeKeys.get(t)}addChannelSecrets(e){for(let n of e){let e=t.ChannelCrypto.calculateChannelHash(n).toLowerCase();this.channelHashToKeys.has(e)||this.channelHashToKeys.set(e,[]),this.channelHashToKeys.get(e).push(n)}}}})),T=r(((e,t)=>{var n=(()=>{var e=typeof document<`u`?document.currentScript?.src:void 0;return(async function(t={}){var n,r=t,i=typeof window==`object`,a=typeof WorkerGlobalScope<`u`,o=typeof process==`object`&&process.versions?.node&&process.type!=`renderer`;typeof __filename<`u`?e=__filename:a&&(e=self.location.href);var s=``;function c(e){return r.locateFile?r.locateFile(e,s):s+e}var l,u;if(o){var d=m();s=__dirname+`/`,u=e=>(e=g(e)?new URL(e):e,d.readFileSync(e)),l=async(e,t=!0)=>(e=g(e)?new URL(e):e,d.readFileSync(e,t?void 0:`utf8`)),process.argv.length>1&&process.argv[1].replace(/\\/g,`/`),process.argv.slice(2)}else if(i||a){try{s=new URL(`.`,e).href}catch{}a&&(u=e=>{var t=new XMLHttpRequest;return t.open(`GET`,e,!1),t.responseType=`arraybuffer`,t.send(null),new Uint8Array(t.response)}),l=async e=>{if(g(e))return new Promise((t,n)=>{var r=new XMLHttpRequest;r.open(`GET`,e,!0),r.responseType=`arraybuffer`,r.onload=()=>{r.status==200||r.status==0&&r.response?t(r.response):n(r.status)},r.onerror=n,r.send(null)});var t=await fetch(e,{credentials:`same-origin`});if(t.ok)return t.arrayBuffer();throw Error(t.status+` : `+t.url)}}console.log.bind(console);var f=console.error.bind(console),p,h=!1,g=e=>e.startsWith(`file://`),_,v,y,b,x,S=!1;function C(){var e=y.buffer;r.HEAP8=b=new Int8Array(e),new Int16Array(e),r.HEAPU8=x=new Uint8Array(e),new Uint16Array(e),r.HEAP32=new Int32Array(e),r.HEAPU32=new Uint32Array(e),new Float32Array(e),new Float64Array(e),new BigInt64Array(e),new BigUint64Array(e)}function w(){if(r.preRun)for(typeof r.preRun==`function`&&(r.preRun=[r.preRun]);r.preRun.length;)H(r.preRun.shift());R(V)}function T(){S=!0,Q.b()}function E(){if(r.postRun)for(typeof r.postRun==`function`&&(r.postRun=[r.postRun]);r.postRun.length;)B(r.postRun.shift());R(z)}var D=0,O=null;function k(e){D++,r.monitorRunDependencies?.(D)}function A(e){if(D--,r.monitorRunDependencies?.(D),D==0&&O){var t=O;O=null,t()}}function j(e){r.onAbort?.(e),e=`Aborted(`+e+`)`,f(e),h=!0,e+=`. Build with -sASSERTIONS for more info.`;var t=new WebAssembly.RuntimeError(e);throw v?.(t),t}var M;function N(){return c(`orlp-ed25519.wasm`)}function P(e){if(e==M&&p)return new Uint8Array(p);if(u)return u(e);throw`both async and sync fetching of the wasm failed`}async function F(e){if(!p)try{var t=await l(e);return new Uint8Array(t)}catch{}return P(e)}async function ee(e,t){try{var n=await F(e);return await WebAssembly.instantiate(n,t)}catch(e){f(`failed to asynchronously prepare wasm: ${e}`),j(e)}}async function I(e,t,n){if(!e&&typeof WebAssembly.instantiateStreaming==`function`&&!g(t)&&!o)try{var r=fetch(t,{credentials:`same-origin`});return await WebAssembly.instantiateStreaming(r,n)}catch(e){f(`wasm streaming compile failed: ${e}`),f(`falling back to ArrayBuffer instantiation`)}return ee(t,n)}function L(){return{a:ue}}async function te(){function e(e,t){return Q=e.exports,y=Q.a,C(),le(Q),A(`wasm-instantiate`),Q}k(`wasm-instantiate`);function t(t){return e(t.instance)}var n=L();return r.instantiateWasm?new Promise((t,i)=>{r.instantiateWasm(n,(n,r)=>{t(e(n,r))})}):(M??=N(),t(await I(p,M,n)))}var R=e=>{for(;e.length>0;)e.shift()(r)},z=[],B=e=>z.push(e),V=[],H=e=>V.push(e),U=e=>se(e),ne=()=>Z(),W=e=>r[`_`+e],re=(e,t)=>{b.set(e,t)},ie=e=>{for(var t=0,n=0;n<e.length;++n){var r=e.charCodeAt(n);r<=127?t++:r<=2047?t+=2:r>=55296&&r<=57343?(t+=4,++n):t+=3}return t},G=(e,t,n,r)=>{if(!(r>0))return 0;for(var i=n,a=n+r-1,o=0;o<e.length;++o){var s=e.codePointAt(o);if(s<=127){if(n>=a)break;t[n++]=s}else if(s<=2047){if(n+1>=a)break;t[n++]=192|s>>6,t[n++]=128|s&63}else if(s<=65535){if(n+2>=a)break;t[n++]=224|s>>12,t[n++]=128|s>>6&63,t[n++]=128|s&63}else{if(n+3>=a)break;t[n++]=240|s>>18,t[n++]=128|s>>12&63,t[n++]=128|s>>6&63,t[n++]=128|s&63,o++}}return t[n]=0,n-i},ae=(e,t,n)=>G(e,x,t,n),oe=e=>ce(e),K=e=>{var t=ie(e)+1,n=oe(t);return ae(e,n,t),n},q=typeof TextDecoder<`u`?new TextDecoder:void 0,J=(e,t=0,n=NaN)=>{for(var r=t+n,i=t;e[i]&&!(i>=r);)++i;if(i-t>16&&e.buffer&&q)return q.decode(e.subarray(t,i));for(var a=``;t<i;){var o=e[t++];if(!(o&128))a+=String.fromCharCode(o);else{var s=e[t++]&63;if((o&224)==192)a+=String.fromCharCode((o&31)<<6|s);else{var c=e[t++]&63;if(o=(o&240)==224?(o&15)<<12|s<<6|c:(o&7)<<18|s<<12|c<<6|e[t++]&63,o<65536)a+=String.fromCharCode(o);else{var l=o-65536;a+=String.fromCharCode(55296|l>>10,56320|l&1023)}}}}return a},Y=(e,t)=>e?J(x,e,t):``,X=(e,t,n,r,i)=>{var a={string:e=>{var t=0;return e!=null&&e!==0&&(t=K(e)),t},array:e=>{var t=oe(e.length);return re(e,t),t}};function o(e){return t===`string`?Y(e):t===`boolean`?!!e:e}var s=W(e),c=[],l=0;if(r)for(var u=0;u<r.length;u++){var d=a[n[u]];d?(l===0&&(l=ne()),c[u]=d(r[u])):c[u]=r[u]}var f=s(...c);function p(e){return l!==0&&U(l),o(e)}return f=p(f),f};r.noExitRuntime&&r.noExitRuntime,r.print&&r.print,r.printErr&&(f=r.printErr),r.wasmBinary&&(p=r.wasmBinary),r.arguments&&r.arguments,r.thisProgram&&r.thisProgram,r.ccall=X,r.cwrap=(e,t,n,r)=>{var i=!n||n.every(e=>e===`number`||e===`boolean`);return t!==`string`&&i&&!r?W(e):(...i)=>X(e,t,n,i,r)};var se,ce,Z;function le(e){r._orlp_derive_public_key=e.c,r._orlp_validate_keypair=e.d,r._orlp_sign=e.e,r._orlp_verify=e.f,se=e.g,ce=e.h,Z=e.i}var ue={},Q=await te();function de(){if(D>0||(w(),D>0)){O=de;return}function e(){r.calledRun=!0,h||(T(),_?.(r),r.onRuntimeInitialized?.(),E())}r.setStatus?(r.setStatus(`Running...`),setTimeout(()=>{setTimeout(()=>r.setStatus(``),1),e()},1)):e()}function fe(){if(r.preInit)for(typeof r.preInit==`function`&&(r.preInit=[r.preInit]);r.preInit.length>0;)r.preInit.shift()()}return fe(),de(),n=S?r:new Promise((e,t)=>{_=e,v=t}),n})})();typeof e==`object`&&typeof t==`object`?(t.exports=n,t.exports.default=n):typeof define==`function`&&define.amd&&define([],()=>n)})),E=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.derivePublicKey=i,e.validateKeyPair=a,e.sign=o,e.verify=s;var t=x(),n=T();async function r(){return await n()}async function i(e){let n=await r(),i=(0,t.hexToBytes)(e);if(i.length!==64)throw Error(`Invalid private key length: expected 64 bytes, got ${i.length}`);let a=1024,o=1088;if(n.HEAPU8.set(i,a),n.ccall(`orlp_derive_public_key`,`number`,[`number`,`number`],[o,a])!==0)throw Error(`orlp key derivation failed: invalid private key`);let s=new Uint8Array(32);return s.set(n.HEAPU8.subarray(o,1120)),(0,t.bytesToHex)(s)}async function a(e,n){try{let i=await r(),a=(0,t.hexToBytes)(e),o=(0,t.hexToBytes)(n);if(a.length!==64||o.length!==32)return!1;let s=2048,c=2112;return i.HEAPU8.set(a,s),i.HEAPU8.set(o,c),i.ccall(`orlp_validate_keypair`,`number`,[`number`,`number`],[c,s])===1}catch{return!1}}async function o(e,n,i){let a=await r(),o=(0,t.hexToBytes)(e),s=(0,t.hexToBytes)(n),c=(0,t.hexToBytes)(i);if(s.length!==64)throw Error(`Invalid private key length: expected 64 bytes, got ${s.length}`);if(c.length!==32)throw Error(`Invalid public key length: expected 32 bytes, got ${c.length}`);let l=1e5,u=2e5,d=3e5,f=4e5;a.HEAPU8.set(o,l),a.HEAPU8.set(s,u),a.HEAPU8.set(c,d),a.ccall(`orlp_sign`,`void`,[`number`,`number`,`number`,`number`,`number`],[f,l,o.length,d,u]);let p=new Uint8Array(64);return p.set(a.HEAPU8.subarray(f,400064)),(0,t.bytesToHex)(p)}async function s(e,n,i){try{let a=await r(),o=(0,t.hexToBytes)(e),s=(0,t.hexToBytes)(n),c=(0,t.hexToBytes)(i);if(o.length!==64||c.length!==32)return!1;let l=5e5,u=6e5,d=7e5;return a.HEAPU8.set(o,u),a.HEAPU8.set(s,l),a.HEAPU8.set(c,d),a.ccall(`orlp_verify`,`number`,[`number`,`number`,`number`,`number`],[u,l,s.length,d])===1}catch{return!1}}})),D=r(((e,t,r)=>{var a=r&&r.__createBinding||(Object.create?(function(e,t,n,r){r===void 0&&(r=n);var i=Object.getOwnPropertyDescriptor(t,n);(!i||(`get`in i?!t.__esModule:i.writable||i.configurable))&&(i={enumerable:!0,get:function(){return t[n]}}),Object.defineProperty(e,r,i)}):(function(e,t,n,r){r===void 0&&(r=n),e[r]=t[n]})),o=r&&r.__setModuleDefault||(Object.create?(function(e,t){Object.defineProperty(e,"default",{enumerable:!0,value:t})}):function(e,t){e.default=t}),s=r&&r.__importStar||(function(){var e=function(t){return e=Object.getOwnPropertyNames||function(e){var t=[];for(var n in e)Object.prototype.hasOwnProperty.call(e,n)&&(t[t.length]=n);return t},e(t)};return function(t){if(t&&t.__esModule)return t;var n={};if(t!=null)for(var r=e(t),i=0;i<r.length;i++)r[i]!=="default"&&a(n,t,r[i]);return o(n,t),n}})();Object.defineProperty(e,"__esModule",{value:!0}),e.Ed25519SignatureVerifier=void 0;var c=s((d(),i(h))),l=x(),u=E();async function f(e){if(typeof globalThis<`u`&&globalThis.crypto&&globalThis.crypto.subtle){let t=await globalThis.crypto.subtle.digest(`SHA-512`,e);return new Uint8Array(t)}if(n!==void 0)try{let{createHash:t}=m();return t(`sha512`).update(e).digest()}catch{}throw Error(`No SHA-512 implementation available`)}function g(e){if(n!==void 0)try{let{createHash:t}=m();return t(`sha512`).update(e).digest()}catch{}try{let t=p(),n=t.lib.WordArray.create(e),r=t.SHA512(n),i=new Uint8Array(64);for(let e=0;e<16;e++){let t=r.words[e]||0;i[e*4]=t>>>24&255,i[e*4+1]=t>>>16&255,i[e*4+2]=t>>>8&255,i[e*4+3]=t&255}return i}catch{throw Error(`No SHA-512 implementation available for synchronous operation`)}}c.etc.sha512Async=f;try{c.etc.sha512Sync=g}catch(e){console.debug(`Could not set up synchronous SHA-512:`,e)}e.Ed25519SignatureVerifier=class{static async verifyAdvertisementSignature(e,t,n,r){try{let i=(0,l.hexToBytes)(e),a=(0,l.hexToBytes)(t),o=(0,l.hexToBytes)(r),s=this.constructAdvertSignedMessage(e,n,o);return await c.verify(a,s,i)}catch(e){return console.error(`Ed25519 signature verification failed:`,e),!1}}static constructAdvertSignedMessage(e,t,n){let r=(0,l.hexToBytes)(e),i=new Uint8Array(4);i[0]=t&255,i[1]=t>>8&255,i[2]=t>>16&255,i[3]=t>>24&255;let a=new Uint8Array(36+n.length);return a.set(r,0),a.set(i,32),a.set(n,36),a}static getSignedMessageDescription(e,t,n){return`Public Key: ${e} + Timestamp: ${t} (${new Date(t*1e3).toISOString()}) + App Data: ${n}`}static getSignedMessageHex(e,t,n){let r=(0,l.hexToBytes)(n),i=this.constructAdvertSignedMessage(e,t,r);return(0,l.bytesToHex)(i)}static async derivePublicKey(e){try{let t=(0,l.hexToBytes)(e);if(t.length!==64)throw Error(`Invalid private key length: expected 64 bytes, got ${t.length}`);return await(0,u.derivePublicKey)(e)}catch(e){throw Error(`Failed to derive public key: ${e instanceof Error?e.message:`Unknown error`}`)}}static derivePublicKeySync(e){try{let t=(0,l.hexToBytes)(e);throw t.length===64?Error(`Synchronous key derivation not supported with WASM. Use derivePublicKey() instead.`):Error(`Invalid private key length: expected 64 bytes, got ${t.length}`)}catch(e){throw Error(`Failed to derive public key: ${e instanceof Error?e.message:`Unknown error`}`)}}static async validateKeyPair(e,t){try{return await(0,u.validateKeyPair)(e,t)}catch{return!1}}}})),O=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.AdvertPayloadDecoder=void 0;var t=b(),n=x(),r=S(),i=D();e.AdvertPayloadDecoder=class{static decode(e,i){try{if(e.length<101){let r={type:t.PayloadType.Advert,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Advertisement payload too short`],publicKey:``,timestamp:0,signature:``,appData:{flags:0,deviceRole:t.DeviceRole.ChatNode,hasLocation:!1,hasName:!1}};return i?.includeSegments&&(r.segments=[{name:`Invalid Advert Data`,description:`Advert payload too short (minimum 101 bytes required)`,startByte:i.segmentOffset||0,endByte:(i.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),r}let a=[],o=i?.segmentOffset||0,s=0,c=(0,n.bytesToHex)(e.subarray(s,s+32));i?.includeSegments&&a.push({name:`Public Key`,description:`Ed25519 public key`,startByte:o+s,endByte:o+s+31,value:c}),s+=32;let l=this.readUint32LE(e,s);if(i?.includeSegments){let t=new Date(l*1e3);a.push({name:`Timestamp`,description:`${l} (${t.toISOString().slice(0,19)}Z)`,startByte:o+s,endByte:o+s+3,value:(0,n.bytesToHex)(e.subarray(s,s+4))})}s+=4;let u=(0,n.bytesToHex)(e.subarray(s,s+64));i?.includeSegments&&a.push({name:`Signature`,description:`Ed25519 signature`,startByte:o+s,endByte:o+s+63,value:u}),s+=64;let d=e[s];if(i?.includeSegments){let e=d.toString(2).padStart(8,`0`),n=this.parseDeviceRole(d),i=` | Bits 0-3 (Role): ${(0,r.getDeviceRoleName)(n)} | Bit 4 (Location): ${d&t.AdvertFlags.HasLocation?`Yes`:`No`} | Bit 7 (Name): ${d&t.AdvertFlags.HasName?`Yes`:`No`}`;a.push({name:`App Flags`,description:`Binary: ${e}${i}`,startByte:o+s,endByte:o+s,value:d.toString(16).padStart(2,`0`).toUpperCase()})}s+=1;let f={type:t.PayloadType.Advert,version:t.PayloadVersion.Version1,isValid:!0,publicKey:c,timestamp:l,signature:u,appData:{flags:d,deviceRole:this.parseDeviceRole(d),hasLocation:!!(d&t.AdvertFlags.HasLocation),hasName:!!(d&t.AdvertFlags.HasName)}},p=s;if(d&t.AdvertFlags.HasLocation&&e.length>=p+8){let t=this.readInt32LE(e,p)/1e6,r=this.readInt32LE(e,p+4)/1e6;f.appData.location={latitude:Math.round(t*1e6)/1e6,longitude:Math.round(r*1e6)/1e6},i?.includeSegments&&(a.push({name:`Latitude`,description:`${t}° (${t})`,startByte:o+p,endByte:o+p+3,value:(0,n.bytesToHex)(e.subarray(p,p+4))}),a.push({name:`Longitude`,description:`${r}° (${r})`,startByte:o+p+4,endByte:o+p+7,value:(0,n.bytesToHex)(e.subarray(p+4,p+8))})),p+=8}if(d&t.AdvertFlags.HasFeature1&&(p+=2),d&t.AdvertFlags.HasFeature2&&(p+=2),d&t.AdvertFlags.HasName&&e.length>p){let t=e.subarray(p),r=new TextDecoder(`utf-8`).decode(t).replace(/\0.*$/,``);f.appData.name=this.sanitizeControlCharacters(r)||r,i?.includeSegments&&a.push({name:`Node Name`,description:`Node name: "${f.appData.name}"`,startByte:o+p,endByte:o+e.length-1,value:(0,n.bytesToHex)(t)})}return i?.includeSegments&&(f.segments=a),f}catch(e){return{type:t.PayloadType.Advert,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode advertisement payload`],publicKey:``,timestamp:0,signature:``,appData:{flags:0,deviceRole:t.DeviceRole.ChatNode,hasLocation:!1,hasName:!1}}}}static async decodeWithVerification(e,t){let r=this.decode(e,t);if(!r||!r.isValid)return r;try{let t=e.subarray(100),a=(0,n.bytesToHex)(t),o=await i.Ed25519SignatureVerifier.verifyAdvertisementSignature(r.publicKey,r.signature,r.timestamp,a);r.signatureValid=o,o||(r.signatureError=`Ed25519 signature verification failed`,r.isValid=!1,r.errors||=[],r.errors.push(`Invalid Ed25519 signature`))}catch(e){r.signatureValid=!1,r.signatureError=e instanceof Error?e.message:`Signature verification error`,r.isValid=!1,r.errors||=[],r.errors.push(`Signature verification failed: `+(e instanceof Error?e.message:`Unknown error`))}return r}static parseDeviceRole(e){switch(e&15){case 1:return t.DeviceRole.ChatNode;case 2:return t.DeviceRole.Repeater;case 3:return t.DeviceRole.RoomServer;case 4:return t.DeviceRole.Sensor;default:return t.DeviceRole.ChatNode}}static readUint32LE(e,t){return e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24}static readInt32LE(e,t){let n=this.readUint32LE(e,t);return n>2147483647?n-4294967296:n}static sanitizeControlCharacters(e){return e&&e.trim().replace(/[\x00-\x1F\x7F]/g,``)||null}}})),k=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.TracePayloadDecoder=void 0;var t=b(),n=x();e.TracePayloadDecoder=class{static decode(e,r,i){try{if(e.length<9){let r={type:t.PayloadType.Trace,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Trace payload too short (need at least tag(4) + auth(4) + flags(1))`],traceTag:`00000000`,authCode:0,flags:0,pathHashes:[]};return i?.includeSegments&&(r.segments=[{name:`Invalid Trace Data`,description:`Trace payload too short (minimum 9 bytes required)`,startByte:i.segmentOffset||0,endByte:(i.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),r}let a=0,o=[],s=i?.segmentOffset||0,c=this.readUint32LE(e,a),l=(0,n.numberToHex)(c,8);i?.includeSegments&&o.push({name:`Trace Tag`,description:`Unique identifier for this trace: 0x${c.toString(16).padStart(8,`0`)}`,startByte:s+a,endByte:s+a+3,value:(0,n.bytesToHex)(e.slice(a,a+4))}),a+=4;let u=this.readUint32LE(e,a);i?.includeSegments&&o.push({name:`Auth Code`,description:`Authentication/verification code: ${u}`,startByte:s+a,endByte:s+a+3,value:(0,n.bytesToHex)(e.slice(a,a+4))}),a+=4;let d=e[a];i?.includeSegments&&o.push({name:`Flags`,description:`Application-defined control flags: 0x${d.toString(16).padStart(2,`0`)} (${d.toString(2).padStart(8,`0`)}b)`,startByte:s+a,endByte:s+a,value:d.toString(16).padStart(2,`0`).toUpperCase()}),a+=1;let f=[],p=a;for(;a<e.length;)f.push((0,n.byteToHex)(e[a])),a++;if(i?.includeSegments&&f.length>0){let t=f.join(` `);o.push({name:`Path Hashes`,description:`Node hashes in trace path: ${t}`,startByte:s+p,endByte:s+e.length-1,value:(0,n.bytesToHex)(e.slice(p))})}let m;r&&r.length>0&&(m=r.map(e=>{let t=parseInt(e,16);return(t>127?t-256:t)/4}));let h={type:t.PayloadType.Trace,version:t.PayloadVersion.Version1,isValid:!0,traceTag:l,authCode:u,flags:d,pathHashes:f,snrValues:m};return i?.includeSegments&&(h.segments=o),h}catch(e){return{type:t.PayloadType.Trace,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode trace payload`],traceTag:`00000000`,authCode:0,flags:0,pathHashes:[]}}}static readUint32LE(e,t){return e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24}}})),A=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.GroupTextPayloadDecoder=void 0;var t=b(),n=C(),r=x();e.GroupTextPayloadDecoder=class{static decode(e,i){try{if(e.length<3){let n={type:t.PayloadType.GroupText,version:t.PayloadVersion.Version1,isValid:!1,errors:[`GroupText payload too short (need at least channel_hash(1) + MAC(2))`],channelHash:``,cipherMac:``,ciphertext:``,ciphertextLength:0};return i?.includeSegments&&(n.segments=[{name:`Invalid GroupText Data`,description:`GroupText payload too short (minimum 3 bytes required)`,startByte:i.segmentOffset||0,endByte:(i.segmentOffset||0)+e.length-1,value:(0,r.bytesToHex)(e)}]),n}let a=[],o=i?.segmentOffset||0,s=0,c=(0,r.byteToHex)(e[s]);i?.includeSegments&&a.push({name:`Channel Hash`,description:`First byte of SHA256 of channel's shared key`,startByte:o+s,endByte:o+s,value:c}),s+=1;let l=(0,r.bytesToHex)(e.subarray(s,s+2));i?.includeSegments&&a.push({name:`Cipher MAC`,description:`MAC for encrypted data`,startByte:o+s,endByte:o+s+1,value:l}),s+=2;let u=(0,r.bytesToHex)(e.subarray(s));i?.includeSegments&&e.length>s&&a.push({name:`Ciphertext`,description:`Encrypted message content (timestamp + flags + message)`,startByte:o+s,endByte:o+e.length-1,value:u});let d={type:t.PayloadType.GroupText,version:t.PayloadVersion.Version1,isValid:!0,channelHash:c,cipherMac:l,ciphertext:u,ciphertextLength:e.length-3};if(i?.keyStore&&i.keyStore.hasChannelKey(c)){let e=i.keyStore.getChannelKeys(c);for(let t of e){let e=n.ChannelCrypto.decryptGroupTextMessage(u,l,t);if(e.success&&e.data){d.decrypted={timestamp:e.data.timestamp,flags:e.data.flags,sender:e.data.sender,message:e.data.message};break}}}return i?.includeSegments&&(d.segments=a),d}catch(e){return{type:t.PayloadType.GroupText,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode GroupText payload`],channelHash:``,cipherMac:``,ciphertext:``,ciphertextLength:0}}}}})),j=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.RequestPayloadDecoder=void 0;var t=b(),n=x();e.RequestPayloadDecoder=class{static decode(e,r){try{if(e.length<4){let i={type:t.PayloadType.Request,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Request payload too short (minimum 4 bytes: dest hash + source hash + MAC)`],timestamp:0,requestType:t.RequestType.GetStats,requestData:``,destinationHash:``,sourceHash:``,cipherMac:``,ciphertext:``};return r?.includeSegments&&(i.segments=[{name:`Invalid Request Data`,description:`Request payload too short (minimum 4 bytes required: 1 for dest hash + 1 for source hash + 2 for MAC)`,startByte:r.segmentOffset||0,endByte:(r.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),i}let i=[],a=r?.segmentOffset||0,o=0,s=(0,n.bytesToHex)(e.subarray(o,o+1));r?.includeSegments&&i.push({name:`Destination Hash`,description:`First byte of destination node public key: 0x${s}`,startByte:a+o,endByte:a+o,value:s}),o+=1;let c=(0,n.bytesToHex)(e.subarray(o,o+1));r?.includeSegments&&i.push({name:`Source Hash`,description:`First byte of source node public key: 0x${c}`,startByte:a+o,endByte:a+o,value:c}),o+=1;let l=(0,n.bytesToHex)(e.subarray(o,o+2));r?.includeSegments&&i.push({name:`Cipher MAC`,description:`MAC for encrypted data verification (2 bytes)`,startByte:a+o,endByte:a+o+1,value:l}),o+=2;let u=(0,n.bytesToHex)(e.subarray(o));r?.includeSegments&&e.length>o&&i.push({name:`Ciphertext`,description:`Encrypted message data (${e.length-o} bytes). Contains encrypted plaintext with this structure:
• Timestamp (4 bytes) - send time as unix timestamp
• Request Type (1 byte) - type of request (GetStats, GetTelemetryData, etc.)
• Request Data (remaining bytes) - additional request-specific data`,startByte:a+o,endByte:a+e.length-1,value:u});let d={type:t.PayloadType.Request,version:t.PayloadVersion.Version1,isValid:!0,timestamp:0,requestType:t.RequestType.GetStats,requestData:``,destinationHash:s,sourceHash:c,cipherMac:l,ciphertext:u};return r?.includeSegments&&(d.segments=i),d}catch(e){return{type:t.PayloadType.Request,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode request payload`],timestamp:0,requestType:t.RequestType.GetStats,requestData:``,destinationHash:``,sourceHash:``,cipherMac:``,ciphertext:``}}}}})),M=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.ResponsePayloadDecoder=void 0;var t=b(),n=x();e.ResponsePayloadDecoder=class{static decode(e,r){try{if(e.length<4){let i={type:t.PayloadType.Response,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Response payload too short (minimum 4 bytes: dest + source + MAC)`],destinationHash:``,sourceHash:``,cipherMac:``,ciphertext:``,ciphertextLength:0};return r?.includeSegments&&(i.segments=[{name:`Invalid Response Data`,description:`Response payload too short (minimum 4 bytes required)`,startByte:r.segmentOffset||0,endByte:(r.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),i}let i=[],a=r?.segmentOffset||0,o=0,s=(0,n.byteToHex)(e[o]);r?.includeSegments&&i.push({name:`Destination Hash`,description:`First byte of destination node public key`,startByte:a+o,endByte:a+o,value:s}),o+=1;let c=(0,n.byteToHex)(e[o]);r?.includeSegments&&i.push({name:`Source Hash`,description:`First byte of source node public key`,startByte:a+o,endByte:a+o,value:c}),o+=1;let l=(0,n.bytesToHex)(e.subarray(o,o+2));r?.includeSegments&&i.push({name:`Cipher MAC`,description:`MAC for encrypted data in next field`,startByte:a+o,endByte:a+o+1,value:l}),o+=2;let u=(0,n.bytesToHex)(e.subarray(o));r?.includeSegments&&e.length>o&&i.push({name:`Ciphertext`,description:`Encrypted response data (tag + content)`,startByte:a+o,endByte:a+e.length-1,value:u});let d={type:t.PayloadType.Response,version:t.PayloadVersion.Version1,isValid:!0,destinationHash:s,sourceHash:c,cipherMac:l,ciphertext:u,ciphertextLength:e.length-4};return r?.includeSegments&&(d.segments=i),d}catch(e){return{type:t.PayloadType.Response,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode response payload`],destinationHash:``,sourceHash:``,cipherMac:``,ciphertext:``,ciphertextLength:0}}}}})),N=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.AnonRequestPayloadDecoder=void 0;var t=b(),n=x();e.AnonRequestPayloadDecoder=class{static decode(e,r){try{if(e.length<35){let i={type:t.PayloadType.AnonRequest,version:t.PayloadVersion.Version1,isValid:!1,errors:[`AnonRequest payload too short (minimum 35 bytes: dest + public key + MAC)`],destinationHash:``,senderPublicKey:``,cipherMac:``,ciphertext:``,ciphertextLength:0};return r?.includeSegments&&(i.segments=[{name:`Invalid AnonRequest Data`,description:`AnonRequest payload too short (minimum 35 bytes required: 1 for dest hash + 32 for public key + 2 for MAC)`,startByte:r.segmentOffset||0,endByte:(r.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),i}let i=[],a=r?.segmentOffset||0,o=0,s=(0,n.byteToHex)(e[0]);r?.includeSegments&&i.push({name:`Destination Hash`,description:`First byte of destination node public key: 0x${s}`,startByte:a+o,endByte:a+o,value:s}),o+=1;let c=(0,n.bytesToHex)(e.subarray(1,33));r?.includeSegments&&i.push({name:`Sender Public Key`,description:`Ed25519 public key of the sender (32 bytes)`,startByte:a+o,endByte:a+o+31,value:c}),o+=32;let l=(0,n.bytesToHex)(e.subarray(33,35));r?.includeSegments&&i.push({name:`Cipher MAC`,description:`MAC for encrypted data verification (2 bytes)`,startByte:a+o,endByte:a+o+1,value:l}),o+=2;let u=(0,n.bytesToHex)(e.subarray(35));r?.includeSegments&&e.length>35&&i.push({name:`Ciphertext`,description:`Encrypted message data (${e.length-35} bytes). Contains encrypted plaintext with this structure:
• Timestamp (4 bytes) - send time as unix timestamp
• Sync Timestamp (4 bytes) - room server only, sender's "sync messages SINCE x" timestamp  
• Password (remaining bytes) - password for repeater/room`,startByte:a+o,endByte:a+e.length-1,value:u});let d={type:t.PayloadType.AnonRequest,version:t.PayloadVersion.Version1,isValid:!0,destinationHash:s,senderPublicKey:c,cipherMac:l,ciphertext:u,ciphertextLength:e.length-35};return r?.includeSegments&&(d.segments=i),d}catch(e){return{type:t.PayloadType.AnonRequest,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode AnonRequest payload`],destinationHash:``,senderPublicKey:``,cipherMac:``,ciphertext:``,ciphertextLength:0}}}}})),P=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.AckPayloadDecoder=void 0;var t=b(),n=x();e.AckPayloadDecoder=class{static decode(e,r){try{if(e.length<4){let i={type:t.PayloadType.Ack,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Ack payload too short (minimum 4 bytes for checksum)`],checksum:``};return r?.includeSegments&&(i.segments=[{name:`Invalid Ack Data`,description:`Ack payload too short (minimum 4 bytes required for checksum)`,startByte:r.segmentOffset||0,endByte:(r.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),i}let i=[],a=r?.segmentOffset||0,o=(0,n.bytesToHex)(e.subarray(0,4));r?.includeSegments&&i.push({name:`Checksum`,description:`CRC checksum of message timestamp, text, and sender pubkey: 0x${o}`,startByte:a,endByte:a+3,value:o}),r?.includeSegments&&e.length>4&&i.push({name:`Additional Data`,description:`Extra data in Ack payload`,startByte:a+4,endByte:a+e.length-1,value:(0,n.bytesToHex)(e.subarray(4))});let s={type:t.PayloadType.Ack,version:t.PayloadVersion.Version1,isValid:!0,checksum:o};return r?.includeSegments&&(s.segments=i),s}catch(e){return{type:t.PayloadType.Ack,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode Ack payload`],checksum:``}}}}})),F=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.PathPayloadDecoder=void 0;var t=b(),n=x();e.PathPayloadDecoder=class{static decode(e){try{if(e.length<2)return{type:t.PayloadType.Path,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Path payload too short (minimum 2 bytes: path length + extra type)`],pathLength:0,pathHashes:[],extraType:0,extraData:``};let r=e[0],i=(r>>6)+1,a=r&63,o=a*i;if(i===4)return{type:t.PayloadType.Path,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Invalid path length byte: reserved hash size (bits 7:6 = 11)`],pathLength:0,pathHashes:[],extraType:0,extraData:``};if(e.length<1+o+1)return{type:t.PayloadType.Path,version:t.PayloadVersion.Version1,isValid:!1,errors:[`Path payload too short (need ${1+o+1} bytes for path length + path + extra type)`],pathLength:a,...i>1?{pathHashSize:i}:{},pathHashes:[],extraType:0,extraData:``};let s=[];for(let t=0;t<a;t++){let r=1+t*i,a=e.subarray(r,r+i);s.push((0,n.bytesToHex)(a))}let c=e[1+o],l=``;return e.length>1+o+1&&(l=(0,n.bytesToHex)(e.subarray(1+o+1))),{type:t.PayloadType.Path,version:t.PayloadVersion.Version1,isValid:!0,pathLength:a,...i>1?{pathHashSize:i}:{},pathHashes:s,extraType:c,extraData:l}}catch(e){return{type:t.PayloadType.Path,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode Path payload`],pathLength:0,pathHashes:[],extraType:0,extraData:``}}}}})),ee=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.TextMessagePayloadDecoder=void 0;var t=b(),n=x();e.TextMessagePayloadDecoder=class{static decode(e,r){try{if(e.length<4){let i={type:t.PayloadType.TextMessage,version:t.PayloadVersion.Version1,isValid:!1,errors:[`TextMessage payload too short (minimum 4 bytes: dest + source + MAC)`],destinationHash:``,sourceHash:``,cipherMac:``,ciphertext:``,ciphertextLength:0};return r?.includeSegments&&(i.segments=[{name:`Invalid TextMessage Data`,description:`TextMessage payload too short (minimum 4 bytes required)`,startByte:r.segmentOffset||0,endByte:(r.segmentOffset||0)+e.length-1,value:(0,n.bytesToHex)(e)}]),i}let i=[],a=r?.segmentOffset||0,o=0,s=(0,n.byteToHex)(e[o]);r?.includeSegments&&i.push({name:`Destination Hash`,description:`First byte of destination node public key`,startByte:a+o,endByte:a+o,value:s}),o+=1;let c=(0,n.byteToHex)(e[o]);r?.includeSegments&&i.push({name:`Source Hash`,description:`First byte of source node public key`,startByte:a+o,endByte:a+o,value:c}),o+=1;let l=(0,n.bytesToHex)(e.subarray(o,o+2));r?.includeSegments&&i.push({name:`Cipher MAC`,description:`MAC for encrypted data in next field`,startByte:a+o,endByte:a+o+1,value:l}),o+=2;let u=(0,n.bytesToHex)(e.subarray(o));r?.includeSegments&&e.length>o&&i.push({name:`Ciphertext`,description:`Encrypted message data (timestamp + message text)`,startByte:a+o,endByte:a+e.length-1,value:u});let d={type:t.PayloadType.TextMessage,version:t.PayloadVersion.Version1,isValid:!0,destinationHash:s,sourceHash:c,cipherMac:l,ciphertext:u,ciphertextLength:e.length-4};return r?.includeSegments&&(d.segments=i),d}catch(e){return{type:t.PayloadType.TextMessage,version:t.PayloadVersion.Version1,isValid:!1,errors:[e instanceof Error?e.message:`Failed to decode TextMessage payload`],destinationHash:``,sourceHash:``,cipherMac:``,ciphertext:``,ciphertextLength:0}}}}})),I=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.ControlPayloadDecoder=void 0;var t=b(),n=x(),r=S();e.ControlPayloadDecoder=class{static decode(e,n){try{if(e.length<1)return this.createErrorPayload(`Control payload too short (minimum 1 byte required)`,e,n);let r=e[0]&240;switch(r){case t.ControlSubType.NodeDiscoverReq:return this.decodeDiscoverReq(e,n);case t.ControlSubType.NodeDiscoverResp:return this.decodeDiscoverResp(e,n);default:return this.createErrorPayload(`Unknown control sub-type: 0x${r.toString(16).padStart(2,`0`)}`,e,n)}}catch(t){return this.createErrorPayload(t instanceof Error?t.message:`Failed to decode control payload`,e,n)}}static decodeDiscoverReq(e,r){let i=[],a=r?.segmentOffset??0;if(e.length<6){let i={type:t.PayloadType.Control,version:t.PayloadVersion.Version1,isValid:!1,errors:[`DISCOVER_REQ payload too short (minimum 6 bytes required)`],subType:t.ControlSubType.NodeDiscoverReq,rawFlags:e[0],prefixOnly:!1,typeFilter:0,typeFilterNames:[],tag:0,since:0};return r?.includeSegments&&(i.segments=[{name:`Invalid DISCOVER_REQ Data`,description:`DISCOVER_REQ payload too short (minimum 6 bytes required)`,startByte:a,endByte:a+e.length-1,value:(0,n.bytesToHex)(e)}]),i}let o=0,s=e[o],c=!!(s&1);r?.includeSegments&&i.push({name:`Flags`,description:`Sub-type: DISCOVER_REQ (0x8) | Prefix Only: ${c}`,startByte:a+o,endByte:a+o,value:s.toString(16).padStart(2,`0`).toUpperCase()}),o+=1;let l=e[o],u=this.parseTypeFilter(l);r?.includeSegments&&i.push({name:`Type Filter`,description:`Filter mask: 0b${l.toString(2).padStart(8,`0`)} | Types: ${u.length>0?u.join(`, `):`None`}`,startByte:a+o,endByte:a+o,value:l.toString(16).padStart(2,`0`).toUpperCase()}),o+=1;let d=this.readUint32LE(e,o);r?.includeSegments&&i.push({name:`Tag`,description:`Random tag for response matching: 0x${d.toString(16).padStart(8,`0`)}`,startByte:a+o,endByte:a+o+3,value:(0,n.bytesToHex)(e.slice(o,o+4))}),o+=4;let f=0;if(e.length>=o+4&&(f=this.readUint32LE(e,o),r?.includeSegments)){let t=f>0?new Date(f*1e3).toISOString().slice(0,19)+`Z`:`N/A`;i.push({name:`Since`,description:`Filter timestamp: ${f} (${t})`,startByte:a+o,endByte:a+o+3,value:(0,n.bytesToHex)(e.slice(o,o+4))})}let p={type:t.PayloadType.Control,version:t.PayloadVersion.Version1,isValid:!0,subType:t.ControlSubType.NodeDiscoverReq,rawFlags:s,prefixOnly:c,typeFilter:l,typeFilterNames:u,tag:d,since:f};return r?.includeSegments&&(p.segments=i),p}static decodeDiscoverResp(e,i){let a=[],o=i?.segmentOffset??0;if(e.length<14){let r={type:t.PayloadType.Control,version:t.PayloadVersion.Version1,isValid:!1,errors:[`DISCOVER_RESP payload too short (minimum 14 bytes required)`],subType:t.ControlSubType.NodeDiscoverResp,rawFlags:e.length>0?e[0]:0,nodeType:t.DeviceRole.Unknown,nodeTypeName:`Unknown`,snr:0,tag:0,publicKey:``,publicKeyLength:0};return i?.includeSegments&&(r.segments=[{name:`Invalid DISCOVER_RESP Data`,description:`DISCOVER_RESP payload too short (minimum 14 bytes required)`,startByte:o,endByte:o+e.length-1,value:(0,n.bytesToHex)(e)}]),r}let s=0,c=e[s],l=c&15,u=(0,r.getDeviceRoleName)(l);i?.includeSegments&&a.push({name:`Flags`,description:`Sub-type: DISCOVER_RESP (0x9) | Node Type: ${u}`,startByte:o+s,endByte:o+s,value:c.toString(16).padStart(2,`0`).toUpperCase()}),s+=1;let d=e[s],f=d>127?d-256:d,p=f/4;i?.includeSegments&&a.push({name:`SNR`,description:`Inbound SNR: ${p.toFixed(2)} dB (raw: ${d}, signed: ${f})`,startByte:o+s,endByte:o+s,value:d.toString(16).padStart(2,`0`).toUpperCase()}),s+=1;let m=this.readUint32LE(e,s);i?.includeSegments&&a.push({name:`Tag`,description:`Reflected tag from request: 0x${m.toString(16).padStart(8,`0`)}`,startByte:o+s,endByte:o+s+3,value:(0,n.bytesToHex)(e.slice(s,s+4))}),s+=4;let h=e.length-s,g=e.slice(s,s+h),_=(0,n.bytesToHex)(g);if(i?.includeSegments){let e=h===32?`Full Public Key`:`Public Key Prefix`;a.push({name:e,description:`${e} (${h} bytes)`,startByte:o+s,endByte:o+s+h-1,value:_})}let v={type:t.PayloadType.Control,version:t.PayloadVersion.Version1,isValid:!0,subType:t.ControlSubType.NodeDiscoverResp,rawFlags:c,nodeType:l,nodeTypeName:u,snr:p,tag:m,publicKey:_,publicKeyLength:h};return i?.includeSegments&&(v.segments=a),v}static parseTypeFilter(e){let n=[];return e&1<<t.DeviceRole.ChatNode&&n.push(`Chat`),e&1<<t.DeviceRole.Repeater&&n.push(`Repeater`),e&1<<t.DeviceRole.RoomServer&&n.push(`Room`),e&1<<t.DeviceRole.Sensor&&n.push(`Sensor`),n}static createErrorPayload(e,r,i){let a={type:t.PayloadType.Control,version:t.PayloadVersion.Version1,isValid:!1,errors:[e],subType:t.ControlSubType.NodeDiscoverReq,rawFlags:r.length>0?r[0]:0,prefixOnly:!1,typeFilter:0,typeFilterNames:[],tag:0,since:0};return i?.includeSegments&&(a.segments=[{name:`Invalid Control Data`,description:e,startByte:i.segmentOffset??0,endByte:(i.segmentOffset??0)+r.length-1,value:(0,n.bytesToHex)(r)}]),a}static readUint32LE(e,t){return(e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24)>>>0}}})),L=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.MeshCorePacketDecoder=void 0;var t=b(),n=x(),r=S(),i=w(),a=O(),o=k(),s=A(),c=j(),l=M(),u=N(),d=P(),f=F(),p=ee(),m=I();e.MeshCorePacketDecoder=class{static decode(e,t){return this.parseInternal(e,!1,t).packet}static async decodeWithVerification(e,t){return(await this.parseInternalAsync(e,!1,t)).packet}static analyzeStructure(e,t){return this.parseInternal(e,!0,t).structure}static async analyzeStructureWithVerification(e,t){return(await this.parseInternalAsync(e,!0,t)).structure}static parseInternal(e,i,h){let g=(0,n.hexToBytes)(e),_=[];if(g.length<2)return{packet:{messageHash:``,routeType:t.RouteType.Flood,payloadType:t.PayloadType.RawCustom,payloadVersion:t.PayloadVersion.Version1,pathLength:0,path:null,payload:{raw:``,decoded:null},totalBytes:g.length,isValid:!1,errors:[`Packet too short (minimum 2 bytes required)`]},structure:{segments:[],totalBytes:g.length,rawHex:e.toUpperCase(),messageHash:``,payload:{segments:[],hex:``,startByte:0,type:`Unknown`}}};try{let v=0,y=g[0],b=y&3,x=y>>2&15,S=y>>6&3;i&&_.push({name:`Header`,description:`Header byte breakdown`,startByte:0,endByte:0,value:`0x${y.toString(16).padStart(2,`0`)}`,headerBreakdown:{fullBinary:y.toString(2).padStart(8,`0`),fields:[{bits:`0-1`,field:`Route Type`,value:(0,r.getRouteTypeName)(b),binary:(y&3).toString(2).padStart(2,`0`)},{bits:`2-5`,field:`Payload Type`,value:(0,r.getPayloadTypeName)(x),binary:(y>>2&15).toString(2).padStart(4,`0`)},{bits:`6-7`,field:`Version`,value:S.toString(),binary:(y>>6&3).toString(2).padStart(2,`0`)}]}}),v=1;let C;if(b===t.RouteType.TransportFlood||b===t.RouteType.TransportDirect){if(g.length<v+4)throw Error(`Packet too short for transport codes`);if(C=[g[v]|g[v+1]<<8,g[v+2]|g[v+3]<<8],i){let e=g[v]|g[v+1]<<8|g[v+2]<<16|g[v+3]<<24;_.push({name:`Transport Code`,description:`Used for Direct/Response routing`,startByte:v,endByte:v+3,value:`0x${e.toString(16).padStart(8,`0`)}`})}v+=4}if(g.length<v+1)throw Error(`Packet too short for path length`);let w=g[v],{hashSize:T,hopCount:E,byteLength:D}=this.decodePathLenByte(w);if(T===4)throw Error(`Invalid path length byte: reserved hash size (bits 7:6 = 11)`);if(i){let e=T>1?` × ${T}-byte hashes (${D} bytes)`:``,n;n=E===0?T>1?`No path data (${T}-byte hash mode)`:`No path data`:b===t.RouteType.Direct||b===t.RouteType.TransportDirect?`${E} hops${e} of routing instructions (decreases as packet travels)`:b===t.RouteType.Flood||b===t.RouteType.TransportFlood?`${E} hops${e} showing route taken (increases as packet floods)`:`Path contains ${E} hops${e}`,_.push({name:`Path Length`,description:n,startByte:v,endByte:v,value:`0x${w.toString(16).padStart(2,`0`)}`,headerBreakdown:{fullBinary:w.toString(2).padStart(8,`0`),fields:[{bits:`6-7`,field:`Hash Size`,value:`${T} byte${T>1?`s`:``} per hop`,binary:(w>>6&3).toString(2).padStart(2,`0`)},{bits:`0-5`,field:`Hop Count`,value:`${E} hop${E===1?``:`s`}`,binary:(w&63).toString(2).padStart(6,`0`)}]}})}if(v+=1,g.length<v+D)throw Error(`Packet too short for path data`);let O=g.subarray(v,v+D),k=null;if(E>0){k=[];for(let e=0;e<E;e++){let t=O.subarray(e*T,(e+1)*T);k.push((0,n.bytesToHex)(t))}}if(i&&E>0){if(x===t.PayloadType.Trace){let e=[];for(let t=0;t<D;t++){let n=g[v+t],r=(n>127?n-256:n)/4;e.push(`${r.toFixed(2)}dB (0x${n.toString(16).padStart(2,`0`)})`)}_.push({name:`Path SNR Data`,description:`SNR values collected during trace: ${e.join(`, `)}`,startByte:v,endByte:v+D-1,value:(0,n.bytesToHex)(g.slice(v,v+D))})}else{let e=`Routing path information`;b===t.RouteType.Direct||b===t.RouteType.TransportDirect?e=`Routing instructions (${T}-byte hashes stripped at each hop as packet travels to destination)`:(b===t.RouteType.Flood||b===t.RouteType.TransportFlood)&&(e=`Historical route taken (${T}-byte hashes added as packet floods through network)`),_.push({name:`Path Data`,description:e,startByte:v,endByte:v+D-1,value:(0,n.bytesToHex)(g.slice(v,v+D))})}}v+=D;let A=g.subarray(v),j=(0,n.bytesToHex)(A);i&&g.length>v&&_.push({name:`Payload`,description:`${(0,r.getPayloadTypeName)(x)} payload data`,startByte:v,endByte:g.length-1,value:(0,n.bytesToHex)(g.slice(v))});let M=null,N=[];if(x===t.PayloadType.Advert){let e=a.AdvertPayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.Trace){let e=o.TracePayloadDecoder.decode(A,k,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.GroupText){let e=s.GroupTextPayloadDecoder.decode(A,{...h,includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.Request){let e=c.RequestPayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.Response){let e=l.ResponsePayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.AnonRequest){let e=u.AnonRequestPayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.Ack){let e=d.AckPayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.Path)M=f.PathPayloadDecoder.decode(A);else if(x===t.PayloadType.TextMessage){let e=p.TextMessagePayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}else if(x===t.PayloadType.Control){let e=m.ControlPayloadDecoder.decode(A,{includeSegments:i,segmentOffset:0});M=e,e?.segments&&(N.push(...e.segments),delete e.segments)}i&&N.length===0&&g.length>v&&N.push({name:`${(0,r.getPayloadTypeName)(x)} Payload`,description:`Raw ${(0,r.getPayloadTypeName)(x)} payload data (${A.length} bytes)`,startByte:0,endByte:A.length-1,value:(0,n.bytesToHex)(A)});let P=this.calculateMessageHash(g,b,x,S);return{packet:{messageHash:P,routeType:b,payloadType:x,payloadVersion:S,transportCodes:C,pathLength:E,...T>1?{pathHashSize:T}:{},path:k,payload:{raw:j,decoded:M},totalBytes:g.length,isValid:!0},structure:{segments:_,totalBytes:g.length,rawHex:e.toUpperCase(),messageHash:P,payload:{segments:N,hex:j,startByte:v,type:(0,r.getPayloadTypeName)(x)}}}}catch(n){return{packet:{messageHash:``,routeType:t.RouteType.Flood,payloadType:t.PayloadType.RawCustom,payloadVersion:t.PayloadVersion.Version1,pathLength:0,path:null,payload:{raw:``,decoded:null},totalBytes:g.length,isValid:!1,errors:[n instanceof Error?n.message:`Unknown decoding error`]},structure:{segments:[],totalBytes:g.length,rawHex:e.toUpperCase(),messageHash:``,payload:{segments:[],hex:``,startByte:0,type:`Unknown`}}}}}static async parseInternalAsync(e,r,i){let o=this.parseInternal(e,r,i);if(o.packet.payloadType===t.PayloadType.Advert&&o.packet.payload.decoded)try{o.packet.payload.decoded;let e=await a.AdvertPayloadDecoder.decodeWithVerification((0,n.hexToBytes)(o.packet.payload.raw),{includeSegments:r,segmentOffset:0});e&&(o.packet.payload.decoded=e,e.isValid||(o.packet.isValid=!1,o.packet.errors=e.errors||[`Invalid advertisement signature`]),r&&e.segments&&(o.structure.payload.segments=e.segments,delete e.segments))}catch(e){console.error(`Signature verification failed:`,e)}return o}static validate(e){let r=(0,n.hexToBytes)(e),i=[];if(r.length<2)return i.push(`Packet too short (minimum 2 bytes required)`),{isValid:!1,errors:i};try{let e=1,n=r[0]&3;if((n===t.RouteType.TransportFlood||n===t.RouteType.TransportDirect)&&(r.length<e+4&&i.push(`Packet too short for transport codes`),e+=4),r.length<e+1)i.push(`Packet too short for path length`);else{let t=r[e],{hashSize:n,byteLength:a}=this.decodePathLenByte(t);e+=1,n===4&&i.push(`Invalid path length byte: reserved hash size (bits 7:6 = 11)`),r.length<e+a&&i.push(`Packet too short for path data`),e+=a}e>=r.length&&i.push(`No payload data found`)}catch(e){i.push(e instanceof Error?e.message:`Validation error`)}return{isValid:i.length===0,errors:i.length>0?i:void 0}}static calculateMessageHash(e,r,i,a){if(i===t.PayloadType.Trace&&e.length>=13){let i=1;if((r===t.RouteType.TransportFlood||r===t.RouteType.TransportDirect)&&(i+=4),e.length>i){let{byteLength:t}=this.decodePathLenByte(e[i]);i+=1+t}if(e.length>=i+4){let t=e[i]|e[i+1]<<8|e[i+2]<<16|e[i+3]<<24;return(0,n.numberToHex)(t,8)}}let o=i<<2|a<<6,s=1;if((r===t.RouteType.TransportFlood||r===t.RouteType.TransportDirect)&&(s+=4),e.length>s){let{byteLength:t}=this.decodePathLenByte(e[s]);s+=1+t}let c=e.slice(s),l=[o,...Array.from(c)],u=0;for(let e=0;e<l.length;e++)u=(u<<5)-u+l[e]|0;return(0,n.numberToHex)(u,8)}static createKeyStore(e){return new i.MeshCoreKeyStore(e)}static decodePathLenByte(e){let t=(e>>6)+1,n=e&63;return{hashSize:t,hopCount:n,byteLength:n*t}}}})),te=r((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.createAuthToken=a,e.verifyAuthToken=o,e.parseAuthToken=s,e.decodeAuthTokenPayload=c;var t=E(),n=x();function r(e){let t=``;if(typeof Buffer<`u`)t=Buffer.from(e).toString(`base64`);else{let n=String.fromCharCode(...Array.from(e));t=btoa(n)}return t.replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=/g,``)}function i(e){let t=e.replace(/-/g,`+`).replace(/_/g,`/`);for(;t.length%4;)t+=`=`;if(typeof Buffer<`u`)return new Uint8Array(Buffer.from(t,`base64`));{let e=atob(t),n=new Uint8Array(e.length);for(let t=0;t<e.length;t++)n[t]=e.charCodeAt(t);return n}}async function a(e,i,a){let o={alg:`Ed25519`,typ:`JWT`};e.publicKey=e.publicKey?e.publicKey.toUpperCase():a.toUpperCase(),e.iat||=Math.floor(Date.now()/1e3);let s=JSON.stringify(o),c=JSON.stringify(e),l=new TextEncoder().encode(s),u=new TextEncoder().encode(c),d=r(l),f=r(u),p=`${d}.${f}`,m=new TextEncoder().encode(p),h=(0,n.bytesToHex)(m);return`${d}.${f}.${await(0,t.sign)(h,i,e.publicKey)}`}async function o(e,r){try{let a=e.split(`.`);if(a.length!==3)return null;let[o,s,c]=a,l=i(o),u=i(s),d=new TextDecoder().decode(l),f=new TextDecoder().decode(u),p=JSON.parse(d),m=JSON.parse(f);if(p.alg!==`Ed25519`||p.typ!==`JWT`||!m.publicKey||!m.iat||r&&m.publicKey.toUpperCase()!==r.toUpperCase()||m.exp&&Math.floor(Date.now()/1e3)>m.exp)return null;let h=`${o}.${s}`,g=new TextEncoder().encode(h),_=(0,n.bytesToHex)(g);return await(0,t.verify)(c,_,m.publicKey)?m:null}catch{return null}}function s(e){try{let t=e.split(`.`);return t.length===3?{header:t[0],payload:t[1],signature:t[2]}:null}catch{return null}}function c(e){try{let t=e.split(`.`);if(t.length!==3)return null;let n=i(t[1]),r=new TextDecoder().decode(n);return JSON.parse(r)}catch{return null}}})),R=r(((e,t,n)=>{var r=n&&n.__createBinding||(Object.create?(function(e,t,n,r){r===void 0&&(r=n);var i=Object.getOwnPropertyDescriptor(t,n);(!i||(`get`in i?!t.__esModule:i.writable||i.configurable))&&(i={enumerable:!0,get:function(){return t[n]}}),Object.defineProperty(e,r,i)}):(function(e,t,n,r){r===void 0&&(r=n),e[r]=t[n]})),i=n&&n.__setModuleDefault||(Object.create?(function(e,t){Object.defineProperty(e,"default",{enumerable:!0,value:t})}):function(e,t){e.default=t}),a=n&&n.__importStar||(function(){var e=function(t){return e=Object.getOwnPropertyNames||function(e){var t=[];for(var n in e)Object.prototype.hasOwnProperty.call(e,n)&&(t[t.length]=n);return t},e(t)};return function(t){if(t&&t.__esModule)return t;var n={};if(t!=null)for(var a=e(t),o=0;o<a.length;o++)a[o]!=="default"&&r(n,t,a[o]);return i(n,t),n}})();Object.defineProperty(e,"__esModule",{value:!0}),e.Utils=e.decodeAuthTokenPayload=e.parseAuthToken=e.verifyAuthToken=e.createAuthToken=e.getControlSubTypeName=e.getRequestTypeName=e.getDeviceRoleName=e.getPayloadVersionName=e.getPayloadTypeName=e.getRouteTypeName=e.numberToHex=e.byteToHex=e.bytesToHex=e.hexToBytes=e.Ed25519SignatureVerifier=e.ChannelCrypto=e.MeshCoreKeyStore=e.ControlSubType=e.RequestType=e.AdvertFlags=e.DeviceRole=e.PayloadVersion=e.PayloadType=e.RouteType=e.MeshCoreDecoder=e.MeshCorePacketDecoder=void 0;var o=L();Object.defineProperty(e,"MeshCorePacketDecoder",{enumerable:!0,get:function(){return o.MeshCorePacketDecoder}});var s=L();Object.defineProperty(e,"MeshCoreDecoder",{enumerable:!0,get:function(){return s.MeshCorePacketDecoder}});var c=b();Object.defineProperty(e,"RouteType",{enumerable:!0,get:function(){return c.RouteType}}),Object.defineProperty(e,"PayloadType",{enumerable:!0,get:function(){return c.PayloadType}}),Object.defineProperty(e,"PayloadVersion",{enumerable:!0,get:function(){return c.PayloadVersion}}),Object.defineProperty(e,"DeviceRole",{enumerable:!0,get:function(){return c.DeviceRole}}),Object.defineProperty(e,"AdvertFlags",{enumerable:!0,get:function(){return c.AdvertFlags}}),Object.defineProperty(e,"RequestType",{enumerable:!0,get:function(){return c.RequestType}}),Object.defineProperty(e,"ControlSubType",{enumerable:!0,get:function(){return c.ControlSubType}});var l=w();Object.defineProperty(e,"MeshCoreKeyStore",{enumerable:!0,get:function(){return l.MeshCoreKeyStore}});var u=C();Object.defineProperty(e,"ChannelCrypto",{enumerable:!0,get:function(){return u.ChannelCrypto}});var d=D();Object.defineProperty(e,"Ed25519SignatureVerifier",{enumerable:!0,get:function(){return d.Ed25519SignatureVerifier}});var f=x();Object.defineProperty(e,"hexToBytes",{enumerable:!0,get:function(){return f.hexToBytes}}),Object.defineProperty(e,"bytesToHex",{enumerable:!0,get:function(){return f.bytesToHex}}),Object.defineProperty(e,"byteToHex",{enumerable:!0,get:function(){return f.byteToHex}}),Object.defineProperty(e,"numberToHex",{enumerable:!0,get:function(){return f.numberToHex}});var p=S();Object.defineProperty(e,"getRouteTypeName",{enumerable:!0,get:function(){return p.getRouteTypeName}}),Object.defineProperty(e,"getPayloadTypeName",{enumerable:!0,get:function(){return p.getPayloadTypeName}}),Object.defineProperty(e,"getPayloadVersionName",{enumerable:!0,get:function(){return p.getPayloadVersionName}}),Object.defineProperty(e,"getDeviceRoleName",{enumerable:!0,get:function(){return p.getDeviceRoleName}}),Object.defineProperty(e,"getRequestTypeName",{enumerable:!0,get:function(){return p.getRequestTypeName}}),Object.defineProperty(e,"getControlSubTypeName",{enumerable:!0,get:function(){return p.getControlSubTypeName}});var m=te();Object.defineProperty(e,"createAuthToken",{enumerable:!0,get:function(){return m.createAuthToken}}),Object.defineProperty(e,"verifyAuthToken",{enumerable:!0,get:function(){return m.verifyAuthToken}}),Object.defineProperty(e,"parseAuthToken",{enumerable:!0,get:function(){return m.parseAuthToken}}),Object.defineProperty(e,"decodeAuthTokenPayload",{enumerable:!0,get:function(){return m.decodeAuthTokenPayload}});var h=a(S()),g=a(x()),_=a(te()),v=E();e.Utils={...h,...g,..._,derivePublicKey:v.derivePublicKey,validateKeyPair:v.validateKeyPair,sign:v.sign,verify:v.verify}})),z=r(((e,t,n)=>{(function(n,r,i){typeof e==`object`?t.exports=e=r(f(),l(),u()):typeof define==`function`&&define.amd?define([`./core`,`./sha256`,`./hmac`],r):r(n.CryptoJS)})(n,function(e){return e.HmacSHA256})})),B=r(((e,t,n)=>{(function(n,r){typeof e==`object`?t.exports=e=r(f()):typeof define==`function`&&define.amd?define([`./core`],r):r(n.CryptoJS)})(n,function(e){return e.enc.Hex})})),V=e(t(),1),H=R(),U=e(l(),1),ne=e(z(),1),W=e(B(),1),re=`abcdefghijklmnopqrstuvwxyz0123456789-`,ie=`[[public room]]`,G=`8b3387e9c5cdea6ac9e5edbaa115cd72`,ae=2592e3;function oe(e){if(!e||e.length===0)return null;let t=e.length,n=0,r=1,i=!1;for(let a=0;a<t;a++){let o=e[a],s=re.indexOf(o);if(s===-1)return null;let c=a===0,l=a===t-1,u=c||l?36:37,d=s===36;if((c||l)&&d||d&&i)return null;i=d,n+=s*r,r*=u}return{length:t,index:n}}function K(e,t){if(e<=0)return null;let n=``,r=t,i=!1;for(let t=0;t<e;t++){let a=t===0,o=t===e-1,s=a||o?36:37,c=r%s;r=Math.floor(r/s);let l=c===36;if(l&&i)return null;i=l,n+=re[c]}return n}function q(e){return e===`[[public room]]`?G:(0,U.default)(e).toString(W.default).substring(0,32)}function J(e){return(0,U.default)(W.default.parse(e)).toString(W.default).substring(0,2)}function Y(e,t,n){let r=n.padEnd(64,`0`);return(0,ne.default)(W.default.parse(e),W.default.parse(r)).toString(W.default).substring(0,4).toLowerCase()===t.toLowerCase()}function X(e){return e<=0?0:e===1?36:e===2?1296:1296*37**(e-2)}function se(e){if(e===1)return 36;if(e===2)return 1296;let t=36,n=1;for(let r=2;r<=e-2;r++){let e=(t+n)*36,r=t;t=e,n=r}return 36*(e>2?t+n:1)*36}function ce(e,t=ae,n){let r=n??Math.floor(Date.now()/1e3);return e<=r&&e>=r-t}function Z(e){return!e.includes(`�`)}var le=class e{constructor(){this.device=null,this.pipeline=null,this.bindGroupLayout=null,this.paramsBuffer=null,this.matchCountBuffer=null,this.matchIndicesBuffer=null,this.ciphertextBuffer=null,this.ciphertextBufferSize=0,this.matchCountReadBuffers=[null,null],this.matchIndicesReadBuffers=[null,null],this.currentReadBufferIndex=0,this.bindGroup=null,this.bindGroupDirty=!0,this.shaderCode=`
// SHA256 round constants
const K: array<u32, 64> = array<u32, 64>(
  0x428a2f98u, 0x71374491u, 0xb5c0fbcfu, 0xe9b5dba5u, 0x3956c25bu, 0x59f111f1u, 0x923f82a4u, 0xab1c5ed5u,
  0xd807aa98u, 0x12835b01u, 0x243185beu, 0x550c7dc3u, 0x72be5d74u, 0x80deb1feu, 0x9bdc06a7u, 0xc19bf174u,
  0xe49b69c1u, 0xefbe4786u, 0x0fc19dc6u, 0x240ca1ccu, 0x2de92c6fu, 0x4a7484aau, 0x5cb0a9dcu, 0x76f988dau,
  0x983e5152u, 0xa831c66du, 0xb00327c8u, 0xbf597fc7u, 0xc6e00bf3u, 0xd5a79147u, 0x06ca6351u, 0x14292967u,
  0x27b70a85u, 0x2e1b2138u, 0x4d2c6dfcu, 0x53380d13u, 0x650a7354u, 0x766a0abbu, 0x81c2c92eu, 0x92722c85u,
  0xa2bfe8a1u, 0xa81a664bu, 0xc24b8b70u, 0xc76c51a3u, 0xd192e819u, 0xd6990624u, 0xf40e3585u, 0x106aa070u,
  0x19a4c116u, 0x1e376c08u, 0x2748774cu, 0x34b0bcb5u, 0x391c0cb3u, 0x4ed8aa4au, 0x5b9cca4fu, 0x682e6ff3u,
  0x748f82eeu, 0x78a5636fu, 0x84c87814u, 0x8cc70208u, 0x90befffau, 0xa4506cebu, 0xbef9a3f7u, 0xc67178f2u
);

// Character lookup table (a-z = 0-25, 0-9 = 26-35, dash = 36)
const CHARS: array<u32, 37> = array<u32, 37>(
  0x61u, 0x62u, 0x63u, 0x64u, 0x65u, 0x66u, 0x67u, 0x68u, 0x69u, 0x6au, // a-j
  0x6bu, 0x6cu, 0x6du, 0x6eu, 0x6fu, 0x70u, 0x71u, 0x72u, 0x73u, 0x74u, // k-t
  0x75u, 0x76u, 0x77u, 0x78u, 0x79u, 0x7au,                             // u-z
  0x30u, 0x31u, 0x32u, 0x33u, 0x34u, 0x35u, 0x36u, 0x37u, 0x38u, 0x39u, // 0-9
  0x2du                                                                  // dash
);

struct Params {
  target_channel_hash: u32,
  batch_offset: u32,
  name_length: u32,
  batch_size: u32,
  target_mac: u32,           // First 2 bytes of target MAC (in high 16 bits)
  ciphertext_words: u32,     // Number of 32-bit words in ciphertext
  ciphertext_len_bits: u32,  // Length of ciphertext in bits
  verify_mac: u32,           // 1 to verify MAC, 0 to skip
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> match_count: atomic<u32>;
@group(0) @binding(2) var<storage, read_write> match_indices: array<u32>;
@group(0) @binding(3) var<storage, read> ciphertext: array<u32>; // Ciphertext data

fn rotr(x: u32, n: u32) -> u32 {
  return (x >> n) | (x << (32u - n));
}

fn ch(x: u32, y: u32, z: u32) -> u32 {
  return (x & y) ^ (~x & z);
}

fn maj(x: u32, y: u32, z: u32) -> u32 {
  return (x & y) ^ (x & z) ^ (y & z);
}

fn sigma0(x: u32) -> u32 {
  return rotr(x, 2u) ^ rotr(x, 13u) ^ rotr(x, 22u);
}

fn sigma1(x: u32) -> u32 {
  return rotr(x, 6u) ^ rotr(x, 11u) ^ rotr(x, 25u);
}

fn gamma0(x: u32) -> u32 {
  return rotr(x, 7u) ^ rotr(x, 18u) ^ (x >> 3u);
}

fn gamma1(x: u32) -> u32 {
  return rotr(x, 17u) ^ rotr(x, 19u) ^ (x >> 10u);
}

// Convert index to room name bytes, returns the hash as a u32 for the first byte check
fn index_to_room_name(idx: u32, length: u32, msg: ptr<function, array<u32, 16>>) -> bool {
  // Message starts with '#' (0x23)
  var byte_pos = 0u;
  var word_idx = 0u;
  var current_word = 0x23000000u; // '#' in big-endian position 0
  byte_pos = 1u;

  var remaining = idx;
  var prev_was_dash = false;

  // Generate room name from index
  for (var i = 0u; i < length; i++) {
    let char_count = select(37u, 36u, i == 0u || i == length - 1u); // no dash at start/end
    var char_idx = remaining % char_count;
    remaining = remaining / char_count;

    // Check for consecutive dashes (invalid)
    let is_dash = char_idx == 36u && i > 0u && i < length - 1u;
    if (is_dash && prev_was_dash) {
      return false; // Invalid: consecutive dashes
    }
    prev_was_dash = is_dash;

    // Map char index to actual character
    let c = CHARS[char_idx];

    // Pack byte into current word (big-endian)
    let shift = (3u - byte_pos % 4u) * 8u;
    if (byte_pos % 4u == 0u && byte_pos > 0u) {
      (*msg)[word_idx] = current_word;
      word_idx = word_idx + 1u;
      current_word = 0u;
    }
    current_word = current_word | (c << shift);
    byte_pos = byte_pos + 1u;
  }

  // Add padding: 0x80 followed by zeros, then length in bits
  let msg_len_bits = (length + 1u) * 8u; // +1 for '#'

  // Add 0x80 padding byte
  let shift = (3u - byte_pos % 4u) * 8u;
  if (byte_pos % 4u == 0u) {
    (*msg)[word_idx] = current_word;
    word_idx = word_idx + 1u;
    current_word = 0x80000000u;
  } else {
    current_word = current_word | (0x80u << shift);
  }
  byte_pos = byte_pos + 1u;

  // Store current word
  if (byte_pos % 4u == 0u || word_idx < 14u) {
    (*msg)[word_idx] = current_word;
    word_idx = word_idx + 1u;
  }

  // Zero-fill until word 14
  for (var i = word_idx; i < 14u; i++) {
    (*msg)[i] = 0u;
  }

  // Length in bits (64-bit, but we only use lower 32 bits for short messages)
  (*msg)[14u] = 0u;
  (*msg)[15u] = msg_len_bits;

  return true;
}

fn sha256_block(msg: ptr<function, array<u32, 16>>) -> array<u32, 8> {
  // Initialize hash values
  var h: array<u32, 8> = array<u32, 8>(
    0x6a09e667u, 0xbb67ae85u, 0x3c6ef372u, 0xa54ff53au,
    0x510e527fu, 0x9b05688cu, 0x1f83d9abu, 0x5be0cd19u
  );

  // Message schedule
  var w: array<u32, 64>;
  for (var i = 0u; i < 16u; i++) {
    w[i] = (*msg)[i];
  }
  for (var i = 16u; i < 64u; i++) {
    w[i] = gamma1(w[i-2u]) + w[i-7u] + gamma0(w[i-15u]) + w[i-16u];
  }

  // Compression
  var a = h[0]; var b = h[1]; var c = h[2]; var d = h[3];
  var e = h[4]; var f = h[5]; var g = h[6]; var hh = h[7];

  for (var i = 0u; i < 64u; i++) {
    let t1 = hh + sigma1(e) + ch(e, f, g) + K[i] + w[i];
    let t2 = sigma0(a) + maj(a, b, c);
    hh = g; g = f; f = e; e = d + t1;
    d = c; c = b; b = a; a = t1 + t2;
  }

  h[0] = h[0] + a; h[1] = h[1] + b; h[2] = h[2] + c; h[3] = h[3] + d;
  h[4] = h[4] + e; h[5] = h[5] + f; h[6] = h[6] + g; h[7] = h[7] + hh;

  return h;
}

// Compute SHA256 of the key (16 bytes) to get channel hash
fn sha256_key(key: array<u32, 4>) -> u32 {
  var msg: array<u32, 16>;

  // Key bytes (16 bytes = 4 words)
  msg[0] = key[0];
  msg[1] = key[1];
  msg[2] = key[2];
  msg[3] = key[3];

  // Padding: 0x80 followed by zeros
  msg[4] = 0x80000000u;
  for (var i = 5u; i < 14u; i++) {
    msg[i] = 0u;
  }

  // Length: 128 bits
  msg[14] = 0u;
  msg[15] = 128u;

  let hash = sha256_block(&msg);

  // Return first byte of hash (big-endian)
  return hash[0] >> 24u;
}

// HMAC-SHA256 for MAC verification
// Key is 16 bytes (4 words), padded to 32 bytes with zeros for MeshCore
// Returns first 2 bytes of HMAC (as u32 in high 16 bits)
fn hmac_sha256_mac(key: array<u32, 4>, ciphertext_len: u32) -> u32 {
  // HMAC: H((K' ^ opad) || H((K' ^ ipad) || message))
  // K' is 64 bytes (32 bytes key + 32 bytes zero padding for MeshCore, then padded to 64)
  // ipad = 0x36 repeated, opad = 0x5c repeated

  // Build padded key (64 bytes = 16 words)
  // MeshCore uses 32-byte secret: 16-byte key + 16 zero bytes
  var k_pad: array<u32, 16>;
  k_pad[0] = key[0];
  k_pad[1] = key[1];
  k_pad[2] = key[2];
  k_pad[3] = key[3];
  for (var i = 4u; i < 16u; i++) {
    k_pad[i] = 0u;
  }

  // Inner hash: SHA256((K' ^ ipad) || message)
  // First block: K' ^ ipad (64 bytes)
  var inner_block: array<u32, 16>;
  for (var i = 0u; i < 16u; i++) {
    inner_block[i] = k_pad[i] ^ 0x36363636u;
  }

  // Initialize hash state with first block
  var h: array<u32, 8> = sha256_block(&inner_block);

  // Process ciphertext blocks (continuing from h state)
  let ciphertext_words = params.ciphertext_words;
  var word_idx = 0u;

  // Process full 64-byte blocks of ciphertext
  while (word_idx + 16u <= ciphertext_words) {
    var block: array<u32, 16>;
    for (var i = 0u; i < 16u; i++) {
      block[i] = ciphertext[word_idx + i];
    }
    h = sha256_block_continue(&block, h);
    word_idx = word_idx + 16u;
  }

  // Final block with remaining ciphertext + padding
  var final_block: array<u32, 16>;
  var remaining = ciphertext_words - word_idx;
  for (var i = 0u; i < 16u; i++) {
    if (i < remaining) {
      final_block[i] = ciphertext[word_idx + i];
    } else if (i == remaining) {
      // Add 0x80 padding
      final_block[i] = 0x80000000u;
    } else {
      final_block[i] = 0u;
    }
  }

  // Add length (64 bytes of ipad + ciphertext length)
  let total_bits = 512u + params.ciphertext_len_bits;
  if (remaining < 14u) {
    final_block[14] = 0u;
    final_block[15] = total_bits;
    h = sha256_block_continue(&final_block, h);
  } else {
    // Need extra block for length
    h = sha256_block_continue(&final_block, h);
    var len_block: array<u32, 16>;
    for (var i = 0u; i < 14u; i++) {
      len_block[i] = 0u;
    }
    len_block[14] = 0u;
    len_block[15] = total_bits;
    h = sha256_block_continue(&len_block, h);
  }

  let inner_hash = h;

  // Outer hash: SHA256((K' ^ opad) || inner_hash)
  var outer_block: array<u32, 16>;
  for (var i = 0u; i < 16u; i++) {
    outer_block[i] = k_pad[i] ^ 0x5c5c5c5cu;
  }
  h = sha256_block(&outer_block);

  // Second block: inner_hash (32 bytes) + padding
  var hash_block: array<u32, 16>;
  for (var i = 0u; i < 8u; i++) {
    hash_block[i] = inner_hash[i];
  }
  hash_block[8] = 0x80000000u;
  for (var i = 9u; i < 14u; i++) {
    hash_block[i] = 0u;
  }
  hash_block[14] = 0u;
  hash_block[15] = 512u + 256u; // 64 bytes opad + 32 bytes inner hash

  h = sha256_block_continue(&hash_block, h);

  // Return first 2 bytes (high 16 bits of first word)
  return h[0] & 0xFFFF0000u;
}

// SHA256 block computation continuing from existing state
fn sha256_block_continue(msg: ptr<function, array<u32, 16>>, h_in: array<u32, 8>) -> array<u32, 8> {
  var h = h_in;

  // Message schedule
  var w: array<u32, 64>;
  for (var i = 0u; i < 16u; i++) {
    w[i] = (*msg)[i];
  }
  for (var i = 16u; i < 64u; i++) {
    w[i] = gamma1(w[i-2u]) + w[i-7u] + gamma0(w[i-15u]) + w[i-16u];
  }

  // Compression
  var a = h[0]; var b = h[1]; var c = h[2]; var d = h[3];
  var e = h[4]; var f = h[5]; var g = h[6]; var hh = h[7];

  for (var i = 0u; i < 64u; i++) {
    let t1 = hh + sigma1(e) + ch(e, f, g) + K[i] + w[i];
    let t2 = sigma0(a) + maj(a, b, c);
    hh = g; g = f; f = e; e = d + t1;
    d = c; c = b; b = a; a = t1 + t2;
  }

  h[0] = h[0] + a; h[1] = h[1] + b; h[2] = h[2] + c; h[3] = h[3] + d;
  h[4] = h[4] + e; h[5] = h[5] + f; h[6] = h[6] + g; h[7] = h[7] + hh;

  return h;
}

// Process a single candidate and record match if found
fn process_candidate(name_idx: u32) {
  // Generate message for this room name
  var msg: array<u32, 16>;
  let valid = index_to_room_name(name_idx, params.name_length, &msg);

  if (!valid) {
    return;
  }

  // Compute SHA256("#roomname") - this gives us the key
  let key_hash = sha256_block(&msg);

  // Take first 16 bytes (4 words) as the key
  var key: array<u32, 4>;
  key[0] = key_hash[0];
  key[1] = key_hash[1];
  key[2] = key_hash[2];
  key[3] = key_hash[3];

  // Compute SHA256(key) to get channel hash
  let channel_hash = sha256_key(key);

  // Check if channel hash matches target
  if (channel_hash != params.target_channel_hash) {
    return;
  }

  // Channel hash matches - verify MAC if enabled
  if (params.verify_mac == 1u) {
    let computed_mac = hmac_sha256_mac(key, params.ciphertext_len_bits);
    if (computed_mac != params.target_mac) {
      return;
    }
  }

  // Found a match - record the index
  let match_idx = atomicAdd(&match_count, 1u);
  if (match_idx < 1024u) { // Limit stored matches
    match_indices[match_idx] = name_idx;
  }
}

// Each thread processes 32 candidates to amortize thread overhead
const CANDIDATES_PER_THREAD: u32 = 32u;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let base_idx = global_id.x * CANDIDATES_PER_THREAD;

  for (var i = 0u; i < CANDIDATES_PER_THREAD; i++) {
    let idx = base_idx + i;
    if (idx >= params.batch_size) {
      return;
    }
    let name_idx = params.batch_offset + idx;
    process_candidate(name_idx);
  }
}
`}async init(){if(!navigator.gpu)return console.warn(`WebGPU not supported`),!1;try{let e=await navigator.gpu.requestAdapter();if(!e)return console.warn(`No GPU adapter found`),!1;this.device=await e.requestDevice(),this.bindGroupLayout=this.device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}}]}),this.paramsBuffer=this.device.createBuffer({size:32,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.matchCountBuffer=this.device.createBuffer({size:4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.matchIndicesBuffer=this.device.createBuffer({size:4096,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC});for(let e=0;e<2;e++)this.matchCountReadBuffers[e]=this.device.createBuffer({size:4,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.matchIndicesReadBuffers[e]=this.device.createBuffer({size:4096,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});let t=this.device.createShaderModule({code:this.shaderCode}),n=this.device.createPipelineLayout({bindGroupLayouts:[this.bindGroupLayout]});return this.pipeline=this.device.createComputePipeline({layout:n,compute:{module:t,entryPoint:`main`}}),!0}catch(e){return console.error(`WebGPU initialization failed:`,e),!1}}isAvailable(){return this.device!==null&&this.pipeline!==null}indexToRoomName(e,t){return K(t,e)}countNamesForLength(e){return se(e)}async runBatch(t,n,r,i,a,o){if(!this.device||!this.pipeline||!this.bindGroupLayout||!this.paramsBuffer||!this.matchCountBuffer||!this.matchIndicesBuffer||!this.matchCountReadBuffers[0]||!this.matchCountReadBuffers[1]||!this.matchIndicesReadBuffers[0]||!this.matchIndicesReadBuffers[1])throw Error(`GPU not initialized`);let s=this.currentReadBufferIndex;this.currentReadBufferIndex=1-this.currentReadBufferIndex;let c=this.matchCountReadBuffers[s],l=this.matchIndicesReadBuffers[s],u=a&&o?1:0,d,f=0,p=0;if(u){let e=new Uint8Array(a.length/2);for(let t=0;t<e.length;t++)e[t]=parseInt(a.substr(t*2,2),16);f=e.length*8;let t=Math.ceil(e.length/4)*4,n=new Uint8Array(t);n.set(e),d=new Uint32Array(t/4);for(let e=0;e<d.length;e++)d[e]=n[e*4]<<24|n[e*4+1]<<16|n[e*4+2]<<8|n[e*4+3];let r=parseInt(o.substr(0,2),16),i=parseInt(o.substr(2,2),16);p=r<<24|i<<16}else d=new Uint32Array([0]);let m=Math.max(d.length*4,4);(!this.ciphertextBuffer||this.ciphertextBufferSize<m)&&(this.ciphertextBuffer&&this.ciphertextBuffer.destroy(),this.ciphertextBuffer=this.device.createBuffer({size:m,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.ciphertextBufferSize=m,this.bindGroupDirty=!0);let h=new Uint32Array([t,r,n,i,p,d.length,f,u]);this.device.queue.writeBuffer(this.paramsBuffer,0,h),this.device.queue.writeBuffer(this.ciphertextBuffer,0,d),this.device.queue.writeBuffer(this.matchCountBuffer,0,e.ZERO_DATA),(this.bindGroupDirty||!this.bindGroup)&&(this.bindGroup=this.device.createBindGroup({layout:this.bindGroupLayout,entries:[{binding:0,resource:{buffer:this.paramsBuffer}},{binding:1,resource:{buffer:this.matchCountBuffer}},{binding:2,resource:{buffer:this.matchIndicesBuffer}},{binding:3,resource:{buffer:this.ciphertextBuffer}}]}),this.bindGroupDirty=!1);let g=this.device.createCommandEncoder(),_=g.beginComputePass();_.setPipeline(this.pipeline),_.setBindGroup(0,this.bindGroup),_.dispatchWorkgroups(Math.ceil(i/8192)),_.end(),g.copyBufferToBuffer(this.matchCountBuffer,0,c,0,4),g.copyBufferToBuffer(this.matchIndicesBuffer,0,l,0,4096),this.device.queue.submit([g.finish()]),await c.mapAsync(GPUMapMode.READ);let v=new Uint32Array(c.getMappedRange())[0];c.unmap();let y=[];if(v>0){await l.mapAsync(GPUMapMode.READ);let e=new Uint32Array(l.getMappedRange());for(let t=0;t<Math.min(v,1024);t++)y.push(e[t]);l.unmap()}return y}destroy(){this.paramsBuffer?.destroy(),this.matchCountBuffer?.destroy(),this.matchIndicesBuffer?.destroy(),this.ciphertextBuffer?.destroy(),this.matchCountReadBuffers[0]?.destroy(),this.matchCountReadBuffers[1]?.destroy(),this.matchIndicesReadBuffers[0]?.destroy(),this.matchIndicesReadBuffers[1]?.destroy(),this.paramsBuffer=null,this.matchCountBuffer=null,this.matchIndicesBuffer=null,this.ciphertextBuffer=null,this.ciphertextBufferSize=0,this.matchCountReadBuffers=[null,null],this.matchIndicesReadBuffers=[null,null],this.currentReadBufferIndex=0,this.bindGroup=null,this.bindGroupDirty=!0,this.device&&=(this.device.destroy(),null),this.pipeline=null,this.bindGroupLayout=null}};le.ZERO_DATA=new Uint32Array([0]);function ue(){return typeof navigator<`u`&&`gpu`in navigator}var Q=class e{constructor(){this.device=null,this.pipeline=null,this.bindGroupLayout=null,this.paramsBuffer=null,this.matchCountBuffer=null,this.matchIBuffer=null,this.matchJBuffer=null,this.ciphertextBuffer=null,this.wordDataBuffer=null,this.wordOffsetsBuffer=null,this.matchCountReadBuffer=null,this.matchIReadBuffer=null,this.matchJReadBuffer=null,this.wordCount=0,this.ciphertextBufferSize=0,this.shaderCode=`
// SHA256 round constants
const K: array<u32, 64> = array<u32, 64>(
  0x428a2f98u, 0x71374491u, 0xb5c0fbcfu, 0xe9b5dba5u, 0x3956c25bu, 0x59f111f1u, 0x923f82a4u, 0xab1c5ed5u,
  0xd807aa98u, 0x12835b01u, 0x243185beu, 0x550c7dc3u, 0x72be5d74u, 0x80deb1feu, 0x9bdc06a7u, 0xc19bf174u,
  0xe49b69c1u, 0xefbe4786u, 0x0fc19dc6u, 0x240ca1ccu, 0x2de92c6fu, 0x4a7484aau, 0x5cb0a9dcu, 0x76f988dau,
  0x983e5152u, 0xa831c66du, 0xb00327c8u, 0xbf597fc7u, 0xc6e00bf3u, 0xd5a79147u, 0x06ca6351u, 0x14292967u,
  0x27b70a85u, 0x2e1b2138u, 0x4d2c6dfcu, 0x53380d13u, 0x650a7354u, 0x766a0abbu, 0x81c2c92eu, 0x92722c85u,
  0xa2bfe8a1u, 0xa81a664bu, 0xc24b8b70u, 0xc76c51a3u, 0xd192e819u, 0xd6990624u, 0xf40e3585u, 0x106aa070u,
  0x19a4c116u, 0x1e376c08u, 0x2748774cu, 0x34b0bcb5u, 0x391c0cb3u, 0x4ed8aa4au, 0x5b9cca4fu, 0x682e6ff3u,
  0x748f82eeu, 0x78a5636fu, 0x84c87814u, 0x8cc70208u, 0x90befffau, 0xa4506cebu, 0xbef9a3f7u, 0xc67178f2u
);

// Pre-computed HMAC ipad/opad XOR states for common key padding (0x36/0x5c repeated)
const IPAD_XOR: u32 = 0x36363636u;
const OPAD_XOR: u32 = 0x5c5c5c5cu;

struct Params {
  target_channel_hash: u32,
  word_count: u32,
  i_start: u32,           // Starting i index (row) - computed on CPU from 64-bit offset
  j_start: u32,           // Starting j index (col) - computed on CPU from 64-bit offset
  batch_size: u32,
  target_mac: u32,
  ciphertext_words: u32,
  ciphertext_len_bits: u32,
  max_combined_len: u32,
  _padding: u32,
}

@group(0) @binding(0) var<uniform> params: Params;
@group(0) @binding(1) var<storage, read_write> match_count: atomic<u32>;
@group(0) @binding(2) var<storage, read_write> match_i: array<u32>;  // Separate array for i indices
@group(0) @binding(3) var<storage, read_write> match_j: array<u32>;  // Separate array for j indices
@group(0) @binding(4) var<storage, read> ciphertext: array<u32>;
@group(0) @binding(5) var<storage, read> word_data: array<u32>;
@group(0) @binding(6) var<storage, read> word_offsets: array<u32>;

// Inline bit rotation for better performance
fn rotr(x: u32, n: u32) -> u32 {
  return (x >> n) | (x << (32u - n));
}

// SHA256 compression function - processes one 64-byte block
// Takes mutable state h and message block msg
fn sha256_compress(h: ptr<function, array<u32, 8>>, msg: ptr<function, array<u32, 16>>) {
  var w: array<u32, 64>;

  // Load message into first 16 words
  w[0] = (*msg)[0]; w[1] = (*msg)[1]; w[2] = (*msg)[2]; w[3] = (*msg)[3];
  w[4] = (*msg)[4]; w[5] = (*msg)[5]; w[6] = (*msg)[6]; w[7] = (*msg)[7];
  w[8] = (*msg)[8]; w[9] = (*msg)[9]; w[10] = (*msg)[10]; w[11] = (*msg)[11];
  w[12] = (*msg)[12]; w[13] = (*msg)[13]; w[14] = (*msg)[14]; w[15] = (*msg)[15];

  // Extend message schedule
  for (var i = 16u; i < 64u; i++) {
    let s0 = rotr(w[i-15u], 7u) ^ rotr(w[i-15u], 18u) ^ (w[i-15u] >> 3u);
    let s1 = rotr(w[i-2u], 17u) ^ rotr(w[i-2u], 19u) ^ (w[i-2u] >> 10u);
    w[i] = w[i-16u] + s0 + w[i-7u] + s1;
  }

  var a = (*h)[0]; var b = (*h)[1]; var c = (*h)[2]; var d = (*h)[3];
  var e = (*h)[4]; var f = (*h)[5]; var g = (*h)[6]; var hv = (*h)[7];

  // Main compression loop
  for (var i = 0u; i < 64u; i++) {
    let S1 = rotr(e, 6u) ^ rotr(e, 11u) ^ rotr(e, 25u);
    let ch = (e & f) ^ (~e & g);
    let t1 = hv + S1 + ch + K[i] + w[i];
    let S0 = rotr(a, 2u) ^ rotr(a, 13u) ^ rotr(a, 22u);
    let maj = (a & b) ^ (a & c) ^ (b & c);
    let t2 = S0 + maj;
    hv = g; g = f; f = e; e = d + t1;
    d = c; c = b; b = a; a = t1 + t2;
  }

  (*h)[0] += a; (*h)[1] += b; (*h)[2] += c; (*h)[3] += d;
  (*h)[4] += e; (*h)[5] += f; (*h)[6] += g; (*h)[7] += hv;
}

// Initialize SHA256 state
fn sha256_init() -> array<u32, 8> {
  return array<u32, 8>(
    0x6a09e667u, 0xbb67ae85u, 0x3c6ef372u, 0xa54ff53au,
    0x510e527fu, 0x9b05688cu, 0x1f83d9abu, 0x5be0cd19u
  );
}

// Compute channel hash from 16-byte key
fn compute_channel_hash(key: array<u32, 4>) -> u32 {
  var h = sha256_init();
  var msg: array<u32, 16>;
  msg[0] = key[0]; msg[1] = key[1]; msg[2] = key[2]; msg[3] = key[3];
  msg[4] = 0x80000000u;
  msg[5] = 0u; msg[6] = 0u; msg[7] = 0u; msg[8] = 0u; msg[9] = 0u;
  msg[10] = 0u; msg[11] = 0u; msg[12] = 0u; msg[13] = 0u; msg[14] = 0u;
  msg[15] = 128u;
  sha256_compress(&h, &msg);
  return h[0] >> 24u;
}

// HMAC-SHA256 with precomputed ipad/opad states (optimization from OpenCL version)
// Returns first 2 bytes of HMAC as u32 (in high 16 bits)
fn hmac_sha256_optimized(key: array<u32, 4>) -> u32 {
  // Precompute ipad state: SHA256 state after processing (key XOR ipad)
  var h_ipad = sha256_init();
  var ipad_block: array<u32, 16>;
  ipad_block[0] = key[0] ^ IPAD_XOR;
  ipad_block[1] = key[1] ^ IPAD_XOR;
  ipad_block[2] = key[2] ^ IPAD_XOR;
  ipad_block[3] = key[3] ^ IPAD_XOR;
  ipad_block[4] = IPAD_XOR; ipad_block[5] = IPAD_XOR; ipad_block[6] = IPAD_XOR; ipad_block[7] = IPAD_XOR;
  ipad_block[8] = IPAD_XOR; ipad_block[9] = IPAD_XOR; ipad_block[10] = IPAD_XOR; ipad_block[11] = IPAD_XOR;
  ipad_block[12] = IPAD_XOR; ipad_block[13] = IPAD_XOR; ipad_block[14] = IPAD_XOR; ipad_block[15] = IPAD_XOR;
  sha256_compress(&h_ipad, &ipad_block);

  // Process ciphertext with ipad state
  var h = h_ipad;
  let ct_words = params.ciphertext_words;
  var word_idx = 0u;

  // Process full blocks
  while (word_idx + 16u <= ct_words) {
    var block: array<u32, 16>;
    block[0] = ciphertext[word_idx]; block[1] = ciphertext[word_idx+1u];
    block[2] = ciphertext[word_idx+2u]; block[3] = ciphertext[word_idx+3u];
    block[4] = ciphertext[word_idx+4u]; block[5] = ciphertext[word_idx+5u];
    block[6] = ciphertext[word_idx+6u]; block[7] = ciphertext[word_idx+7u];
    block[8] = ciphertext[word_idx+8u]; block[9] = ciphertext[word_idx+9u];
    block[10] = ciphertext[word_idx+10u]; block[11] = ciphertext[word_idx+11u];
    block[12] = ciphertext[word_idx+12u]; block[13] = ciphertext[word_idx+13u];
    block[14] = ciphertext[word_idx+14u]; block[15] = ciphertext[word_idx+15u];
    sha256_compress(&h, &block);
    word_idx += 16u;
  }

  // Final block with remaining ciphertext + padding
  var final_block: array<u32, 16>;
  let remaining = ct_words - word_idx;
  for (var i = 0u; i < 16u; i++) {
    if (i < remaining) {
      final_block[i] = ciphertext[word_idx + i];
    } else if (i == remaining) {
      final_block[i] = 0x80000000u;
    } else {
      final_block[i] = 0u;
    }
  }

  let total_bits = 512u + params.ciphertext_len_bits;
  if (remaining < 14u) {
    final_block[14] = 0u;
    final_block[15] = total_bits;
    sha256_compress(&h, &final_block);
  } else {
    sha256_compress(&h, &final_block);
    var len_block: array<u32, 16>;
    for (var i = 0u; i < 14u; i++) { len_block[i] = 0u; }
    len_block[14] = 0u;
    len_block[15] = total_bits;
    sha256_compress(&h, &len_block);
  }

  // Inner hash complete, now outer hash
  // Precompute opad state
  var h_opad = sha256_init();
  var opad_block: array<u32, 16>;
  opad_block[0] = key[0] ^ OPAD_XOR;
  opad_block[1] = key[1] ^ OPAD_XOR;
  opad_block[2] = key[2] ^ OPAD_XOR;
  opad_block[3] = key[3] ^ OPAD_XOR;
  opad_block[4] = OPAD_XOR; opad_block[5] = OPAD_XOR; opad_block[6] = OPAD_XOR; opad_block[7] = OPAD_XOR;
  opad_block[8] = OPAD_XOR; opad_block[9] = OPAD_XOR; opad_block[10] = OPAD_XOR; opad_block[11] = OPAD_XOR;
  opad_block[12] = OPAD_XOR; opad_block[13] = OPAD_XOR; opad_block[14] = OPAD_XOR; opad_block[15] = OPAD_XOR;
  sha256_compress(&h_opad, &opad_block);

  // Final HMAC block: inner_hash + padding
  var hash_block: array<u32, 16>;
  hash_block[0] = h[0]; hash_block[1] = h[1]; hash_block[2] = h[2]; hash_block[3] = h[3];
  hash_block[4] = h[4]; hash_block[5] = h[5]; hash_block[6] = h[6]; hash_block[7] = h[7];
  hash_block[8] = 0x80000000u;
  hash_block[9] = 0u; hash_block[10] = 0u; hash_block[11] = 0u;
  hash_block[12] = 0u; hash_block[13] = 0u; hash_block[14] = 0u;
  hash_block[15] = 512u + 256u;
  sha256_compress(&h_opad, &hash_block);

  return h_opad[0] & 0xFFFF0000u;
}

// Read a byte from packed word data (big-endian within u32)
fn read_byte(byte_offset: u32) -> u32 {
  let word_idx = byte_offset >> 2u;
  let byte_in_word = byte_offset & 3u;
  let word = word_data[word_idx];
  return (word >> ((3u - byte_in_word) << 3u)) & 0xFFu;
}

// Process a single word pair
fn process_word_pair(word1_idx: u32, word2_idx: u32) -> bool {
  let offset_len1 = word_offsets[word1_idx];
  let offset1 = offset_len1 >> 8u;    // 24 bits for offset (up to 16M bytes)
  let len1 = offset_len1 & 0xFFu;     // 8 bits for length (up to 255 chars)

  let offset_len2 = word_offsets[word2_idx];
  let offset2 = offset_len2 >> 8u;
  let len2 = offset_len2 & 0xFFu;

  let combined_len = len1 + len2;
  if (combined_len > params.max_combined_len) {
    return false;
  }

  // Check for consecutive dashes at join point
  if (len1 > 0u && len2 > 0u) {
    let last1 = read_byte(offset1 + len1 - 1u);
    let first2 = read_byte(offset2);
    if (last1 == 0x2du && first2 == 0x2du) {
      return false;
    }
  }

  // Build message: "#" + word1 + word2
  var msg: array<u32, 16>;
  for (var i = 0u; i < 16u; i++) { msg[i] = 0u; }

  let total_len = 1u + combined_len;
  var byte_pos = 0u;
  var current_word = 0x23000000u;  // '#' at position 0
  byte_pos = 1u;

  // Copy word1
  for (var i = 0u; i < len1; i++) {
    let c = read_byte(offset1 + i);
    let shift = (3u - (byte_pos & 3u)) << 3u;
    current_word |= c << shift;
    byte_pos++;
    if ((byte_pos & 3u) == 0u) {
      msg[(byte_pos >> 2u) - 1u] = current_word;
      current_word = 0u;
    }
  }

  // Copy word2
  for (var i = 0u; i < len2; i++) {
    let c = read_byte(offset2 + i);
    let shift = (3u - (byte_pos & 3u)) << 3u;
    current_word |= c << shift;
    byte_pos++;
    if ((byte_pos & 3u) == 0u) {
      msg[(byte_pos >> 2u) - 1u] = current_word;
      current_word = 0u;
    }
  }

  // Add 0x80 padding
  let shift = (3u - (byte_pos & 3u)) << 3u;
  current_word |= 0x80u << shift;
  msg[(byte_pos) >> 2u] = current_word;
  msg[15] = total_len << 3u;

  // Compute key = SHA256("#" + word1 + word2)
  var h = sha256_init();
  sha256_compress(&h, &msg);

  let key = array<u32, 4>(h[0], h[1], h[2], h[3]);

  // Check channel hash first (fast rejection)
  if (compute_channel_hash(key) != params.target_channel_hash) {
    return false;
  }

  // Verify MAC (expensive, only if channel hash matches)
  return hmac_sha256_optimized(key) == params.target_mac;
}

// Process multiple pairs per thread for better throughput
const PAIRS_PER_THREAD: u32 = 32u;

@compute @workgroup_size(256)
fn main(@builtin(global_invocation_id) global_id: vec3<u32>) {
  let base_idx = global_id.x * PAIRS_PER_THREAD;
  let word_count = params.word_count;
  let batch_size = params.batch_size;

  // i_start and j_start are computed on CPU from 64-bit batch_offset
  // This avoids needing 64-bit math in WGSL
  let i_start = params.i_start;
  let j_start = params.j_start;

  for (var p = 0u; p < PAIRS_PER_THREAD; p++) {
    let offset = base_idx + p;
    if (offset >= batch_size) { return; }

    // Compute actual (i, j) from starting position + offset
    // offset = local_i * word_count + local_j where local_j < word_count
    let total_j = j_start + offset;
    let extra_i = total_j / word_count;
    let i = i_start + extra_i;
    let j = total_j % word_count;

    if (i >= word_count) { return; }

    if (process_word_pair(i, j)) {
      let idx = atomicAdd(&match_count, 1u);
      if (idx < 1024u) {
        match_i[idx] = i;
        match_j[idx] = j;
      }
    }
  }
}
`}async init(){if(!navigator.gpu)return!1;try{let e=await navigator.gpu.requestAdapter();if(!e)return!1;this.device=await e.requestDevice(),this.bindGroupLayout=this.device.createBindGroupLayout({entries:[{binding:0,visibility:GPUShaderStage.COMPUTE,buffer:{type:`uniform`}},{binding:1,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:2,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:3,visibility:GPUShaderStage.COMPUTE,buffer:{type:`storage`}},{binding:4,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:5,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}},{binding:6,visibility:GPUShaderStage.COMPUTE,buffer:{type:`read-only-storage`}}]}),this.paramsBuffer=this.device.createBuffer({size:40,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.matchCountBuffer=this.device.createBuffer({size:4,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST}),this.matchIBuffer=this.device.createBuffer({size:4096,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),this.matchJBuffer=this.device.createBuffer({size:4096,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC}),this.matchCountReadBuffer=this.device.createBuffer({size:4,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.matchIReadBuffer=this.device.createBuffer({size:4096,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.matchJReadBuffer=this.device.createBuffer({size:4096,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});let t=this.device.createShaderModule({code:this.shaderCode}),n=this.device.createPipelineLayout({bindGroupLayouts:[this.bindGroupLayout]});return this.pipeline=this.device.createComputePipeline({layout:n,compute:{module:t,entryPoint:`main`}}),!0}catch(e){return console.error(`WebGPU word pairs initialization failed:`,e),!1}}uploadWords(e){if(!this.device)throw Error(`GPU not initialized`);this.wordCount=e.length;let t=0;for(let n of e)t+=n.length;let n=new Uint8Array(Math.ceil(t/4)*4),r=new Uint32Array(e.length),i=0;for(let t=0;t<e.length;t++){let a=e[t];r[t]=i<<8|a.length;for(let e=0;e<a.length;e++)n[i++]=a.charCodeAt(e)}let a=new Uint32Array(Math.ceil(t/4));for(let e=0;e<a.length;e++)a[e]=n[e*4]<<24|n[e*4+1]<<16|n[e*4+2]<<8|n[e*4+3];this.wordDataBuffer&&this.wordDataBuffer.destroy(),this.wordOffsetsBuffer&&this.wordOffsetsBuffer.destroy(),this.wordDataBuffer=this.device.createBuffer({size:Math.max(a.byteLength,4),usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(this.wordDataBuffer,0,a),this.wordOffsetsBuffer=this.device.createBuffer({size:r.byteLength,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.device.queue.writeBuffer(this.wordOffsetsBuffer,0,r)}async runBatch(t,n,r,i,a){if(!this.device||!this.pipeline||!this.bindGroupLayout||!this.paramsBuffer||!this.matchCountBuffer||!this.matchIBuffer||!this.matchJBuffer||!this.matchCountReadBuffer||!this.matchIReadBuffer||!this.matchJReadBuffer||!this.wordDataBuffer||!this.wordOffsetsBuffer)throw Error(`GPU not initialized or words not uploaded`);let o=new Uint8Array(i.length/2);for(let e=0;e<o.length;e++)o[e]=parseInt(i.substr(e*2,2),16);let s=o.length*8,c=Math.ceil(o.length/4)*4,l=new Uint8Array(c);l.set(o);let u=new Uint32Array(c/4);for(let e=0;e<u.length;e++)u[e]=l[e*4]<<24|l[e*4+1]<<16|l[e*4+2]<<8|l[e*4+3];let d=parseInt(a.substr(0,2),16),f=parseInt(a.substr(2,2),16),p=d<<24|f<<16,m=Math.max(u.length*4,4);(!this.ciphertextBuffer||this.ciphertextBufferSize<m)&&(this.ciphertextBuffer&&this.ciphertextBuffer.destroy(),this.ciphertextBuffer=this.device.createBuffer({size:m,usage:GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this.ciphertextBufferSize=m);let h=Math.floor(n/this.wordCount),g=n%this.wordCount,_=new Uint32Array([t,this.wordCount,h,g,r,p,u.length,s,30,0]);this.device.queue.writeBuffer(this.paramsBuffer,0,_),this.device.queue.writeBuffer(this.ciphertextBuffer,0,u),this.device.queue.writeBuffer(this.matchCountBuffer,0,e.ZERO_DATA);let v=this.device.createBindGroup({layout:this.bindGroupLayout,entries:[{binding:0,resource:{buffer:this.paramsBuffer}},{binding:1,resource:{buffer:this.matchCountBuffer}},{binding:2,resource:{buffer:this.matchIBuffer}},{binding:3,resource:{buffer:this.matchJBuffer}},{binding:4,resource:{buffer:this.ciphertextBuffer}},{binding:5,resource:{buffer:this.wordDataBuffer}},{binding:6,resource:{buffer:this.wordOffsetsBuffer}}]}),y=this.device.createCommandEncoder(),b=y.beginComputePass();b.setPipeline(this.pipeline),b.setBindGroup(0,v),b.dispatchWorkgroups(Math.ceil(r/8192)),b.end(),y.copyBufferToBuffer(this.matchCountBuffer,0,this.matchCountReadBuffer,0,4),y.copyBufferToBuffer(this.matchIBuffer,0,this.matchIReadBuffer,0,4096),y.copyBufferToBuffer(this.matchJBuffer,0,this.matchJReadBuffer,0,4096),this.device.queue.submit([y.finish()]),await this.matchCountReadBuffer.mapAsync(GPUMapMode.READ);let x=new Uint32Array(this.matchCountReadBuffer.getMappedRange())[0];this.matchCountReadBuffer.unmap();let S=[];if(x>0){await this.matchIReadBuffer.mapAsync(GPUMapMode.READ),await this.matchJReadBuffer.mapAsync(GPUMapMode.READ);let e=new Uint32Array(this.matchIReadBuffer.getMappedRange()),t=new Uint32Array(this.matchJReadBuffer.getMappedRange());for(let n=0;n<Math.min(x,1024);n++)S.push([e[n],t[n]]);this.matchIReadBuffer.unmap(),this.matchJReadBuffer.unmap()}return S}getWordCount(){return this.wordCount}destroy(){this.paramsBuffer?.destroy(),this.matchCountBuffer?.destroy(),this.matchIBuffer?.destroy(),this.matchJBuffer?.destroy(),this.ciphertextBuffer?.destroy(),this.wordDataBuffer?.destroy(),this.wordOffsetsBuffer?.destroy(),this.matchCountReadBuffer?.destroy(),this.matchIReadBuffer?.destroy(),this.matchJReadBuffer?.destroy(),this.device&&=(this.device.destroy(),null),this.pipeline=null,this.bindGroupLayout=null}};Q.ZERO_DATA=new Uint32Array([0]);var de=class{runBatch(e,t,n,r,i,a){let o=[],s=e.toString(16).padStart(2,`0`),c=!!(i&&a);for(let e=0;e<r;e++){let r=n+e,l=K(t,r);if(!l)continue;let u=q(`#`+l);J(u)===s&&(!c||Y(i,a,u))&&o.push(r)}return o}destroy(){}},fe=/^[a-z0-9-]+$/,pe=/^[a-z0-9].*[a-z0-9]$|^[a-z0-9]$/,me=/--/;function he(e){return!(!e||e.length===0||!fe.test(e)||e.length>1&&!pe.test(e)||me.test(e))}var ge=class{constructor(){this.gpuInstance=null,this.gpuWordPairs=null,this.cpuInstance=null,this.wordlist=[],this.abortFlag=!1,this.useTimestampFilter=!0,this.useUtf8Filter=!0,this.useSenderFilter=!0,this.validSeconds=ae,this.useCpu=!1}async loadWordlist(e){let t=await fetch(e);if(!t.ok)throw Error(`Failed to load wordlist: ${t.status} ${t.statusText}`);let n=(await t.text()).split(`
`).map(e=>e.trim().toLowerCase()).filter(e=>e.length>0);this.wordlist=n.filter(he)}setWordlist(e){this.wordlist=e.map(e=>e.trim().toLowerCase()).filter(he)}abort(){this.abortFlag=!0}isGpuAvailable(){return ue()}async decodePacket(e){let t=e.trim().replace(/\s+/g,``).replace(/^0x/i,``);if(!t||!/^[0-9a-fA-F]+$/.test(t))return null;try{let e=(await H.MeshCorePacketDecoder.decodeWithVerification(t,{})).payload?.decoded;return!e?.channelHash||!e?.ciphertext||!e?.cipherMac?null:{channelHash:e.channelHash.toLowerCase(),ciphertext:e.ciphertext.toLowerCase(),cipherMac:e.cipherMac.toLowerCase(),isGroupText:!0}}catch{return null}}async crack(e,t,n){this.abortFlag=!1,this.useTimestampFilter=t?.useTimestampFilter??!0,this.useUtf8Filter=t?.useUtf8Filter??!0,this.useSenderFilter=t?.useSenderFilter??!0,this.validSeconds=t?.validSeconds??2592e3,this.useCpu=t?.forceCpu??!1;let r=t?.maxLength??8,i=t?.startingLength??1,a=t?.useDictionary??!0,o=t?.useTwoWordCombinations??!1,s=t?.startFromType??`bruteforce`,c=e.toLowerCase(),l=await this.decodePacket(c);if(!l)return{found:!1,error:`Invalid packet or not a GroupText packet`};let{channelHash:u,ciphertext:d,cipherMac:f}=l,p=parseInt(u,16);this.useCpu?this.cpuInstance||=new de:this.gpuInstance||(this.gpuInstance=new le,await this.gpuInstance.init()||(this.useCpu=!0,this.cpuInstance=new de));let m=performance.now(),h=0,g=performance.now(),_=i,v=0,y=0,b=!1,x=!1,S=0,C=0;if(t?.startFrom){let e=t.startFrom.toLowerCase();if(s===`dictionary`){let t=this.wordlist.indexOf(e);t>=0&&(y=t+1)}else if(s===`dictionary-pair`){b=!0;let n=e.indexOf(`+`);n>0&&(t._pairResumeWord1=e.substring(0,n),t._pairResumeWord2=e.substring(n+1))}else{b=!0,x=!0;let t=oe(e);t&&(_=Math.max(i,t.length),v=t.index+1,v>=X(_)&&(_++,v=0))}}let w=0;a&&!b&&this.wordlist.length>0&&(w+=this.wordlist.length-y);let T=[],E=[],D=0,O=[],k=[];if(a&&o&&!x&&this.wordlist.length>0){T=this.wordlist.filter(e=>e.length<=15),E=T.map(e=>e.length);let e=t;if(e._pairResumeWord1&&e._pairResumeWord2){let t=T.indexOf(e._pairResumeWord1),n=T.indexOf(e._pairResumeWord2);t>=0&&n>=0&&(S=t,C=n+1,C>=T.length&&(S++,C=0))}O=Array(16).fill(0);for(let e of E)O[e]++;k=Array(31).fill(0);let n=0;for(let e=0;e<=30;e++)e<=15&&(n+=O[e]),k[e]=n;for(let e=S;e<T.length;e++){let t=30-E[e],n=k[Math.min(t,15)];D+=e===S&&C>0?Math.max(0,n-C):n}w+=D}for(let e=_;e<=r;e++)w+=X(e);w-=v;let A=(e,t,r)=>{if(!n)return;let i=(performance.now()-m)/1e3,a=i>0?Math.round(h/i):0,o=w-h,s=a>0?o/a:0;n({checked:h,total:w,percent:w>0?Math.min(100,h/w*100):0,rateKeysPerSec:a,etaSeconds:s,elapsedSeconds:i,currentLength:t,currentPosition:r,phase:e})},j=e=>{if(!Y(d,f,e))return{valid:!1};let t=H.ChannelCrypto.decryptGroupTextMessage(d,f,e);return!t.success||!t.data||this.useTimestampFilter&&!ce(t.data.timestamp,this.validSeconds)||this.useUtf8Filter&&!Z(t.data.message)||this.useSenderFilter&&!t.data.sender?{valid:!1}:{valid:!0,message:t.data.sender?`${t.data.sender}: ${t.data.message}`:t.data.message}};if(!b&&y===0&&_===i&&v===0&&(A(`public-key`,0,ie),u===J(`8b3387e9c5cdea6ac9e5edbaa115cd72`))){let e=j(G);if(e.valid)return{found:!0,roomName:ie,key:G,decryptedMessage:e.message}}let M,N,P=()=>({found:!1,aborted:!0,resumeFrom:M,resumeType:N});if(a&&!b&&this.wordlist.length>0)for(let e=y;e<this.wordlist.length;e++){if(this.abortFlag)return P();let t=this.wordlist[e],n=q(`#`+t),r=J(n);if(parseInt(r,16)===p){let e=j(n);if(e.valid)return{found:!0,roomName:t,key:n,decryptedMessage:e.message,resumeFrom:t,resumeType:`dictionary`}}h++,M=t,N=`dictionary`;let i=performance.now();i-g>=200&&(A(`wordlist`,t.length,t),g=i,await new Promise(e=>setTimeout(e,0)))}if(a&&o&&!x&&T.length>0){let e=T.length*T.length,n=S*T.length+C,r=!this.useCpu;if(r&&(this.gpuWordPairs||(this.gpuWordPairs=new Q,await this.gpuWordPairs.init()||(r=!1,this.gpuWordPairs=null)),this.gpuWordPairs&&this.gpuWordPairs.uploadWords(T)),r&&this.gpuWordPairs){let r=1048576,i=t?.gpuDispatchMs??1e3,a=r,o=!1,s=n;for(;s<e;){if(this.abortFlag)return P();let t=Math.min(a,e-s),n=performance.now(),c=await this.gpuWordPairs.runBatch(p,s,t,d,f),l=performance.now()-n;if(h+=t,!o&&t>=r&&l>0){let e=i/l,n=Math.round(t*e);a=Math.min(Math.max(r,2**Math.round(Math.log2(Math.max(r,n)))),536862720),o=!0}for(let[e,t]of c){let n=T[e],r=T[t],i=n+r,a=q(`#`+i),o=j(a);if(o.valid)return{found:!0,roomName:i,key:a,decryptedMessage:o.message,resumeFrom:`${n}+${r}`,resumeType:`dictionary-pair`}}s+=t;let u=s-1,m=Math.floor(u/T.length),_=u%T.length;m<T.length&&(M=`${T[m]}+${T[_]}`,N=`dictionary-pair`);let v=performance.now();if(v-g>=200){let t=Math.floor(Math.min(s,e-1)/T.length),n=Math.min(s,e-1)%T.length;A(`wordlist-pairs`,0,`${T[t]}+${T[n]}`),g=v,await new Promise(e=>setTimeout(e,0))}}}else for(let e=S;e<T.length;e++){let t=T[e],n=E[e],r=30-n,i=e===S?C:0;for(let e=i;e<T.length;e++){if(this.abortFlag)return P();let i=E[e];if(i>r)continue;let a=T[e],o=t+a;if(!he(o))continue;let s=q(`#`+o),c=J(s);if(parseInt(c,16)===p){let e=j(s);if(e.valid)return{found:!0,roomName:o,key:s,decryptedMessage:e.message,resumeFrom:`${t}+${a}`,resumeType:`dictionary-pair`}}h++,M=`${t}+${a}`,N=`dictionary-pair`;let l=performance.now();l-g>=200&&(A(`wordlist-pairs`,n+i,`${t}+${a}`),g=l,await new Promise(e=>setTimeout(e,0)))}}}let F=this.useCpu?1024:32768,ee=t?.gpuDispatchMs??1e3,I=F,L=!1;for(let e=_;e<=r;e++){if(this.abortFlag)return P();let t=X(e),n=e===_?v:0;for(;n<t;){if(this.abortFlag)return P();let r=Math.min(I,t-n),i=performance.now(),a;a=this.useCpu?this.cpuInstance.runBatch(p,e,n,r,d,f):await this.gpuInstance.runBatch(p,e,n,r,d,f);let o=performance.now()-i;if(h+=r,!this.useCpu&&!L&&r>=F&&o>0){let e=ee/o,t=Math.round(r*e);I=Math.min(Math.max(F,2**Math.round(Math.log2(Math.max(F,t)))),536862720),L=!0}for(let t of a){let n=K(e,t);if(!n)continue;let r=q(`#`+n),i=j(r);if(i.valid)return{found:!0,roomName:n,key:r,decryptedMessage:i.message,resumeFrom:n,resumeType:`bruteforce`}}n+=r;let s=Math.min(n-1,t-1),c=K(e,s);c&&(M=c,N=`bruteforce`);let l=performance.now();if(l-g>=200){let r=K(e,Math.min(n,t-1))||``;A(`bruteforce`,e,r),g=l,await new Promise(e=>setTimeout(e,0))}}}return{found:!1,resumeFrom:M,resumeType:N}}destroy(){this.gpuInstance&&=(this.gpuInstance.destroy(),null),this.gpuWordPairs&&=(this.gpuWordPairs.destroy(),null),this.cpuInstance&&=(this.cpuInstance.destroy(),null)}},_e=r(((e,t)=>{t.exports={webm:`data:video/webm;base64,GkXfowEAAAAAAAAfQoaBAUL3gQFC8oEEQvOBCEKChHdlYm1Ch4EEQoWBAhhTgGcBAAAAAAAVkhFNm3RALE27i1OrhBVJqWZTrIHfTbuMU6uEFlSua1OsggEwTbuMU6uEHFO7a1OsghV17AEAAAAAAACkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmAQAAAAAAAEUq17GDD0JATYCNTGF2ZjU1LjMzLjEwMFdBjUxhdmY1NS4zMy4xMDBzpJBlrrXf3DCDVB8KcgbMpcr+RImIQJBgAAAAAAAWVK5rAQAAAAAAD++uAQAAAAAAADLXgQFzxYEBnIEAIrWcg3VuZIaFVl9WUDiDgQEj44OEAmJaAOABAAAAAAAABrCBsLqBkK4BAAAAAAAPq9eBAnPFgQKcgQAitZyDdW5khohBX1ZPUkJJU4OBAuEBAAAAAAAAEZ+BArWIQOdwAAAAAABiZIEgY6JPbwIeVgF2b3JiaXMAAAAAAoC7AAAAAAAAgLUBAAAAAAC4AQN2b3JiaXMtAAAAWGlwaC5PcmcgbGliVm9yYmlzIEkgMjAxMDExMDEgKFNjaGF1ZmVudWdnZXQpAQAAABUAAABlbmNvZGVyPUxhdmM1NS41Mi4xMDIBBXZvcmJpcyVCQ1YBAEAAACRzGCpGpXMWhBAaQlAZ4xxCzmvsGUJMEYIcMkxbyyVzkCGkoEKIWyiB0JBVAABAAACHQXgUhIpBCCGEJT1YkoMnPQghhIg5eBSEaUEIIYQQQgghhBBCCCGERTlokoMnQQgdhOMwOAyD5Tj4HIRFOVgQgydB6CCED0K4moOsOQghhCQ1SFCDBjnoHITCLCiKgsQwuBaEBDUojILkMMjUgwtCiJqDSTX4GoRnQXgWhGlBCCGEJEFIkIMGQcgYhEZBWJKDBjm4FITLQagahCo5CB+EIDRkFQCQAACgoiiKoigKEBqyCgDIAAAQQFEUx3EcyZEcybEcCwgNWQUAAAEACAAAoEiKpEiO5EiSJFmSJVmSJVmS5omqLMuyLMuyLMsyEBqyCgBIAABQUQxFcRQHCA1ZBQBkAAAIoDiKpViKpWiK54iOCISGrAIAgAAABAAAEDRDUzxHlETPVFXXtm3btm3btm3btm3btm1blmUZCA1ZBQBAAAAQ0mlmqQaIMAMZBkJDVgEACAAAgBGKMMSA0JBVAABAAACAGEoOogmtOd+c46BZDppKsTkdnEi1eZKbirk555xzzsnmnDHOOeecopxZDJoJrTnnnMSgWQqaCa0555wnsXnQmiqtOeeccc7pYJwRxjnnnCateZCajbU555wFrWmOmkuxOeecSLl5UptLtTnnnHPOOeecc84555zqxekcnBPOOeecqL25lpvQxTnnnE/G6d6cEM4555xzzjnnnHPOOeecIDRkFQAABABAEIaNYdwpCNLnaCBGEWIaMulB9+gwCRqDnELq0ehopJQ6CCWVcVJKJwgNWQUAAAIAQAghhRRSSCGFFFJIIYUUYoghhhhyyimnoIJKKqmooowyyyyzzDLLLLPMOuyssw47DDHEEEMrrcRSU2011lhr7jnnmoO0VlprrbVSSimllFIKQkNWAQAgAAAEQgYZZJBRSCGFFGKIKaeccgoqqIDQkFUAACAAgAAAAABP8hzRER3RER3RER3RER3R8RzPESVREiVREi3TMjXTU0VVdWXXlnVZt31b2IVd933d933d+HVhWJZlWZZlWZZlWZZlWZZlWZYgNGQVAAACAAAghBBCSCGFFFJIKcYYc8w56CSUEAgNWQUAAAIACAAAAHAUR3EcyZEcSbIkS9IkzdIsT/M0TxM9URRF0zRV0RVdUTdtUTZl0zVdUzZdVVZtV5ZtW7Z125dl2/d93/d93/d93/d93/d9XQdCQ1YBABIAADqSIymSIimS4ziOJElAaMgqAEAGAEAAAIriKI7jOJIkSZIlaZJneZaomZrpmZ4qqkBoyCoAABAAQAAAAAAAAIqmeIqpeIqoeI7oiJJomZaoqZoryqbsuq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq7ruq4LhIasAgAkAAB0JEdyJEdSJEVSJEdygNCQVQCADACAAAAcwzEkRXIsy9I0T/M0TxM90RM901NFV3SB0JBVAAAgAIAAAAAAAAAMybAUy9EcTRIl1VItVVMt1VJF1VNVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVN0zRNEwgNWQkAkAEAkBBTLS3GmgmLJGLSaqugYwxS7KWxSCpntbfKMYUYtV4ah5RREHupJGOKQcwtpNApJq3WVEKFFKSYYyoVUg5SIDRkhQAQmgHgcBxAsixAsiwAAAAAAAAAkDQN0DwPsDQPAAAAAAAAACRNAyxPAzTPAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABA0jRA8zxA8zwAAAAAAAAA0DwP8DwR8EQRAAAAAAAAACzPAzTRAzxRBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABA0jRA8zxA8zwAAAAAAAAAsDwP8EQR0DwRAAAAAAAAACzPAzxRBDzRAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAEOAAABBgIRQasiIAiBMAcEgSJAmSBM0DSJYFTYOmwTQBkmVB06BpME0AAAAAAAAAAAAAJE2DpkHTIIoASdOgadA0iCIAAAAAAAAAAAAAkqZB06BpEEWApGnQNGgaRBEAAAAAAAAAAAAAzzQhihBFmCbAM02IIkQRpgkAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAGHAAAAgwoQwUGrIiAIgTAHA4imUBAIDjOJYFAACO41gWAABYliWKAABgWZooAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAYcAAACDChDBQashIAiAIAcCiKZQHHsSzgOJYFJMmyAJYF0DyApgFEEQAIAAAocAAACLBBU2JxgEJDVgIAUQAABsWxLE0TRZKkaZoniiRJ0zxPFGma53meacLzPM80IYqiaJoQRVE0TZimaaoqME1VFQAAUOAAABBgg6bE4gCFhqwEAEICAByKYlma5nmeJ4qmqZokSdM8TxRF0TRNU1VJkqZ5niiKommapqqyLE3zPFEURdNUVVWFpnmeKIqiaaqq6sLzPE8URdE0VdV14XmeJ4qiaJqq6roQRVE0TdNUTVV1XSCKpmmaqqqqrgtETxRNU1Vd13WB54miaaqqq7ouEE3TVFVVdV1ZBpimaaqq68oyQFVV1XVdV5YBqqqqruu6sgxQVdd1XVmWZQCu67qyLMsCAAAOHAAAAoygk4wqi7DRhAsPQKEhKwKAKAAAwBimFFPKMCYhpBAaxiSEFEImJaXSUqogpFJSKRWEVEoqJaOUUmopVRBSKamUCkIqJZVSAADYgQMA2IGFUGjISgAgDwCAMEYpxhhzTiKkFGPOOScRUoox55yTSjHmnHPOSSkZc8w556SUzjnnnHNSSuacc845KaVzzjnnnJRSSuecc05KKSWEzkEnpZTSOeecEwAAVOAAABBgo8jmBCNBhYasBABSAQAMjmNZmuZ5omialiRpmud5niiapiZJmuZ5nieKqsnzPE8URdE0VZXneZ4oiqJpqirXFUXTNE1VVV2yLIqmaZqq6rowTdNUVdd1XZimaaqq67oubFtVVdV1ZRm2raqq6rqyDFzXdWXZloEsu67s2rIAAPAEBwCgAhtWRzgpGgssNGQlAJABAEAYg5BCCCFlEEIKIYSUUggJAAAYcAAACDChDBQashIASAUAAIyx1lprrbXWQGettdZaa62AzFprrbXWWmuttdZaa6211lJrrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmuttdZaa6211lprrbXWWmstpZRSSimllFJKKaWUUkoppZRSSgUA+lU4APg/2LA6wknRWGChISsBgHAAAMAYpRhzDEIppVQIMeacdFRai7FCiDHnJKTUWmzFc85BKCGV1mIsnnMOQikpxVZjUSmEUlJKLbZYi0qho5JSSq3VWIwxqaTWWoutxmKMSSm01FqLMRYjbE2ptdhqq7EYY2sqLbQYY4zFCF9kbC2m2moNxggjWywt1VprMMYY3VuLpbaaizE++NpSLDHWXAAAd4MDAESCjTOsJJ0VjgYXGrISAAgJACAQUooxxhhzzjnnpFKMOeaccw5CCKFUijHGnHMOQgghlIwx5pxzEEIIIYRSSsaccxBCCCGEkFLqnHMQQgghhBBKKZ1zDkIIIYQQQimlgxBCCCGEEEoopaQUQgghhBBCCKmklEIIIYRSQighlZRSCCGEEEIpJaSUUgohhFJCCKGElFJKKYUQQgillJJSSimlEkoJJYQSUikppRRKCCGUUkpKKaVUSgmhhBJKKSWllFJKIYQQSikFAAAcOAAABBhBJxlVFmGjCRcegEJDVgIAZAAAkKKUUiktRYIipRikGEtGFXNQWoqocgxSzalSziDmJJaIMYSUk1Qy5hRCDELqHHVMKQYtlRhCxhik2HJLoXMOAAAAQQCAgJAAAAMEBTMAwOAA4XMQdAIERxsAgCBEZohEw0JweFAJEBFTAUBigkIuAFRYXKRdXECXAS7o4q4DIQQhCEEsDqCABByccMMTb3jCDU7QKSp1IAAAAAAADADwAACQXAAREdHMYWRobHB0eHyAhIiMkAgAAAAAABcAfAAAJCVAREQ0cxgZGhscHR4fICEiIyQBAIAAAgAAAAAggAAEBAQAAAAAAAIAAAAEBB9DtnUBAAAAAAAEPueBAKOFggAAgACjzoEAA4BwBwCdASqwAJAAAEcIhYWIhYSIAgIABhwJ7kPfbJyHvtk5D32ych77ZOQ99snIe+2TkPfbJyHvtk5D32ych77ZOQ99YAD+/6tQgKOFggADgAqjhYIAD4AOo4WCACSADqOZgQArADECAAEQEAAYABhYL/QACIBDmAYAAKOFggA6gA6jhYIAT4AOo5mBAFMAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCAGSADqOFggB6gA6jmYEAewAxAgABEBAAGAAYWC/0AAiAQ5gGAACjhYIAj4AOo5mBAKMAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCAKSADqOFggC6gA6jmYEAywAxAgABEBAAGAAYWC/0AAiAQ5gGAACjhYIAz4AOo4WCAOSADqOZgQDzADECAAEQEAAYABhYL/QACIBDmAYAAKOFggD6gA6jhYIBD4AOo5iBARsAEQIAARAQFGAAYWC/0AAiAQ5gGACjhYIBJIAOo4WCATqADqOZgQFDADECAAEQEAAYABhYL/QACIBDmAYAAKOFggFPgA6jhYIBZIAOo5mBAWsAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCAXqADqOFggGPgA6jmYEBkwAxAgABEBAAGAAYWC/0AAiAQ5gGAACjhYIBpIAOo4WCAbqADqOZgQG7ADECAAEQEAAYABhYL/QACIBDmAYAAKOFggHPgA6jmYEB4wAxAgABEBAAGAAYWC/0AAiAQ5gGAACjhYIB5IAOo4WCAfqADqOZgQILADECAAEQEAAYABhYL/QACIBDmAYAAKOFggIPgA6jhYICJIAOo5mBAjMAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCAjqADqOFggJPgA6jmYECWwAxAgABEBAAGAAYWC/0AAiAQ5gGAACjhYICZIAOo4WCAnqADqOZgQKDADECAAEQEAAYABhYL/QACIBDmAYAAKOFggKPgA6jhYICpIAOo5mBAqsAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCArqADqOFggLPgA6jmIEC0wARAgABEBAUYABhYL/QACIBDmAYAKOFggLkgA6jhYIC+oAOo5mBAvsAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCAw+ADqOZgQMjADECAAEQEAAYABhYL/QACIBDmAYAAKOFggMkgA6jhYIDOoAOo5mBA0sAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCA0+ADqOFggNkgA6jmYEDcwAxAgABEBAAGAAYWC/0AAiAQ5gGAACjhYIDeoAOo4WCA4+ADqOZgQObADECAAEQEAAYABhYL/QACIBDmAYAAKOFggOkgA6jhYIDuoAOo5mBA8MAMQIAARAQABgAGFgv9AAIgEOYBgAAo4WCA8+ADqOFggPkgA6jhYID+oAOo4WCBA+ADhxTu2sBAAAAAAAAEbuPs4EDt4r3gQHxghEr8IEK`,mp4:`data:video/mp4;base64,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`}})),ve=e(r(((e,t)=>{var{webm:n,mp4:r}=_e(),i=()=>typeof navigator<`u`&&parseFloat((``+(/CPU.*OS ([0-9_]{3,4})[0-9_]{0,1}|(CPU like).*AppleWebKit.*Mobile/i.exec(navigator.userAgent)||[0,``])[1]).replace(`undefined`,`3_2`).replace(`_`,`.`).replace(`_`,``))<10&&!window.MSStream,a=()=>`wakeLock`in navigator;t.exports=class{constructor(){if(this.enabled=!1,a()){this._wakeLock=null;let e=()=>{this._wakeLock!==null&&document.visibilityState===`visible`&&this.enable()};document.addEventListener(`visibilitychange`,e),document.addEventListener(`fullscreenchange`,e)}else i()?this.noSleepTimer=null:(this.noSleepVideo=document.createElement(`video`),this.noSleepVideo.setAttribute(`title`,`No Sleep`),this.noSleepVideo.setAttribute(`playsinline`,``),this._addSourceToVideo(this.noSleepVideo,`webm`,n),this._addSourceToVideo(this.noSleepVideo,`mp4`,r),this.noSleepVideo.addEventListener(`loadedmetadata`,()=>{this.noSleepVideo.duration<=1?this.noSleepVideo.setAttribute(`loop`,``):this.noSleepVideo.addEventListener(`timeupdate`,()=>{this.noSleepVideo.currentTime>.5&&(this.noSleepVideo.currentTime=Math.random())})}))}_addSourceToVideo(e,t,n){var r=document.createElement(`source`);r.src=n,r.type=`video/${t}`,e.appendChild(r)}get isEnabled(){return this.enabled}enable(){return a()?navigator.wakeLock.request(`screen`).then(e=>{this._wakeLock=e,this.enabled=!0,console.log(`Wake Lock active.`),this._wakeLock.addEventListener(`release`,()=>{console.log(`Wake Lock released.`)})}).catch(e=>{throw this.enabled=!1,console.error(`${e.name}, ${e.message}`),e}):i()?(this.disable(),console.warn(`
        NoSleep enabled for older iOS devices. This can interrupt
        active or long-running network requests from completing successfully.
        See https://github.com/richtr/NoSleep.js/issues/15 for more details.
      `),this.noSleepTimer=window.setInterval(()=>{document.hidden||(window.location.href=window.location.href.split(`#`)[0],window.setTimeout(window.stop,0))},15e3),this.enabled=!0,Promise.resolve()):this.noSleepVideo.play().then(e=>(this.enabled=!0,e)).catch(e=>{throw this.enabled=!1,e})}disable(){a()?(this._wakeLock&&this._wakeLock.release(),this._wakeLock=null):i()?this.noSleepTimer&&=(console.warn(`
          NoSleep now disabled for older iOS devices.
        `),window.clearInterval(this.noSleepTimer),null):this.noSleepVideo.pause(),this.enabled=!1}}}))(),1),$=a();function ye({channels:e,onChannelCreate:t,onRunningChange:n,visible:r=!1}){let i=c(),[a,l]=(0,V.useState)(!1),[u,d]=(0,V.useState)(6),[f,p]=(0,V.useState)(`6`),[m,h]=(0,V.useState)(!1),[b,x]=(0,V.useState)(!0),[S,C]=(0,V.useState)(!1),[w,T]=(0,V.useState)(!1),[E,D]=(0,V.useState)(null),[O,k]=(0,V.useState)(new Map),[A,j]=(0,V.useState)([]),[M,N]=(0,V.useState)(!1),[P,F]=(0,V.useState)(null),[ee,I]=(0,V.useState)(null),[L,te]=(0,V.useState)(0),R=(0,V.useRef)(null),z=(0,V.useRef)(null),B=(0,V.useRef)(!1),H=(0,V.useRef)(!1),U=(0,V.useRef)(!1),ne=(0,V.useRef)(new Map),W=(0,V.useRef)(!1),re=(0,V.useRef)(6),ie=(0,V.useRef)(!0),G=(0,V.useRef)(!1),ae=(0,V.useRef)(!1),oe=(0,V.useRef)(new Set),K=(0,V.useRef)(new Set),q=(0,V.useRef)(new Set);(0,V.useEffect)(()=>{let e=new ge;R.current=e,F(e.isGpuAvailable());let t=new ve.default;return z.current=t,()=>{e.destroy(),R.current=null,t.disable(),z.current=null}},[]),(0,V.useEffect)(()=>{r&&!M&&_(async()=>{let{ENGLISH_WORDLIST:e}=await import(`./wordlist-5hWJChVl.js`);return{ENGLISH_WORDLIST:e}},[],import.meta.url).then(({ENGLISH_WORDLIST:e})=>{R.current&&(R.current.setWordlist(e),N(!0))}).catch(e=>{console.error(`Failed to load wordlist:`,e),g.error(o(`Failed to load wordlist`),{description:o(`Channel finder will not be available`)})})},[r,M]),(0,V.useEffect)(()=>{let e=()=>{v.getUndecryptedPacketCount().then(({count:e})=>I(e)).catch(()=>I(null))};e();let t=setInterval(e,36e5);return()=>clearInterval(t)},[]);let J=(0,V.useMemo)(()=>new Set(e.map(e=>e.key.toUpperCase())),[e]);(0,V.useEffect)(()=>{q.current=J},[J]);let Y=(0,V.useMemo)(()=>i.filter(e=>e.payload_type===`GROUP_TEXT`&&!e.decrypted),[i]);(0,V.useEffect)(()=>{let e=0;k(t=>{let n=new Map(t),r=!1;for(let t of Y)if(!n.has(t.id)){let i=s(t.data);if(i&&K.current.has(i)){e++;continue}i&&K.current.add(i),n.set(t.id,{packet:t,attempts:0,lastAttemptLength:0,status:`pending`}),r=!0}return r?(ne.current=n,n):t}),e>0&&te(t=>t+e)},[Y.length]),(0,V.useEffect)(()=>{ne.current=O},[O]),(0,V.useEffect)(()=>{W.current=m},[m]),(0,V.useEffect)(()=>{re.current=u},[u]),(0,V.useEffect)(()=>{p(String(u))},[u]),(0,V.useEffect)(()=>{ie.current=b},[b]),(0,V.useEffect)(()=>{G.current=S},[S]),(0,V.useEffect)(()=>{ae.current=w},[w]),(0,V.useEffect)(()=>{oe.current=new Set(Y.map(e=>e.id))},[Y]),(0,V.useEffect)(()=>{n?.(a)},[a,n]);let X=Array.from(O.values()).filter(e=>e.status===`pending`).length,se=Array.from(O.values()).filter(e=>e.status===`cracked`).length,ce=Array.from(O.values()).filter(e=>e.status===`failed`).length,Z=(0,V.useCallback)(async()=>{if(U.current||!R.current||!B.current)return;let e=ne.current,n=null,r=null;for(let[t,i]of e.entries())if(i.status===`pending`){n=i,r=t;break}if(!n&&W.current){let t=Array.from(e.entries()).filter(([,e])=>e.status===`failed`&&e.lastAttemptLength<10);t.length>0&&(t.sort((e,t)=>e[1].lastAttemptLength-t[1].lastAttemptLength),[r,n]=t[0])}if(!n||r===null){B.current&&setTimeout(()=>Z(),1e3);return}if(!oe.current.has(r)){k(e=>{let t=new Map(e);return t.delete(r),t}),B.current&&setTimeout(()=>Z(),10);return}U.current=!0;let i=re.current,a=n.lastAttemptLength>0,s=a?n.lastAttemptLength+1:i;try{let e=await R.current.crack(n.packet.data,{maxLength:s,useSenderFilter:!0,useTimestampFilter:!0,useUtf8Filter:!0,useTwoWordCombinations:ae.current,...G.current&&{gpuDispatchMs:1e4},...a&&{useDictionary:!1,useTwoWordCombinations:!1,startingLength:s}},e=>{D(e)});if(H.current){H.current=!1,U.current=!1,D(null);return}if(e.found&&e.roomName&&e.key){k(e=>{let t=new Map(e),n=t.get(r);return n&&t.set(r,{...n,status:`cracked`,attempts:n.attempts+1,lastAttemptLength:s}),t});let n={channelName:e.roomName,key:e.key,packetId:r,message:e.decryptedMessage||``,crackedAt:Date.now()};j(e=>[...e,n]);let i=e.key.toUpperCase();if(!q.current.has(i))try{let n=`#`+e.roomName;await t(n,e.key),ie.current&&await v.decryptHistoricalPackets({key_type:`channel`,channel_name:n})}catch(e){console.error(`Failed to create channel or decrypt historical:`,e),g.error(o(`Failed to save found channel`),{description:e instanceof Error?e.message:o(`Channel discovered but could not be saved`)})}}else k(e=>{let t=new Map(e),n=t.get(r);return n&&t.set(r,{...n,status:`failed`,attempts:n.attempts+1,lastAttemptLength:s}),t})}catch(e){console.error(`Cracking error:`,e),k(e=>{let t=new Map(e),n=t.get(r);return n&&t.set(r,{...n,status:`failed`,attempts:n.attempts+1,lastAttemptLength:s}),t})}U.current=!1,D(null),B.current&&setTimeout(()=>Z(),100)},[t]);return(0,$.jsxs)(`div`,{className:`flex flex-col h-full p-3 gap-3 bg-background border-t border-border overflow-auto`,children:[(0,$.jsxs)(`div`,{className:`flex items-center gap-3 flex-wrap`,children:[(0,$.jsxs)(`div`,{className:`flex items-center gap-2`,children:[(0,$.jsx)(`label`,{htmlFor:`cracker-max-length`,className:`text-sm text-muted-foreground`,children:o(`Max Length:`)}),(0,$.jsx)(`input`,{id:`cracker-max-length`,type:`number`,min:1,max:10,value:f,onChange:e=>{let t=e.target.value;if(p(t),t===``)return;let n=Number.parseInt(t,10);Number.isNaN(n)||d(Math.min(10,Math.max(1,n)))},onBlur:()=>{let e=Number.parseInt(f,10),t=Number.isNaN(e)?u:Math.min(10,Math.max(1,e));p(String(t)),t!==u&&d(t)},className:`w-14 px-2 py-1 text-sm bg-muted border border-border rounded`})]}),(0,$.jsxs)(`label`,{className:`flex items-center gap-2 text-sm text-muted-foreground cursor-pointer`,children:[(0,$.jsx)(`input`,{type:`checkbox`,checked:m,onChange:e=>h(e.target.checked),className:`rounded`}),o(`Retry failed at n+1`)]}),(0,$.jsxs)(`label`,{className:`flex items-center gap-2 text-sm text-muted-foreground cursor-pointer`,children:[(0,$.jsx)(`input`,{type:`checkbox`,checked:b,onChange:e=>x(e.target.checked),className:`rounded`}),o(`Decrypt historical packets if key found`)]}),b&&(0,$.jsx)(`span`,{className:`text-xs text-muted-foreground`,children:ee!==null&&ee>0?o(`({v} packets; messages will stream in as decrypted)`,{v:ee.toLocaleString()}):o(`(messages will stream in as decrypted)`)}),(0,$.jsxs)(`label`,{className:`flex items-center gap-2 text-sm text-muted-foreground cursor-pointer`,children:[(0,$.jsx)(`input`,{type:`checkbox`,checked:w,onChange:e=>T(e.target.checked),className:`rounded`}),o(`Try word pairs`)]}),(0,$.jsxs)(`label`,{className:`flex items-center gap-2 text-sm text-muted-foreground cursor-pointer`,children:[(0,$.jsx)(`input`,{type:`checkbox`,checked:S,onChange:e=>C(e.target.checked),className:`rounded`}),o(`Turbo mode (experimental)`)]})]}),(0,$.jsx)(`button`,{onClick:a?()=>{l(!1),B.current=!1,H.current=!0,R.current?.abort(),z.current?.disable()}:()=>{P?(l(!0),B.current=!0,H.current=!1,z.current?.enable(),Z()):g.error(o(`WebGPU not available`),{description:typeof window<`u`&&!window.isSecureContext?o(`WebGPU requires HTTPS when not on localhost. Set up a certificate or configure your browser to treat this origin as secure.`):o(`Channel finder requires Chrome 113+ or Edge 113+ with WebGPU support.`)})},disabled:!M||P===!1,className:y(`w-48 px-4 py-1.5 rounded text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`,a?`bg-destructive text-destructive-foreground hover:bg-destructive/90`:`bg-primary text-primary-foreground hover:bg-primary/90`,`disabled:opacity-50 disabled:cursor-not-allowed`),children:o(a?`Stop Search`:P===!1?`GPU Not Available`:M?`Find Channels`:`Loading dictionary...`)}),(0,$.jsxs)(`div`,{className:`flex gap-4 text-sm`,children:[(0,$.jsxs)(`span`,{className:`text-muted-foreground`,children:[o(`Pending:`),` `,(0,$.jsx)(`span`,{className:`text-foreground font-medium`,children:X})]}),(0,$.jsxs)(`span`,{className:`text-muted-foreground`,children:[o(`Found:`),` `,(0,$.jsx)(`span`,{className:`text-success font-medium`,children:se})]}),(0,$.jsxs)(`span`,{className:`text-muted-foreground`,children:[o(`Failed:`),` `,(0,$.jsx)(`span`,{className:`text-destructive font-medium`,children:ce})]}),L>0&&(0,$.jsxs)(`span`,{className:`text-muted-foreground`,children:[o(`Skipped (dup):`),` `,(0,$.jsx)(`span`,{className:`text-muted-foreground font-medium`,children:L})]})]}),E&&(0,$.jsxs)(`div`,{className:`space-y-1`,children:[(0,$.jsxs)(`div`,{className:`flex justify-between text-xs text-muted-foreground`,children:[(0,$.jsxs)(`span`,{children:[E.phase===`wordlist`?o(`Dictionary`):E.phase===`wordlist-pairs`?o(`Word Pairs`):E.phase===`bruteforce`?o(`Bruteforce`):o(`Public Key`),E.phase===`bruteforce`&&o(` - Length {currentLength}`,{currentLength:E.currentLength}),`:`,` `,E.currentPosition]}),(0,$.jsxs)(`span`,{children:[E.rateKeysPerSec>=1e9?`${(E.rateKeysPerSec/1e9).toFixed(2)} Gkeys/s`:`${(E.rateKeysPerSec/1e6).toFixed(1)} Mkeys/s`,` `,o(`• ETA:`),` `,E.etaSeconds<60?`${Math.round(E.etaSeconds)}s`:`${Math.round(E.etaSeconds/60)}m`]})]}),(0,$.jsx)(`div`,{className:`h-2 bg-muted rounded overflow-hidden`,role:`progressbar`,"aria-valuenow":Math.round(E.percent),"aria-valuemin":0,"aria-valuemax":100,"aria-label":o(`Channel finder progress`),children:(0,$.jsx)(`div`,{className:`h-full bg-primary transition-all duration-200`,style:{width:`${E.percent}%`}})})]}),P===!1&&(0,$.jsxs)(`div`,{className:`text-sm text-destructive space-y-1.5`,role:`alert`,children:[(0,$.jsx)(`p`,{children:o(`WebGPU not available.`)}),typeof window<`u`&&!window.isSecureContext?(0,$.jsxs)(`div`,{className:`rounded-md border border-destructive/30 bg-destructive/5 p-2.5 text-xs text-destructive/90`,children:[(0,$.jsx)(`p`,{className:`font-medium mb-1`,children:o(`WebGPU requires HTTPS when not on localhost.`)}),(0,$.jsx)(`p`,{children:o(`To enable it:`)}),(0,$.jsxs)(`ul`,{className:`list-disc ml-4 mt-1 space-y-0.5`,children:[(0,$.jsx)(`li`,{children:o(`Set up a TLS certificate (see the HTTPS section of README_ADVANCED.md, or re-run the Docker setup script which can generate one automatically)`)}),(0,$.jsx)(`li`,{children:o(`Or configure your browser to treat this origin as secure (sometimes called “insecure origins treated as secure” in browser flags)`)})]})]}):(0,$.jsx)(`p`,{children:o(`Channel finder requires Chrome 113+ or Edge 113+ with WebGPU support.`)})]}),!M&&P!==!1&&(0,$.jsx)(`div`,{className:`text-sm text-muted-foreground`,role:`status`,children:o(`Loading wordlist...`)}),A.length>0&&(0,$.jsxs)(`div`,{children:[(0,$.jsx)(`div`,{className:`text-xs text-muted-foreground mb-1`,children:o(`Found Channels:`)}),(0,$.jsx)(`div`,{className:`space-y-1`,children:A.map((e,t)=>(0,$.jsxs)(`div`,{className:`text-sm bg-success/10 border border-success/20 rounded px-2 py-1`,children:[(0,$.jsxs)(`span`,{className:`text-success font-medium`,children:[`#`,e.channelName]}),(0,$.jsxs)(`span`,{className:`text-muted-foreground ml-2 text-xs`,children:[`"`,e.message.slice(0,50),e.message.length>50?`...`:``,`"`]})]},t))})]}),(0,$.jsx)(`hr`,{className:`border-border`}),(0,$.jsxs)(`p`,{className:`text-sm text-muted-foreground leading-relaxed`,children:[o(`For unknown-keyed GroupText packets, this will attempt to dictionary attack, then brute force payloads as they arrive, testing channel names up to the specified length to discover active channels on the local mesh (GroupText packets may not be hashtag messages; we have no way of knowing but try as if they are).`),(0,$.jsxs)(`strong`,{children:[` `,o(`Retry failed at n+1`)]}),` `,o(`will return to the failed queue and pick up messages it couldn't find a key for, attempting them at one longer length.`),(0,$.jsxs)(`strong`,{children:[` `,o(`Try word pairs`)]}),` `,o(`will also try every combination of two dictionary words concatenated together (e.g. "hello" + "world" = "#helloworld") after the single-word dictionary pass; this can substantially increase search time and also result in false-positives.`),(0,$.jsxs)(`strong`,{children:[` `,o(`Decrypt historical`)]}),` `,o(`will run an async job on any channel name it finds to see if any historically captured packets will decrypt with that key.`),(0,$.jsxs)(`strong`,{children:[` `,o(`Turbo mode`)]}),` `,o(`will push your GPU to the max (target dispatch time of 10s) and may allow accelerated searching and/or system instability.`)]})]})}export{ye as CrackerPanel};
//# sourceMappingURL=CrackerPanel-CcbBoX18.js.map