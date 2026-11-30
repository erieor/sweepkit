(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))l(n);new MutationObserver(n=>{for(const r of n)if(r.type==="childList")for(const c of r.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&l(c)}).observe(document,{childList:!0,subtree:!0});function t(n){const r={};return n.integrity&&(r.integrity=n.integrity),n.referrerPolicy&&(r.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?r.credentials="include":n.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function l(n){if(n.ep)return;n.ep=!0;const r=t(n);fetch(n.href,r)}})();var S=Object.defineProperty,E=(s,e,t)=>e in s?S(s,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):s[e]=t,o=(s,e,t)=>E(s,typeof e!="symbol"?e+"":e,t);class L{constructor(){o(this,"_currentCell",null),o(this,"_currentRow",null)}highlightRow(e){this._currentRow!==e&&(this._clearRow(),this._currentRow=e,e.classList.add("sk-row-focused"))}highlightCell(e){this._currentCell!==e&&(this._clearCell(),this._currentCell=e,e.classList.add("sk-focused"))}clear(){this._clearCell(),this._clearRow()}_clearCell(){this._currentCell&&(this._currentCell.classList.remove("sk-focused"),this._currentCell=null)}_clearRow(){this._currentRow&&(this._currentRow.classList.remove("sk-row-focused"),this._currentRow=null)}}class k{constructor(e,t){o(this,"_keys"),o(this,"_onTrigger"),o(this,"_pressing",!1),o(this,"_attached",!1),o(this,"_handleKeyDown"),o(this,"_handleKeyUp"),this._keys=new Set(["Space","Enter",...e]),this._onTrigger=t,this._handleKeyDown=l=>{this._keys.has(l.code)&&(this._pressing||(this._pressing=!0,l.code==="Space"&&l.preventDefault(),this._onTrigger()))},this._handleKeyUp=l=>{this._keys.has(l.code)&&(this._pressing=!1)}}attach(){this._attached||(window.addEventListener("keydown",this._handleKeyDown),window.addEventListener("keyup",this._handleKeyUp),this._attached=!0)}detach(){window.removeEventListener("keydown",this._handleKeyDown),window.removeEventListener("keyup",this._handleKeyUp),this._attached=!1,this._pressing=!1}}class R{constructor(e,t){o(this,"_container"),o(this,"_options"),o(this,"_focus"),o(this,"_trigger"),o(this,"_phase","IDLE"),o(this,"_rowIndex",0),o(this,"_cellIndex",0),o(this,"_intervalId",null),this._container=e,this._options={scanIntervalMs:t.scanIntervalMs??1e3,triggerKeys:t.triggerKeys??[],onActivate:t.onActivate},this._focus=new L,this._trigger=new k(this._options.triggerKeys,()=>this._onTrigger())}start(){this._phase==="IDLE"&&(this._trigger.attach(),this._enterRowScan())}stop(){this._clearInterval(),this._trigger.detach(),this._focus.clear(),this._phase="IDLE"}reset(){this._clearInterval(),this._trigger.detach(),this._focus.clear(),this._phase="IDLE",this._rowIndex=0,this._cellIndex=0}_rows(){return Array.from(this._container.querySelectorAll("[data-scan-row]"))}_cells(e){return Array.from(e.querySelectorAll("[data-scan-cell]"))}_enterRowScan(){this._phase="ROW_SCAN",this._rowIndex=0,this._cellIndex=0,this._highlightCurrentRow(),this._clearInterval(),this._intervalId=setInterval(()=>this._tickRow(),this._options.scanIntervalMs)}_tickRow(){const e=this._rows();e.length!==0&&(this._rowIndex=(this._rowIndex+1)%e.length,this._highlightCurrentRow())}_highlightCurrentRow(){const e=this._rows();e.length!==0&&(this._focus.clear(),this._focus.highlightRow(e[this._rowIndex]))}_enterCellScan(){this._phase="CELL_SCAN",this._cellIndex=0;const e=this._rows();if(e.length===0){this._enterRowScan();return}const t=e[this._rowIndex];if(this._cells(t).length===0){this._enterRowScan();return}this._highlightCurrentCell(t),this._clearInterval(),this._intervalId=setInterval(()=>this._tickCell(t),this._options.scanIntervalMs)}_tickCell(e){const t=this._cells(e);if(t.length===0){this._enterRowScan();return}if(this._cellIndex++,this._cellIndex>=t.length){this._enterRowScan();return}this._highlightCurrentCell(e)}_highlightCurrentCell(e){const t=this._cells(e);t.length!==0&&(this._focus.clear(),this._focus.highlightRow(e),this._focus.highlightCell(t[this._cellIndex]))}_onTrigger(){if(this._phase==="ROW_SCAN")this._clearInterval(),this._enterCellScan();else if(this._phase==="CELL_SCAN"){this._clearInterval();const e=this._rows()[this._rowIndex],t=this._cells(e)[this._cellIndex];this._focus.clear(),this._enterRowScan(),t&&this._options.onActivate(t)}}_clearInterval(){this._intervalId!==null&&(clearInterval(this._intervalId),this._intervalId=null)}}const y={cols:4,cells:[{id:"1",label:"Yes",symbol:"✅"},{id:"2",label:"No",symbol:"❌"},{id:"3",label:"Help",symbol:"🙋"},{id:"4",label:"More",symbol:"➕"},{id:"5",label:"Stop",symbol:"✋"},{id:"6",label:"Hello",symbol:"👋"},{id:"7",label:"Thank you",symbol:"🙏"},{id:"8",label:"I want",symbol:"👉"},{id:"9",label:"I feel happy",symbol:"😊"},{id:"10",label:"I feel sad",symbol:"😢"},{id:"11",label:"I am tired",symbol:"😴"},{id:"12",label:"I am hungry",symbol:"🍽️"},{id:"13",label:"Drink",symbol:"🥤"},{id:"14",label:"Toilet",symbol:"🚽"},{id:"15",label:"Music",symbol:"🎵"},{id:"16",label:"Outside",symbol:"🌳"}]};function A(s,e){e.innerHTML="",e.style.setProperty("--cols",String(s.cols));const t=Math.ceil(s.cells.length/s.cols);for(let l=0;l<t;l++){const n=document.createElement("div");n.className="sk-row tg-row",n.setAttribute("data-scan-row",String(l));const r=l*s.cols,c=s.cells.slice(r,r+s.cols);for(const d of c){const a=document.createElement("button");a.type="button",a.className="sk-cell tg-cell",a.setAttribute("data-scan-cell",""),a.setAttribute("data-cell-id",d.id),a.setAttribute("data-action","speak"),a.setAttribute("aria-label",d.label);const b=document.createElement("span");b.className="tg-cell__symbol",b.setAttribute("aria-hidden","true"),b.textContent=d.symbol;const m=document.createElement("span");m.className="tg-cell__label",m.textContent=d.label,a.appendChild(b),a.appendChild(m),n.appendChild(a)}e.appendChild(n)}}function x(s,e,t){return{...s,cells:s.cells.map(l=>l.id===e?{...l,...t}:l)}}function v(){return typeof window<"u"&&"speechSynthesis"in window}function D(s){if(!v())return;window.speechSynthesis.cancel();const e=new SpeechSynthesisUtterance(s);window.speechSynthesis.speak(e)}let u=null;function N(s,e){u==null||u.remove();const t=document.createElement("dialog");t.className="tg-editor",t.setAttribute("aria-label",`Edit cell: ${s.label}`),u=t,t.innerHTML=`
    <form method="dialog" class="tg-editor__form" novalidate>
      <h2 class="tg-editor__title">Edit cell</h2>

      <div class="tg-editor__field">
        <label class="tg-editor__label" for="tg-edit-label">Label (spoken text)</label>
        <input
          id="tg-edit-label"
          class="tg-editor__input"
          type="text"
          name="label"
          value=""
          required
          aria-required="true"
          autocomplete="off"
        />
      </div>

      <div class="tg-editor__field">
        <label class="tg-editor__label" for="tg-edit-symbol">Symbol or emoji</label>
        <input
          id="tg-edit-symbol"
          class="tg-editor__input"
          type="text"
          name="symbol"
          value=""
          autocomplete="off"
        />
      </div>

      <div class="tg-editor__actions">
        <button
          type="button"
          class="tg-editor__btn tg-editor__btn--cancel"
          id="tg-edit-cancel"
          aria-label="Cancel editing"
        >Cancel</button>
        <button
          type="submit"
          class="tg-editor__btn tg-editor__btn--save"
          id="tg-edit-save"
          aria-label="Save cell"
        >Save</button>
      </div>
    </form>
  `,document.body.appendChild(t);const l=t.querySelector("#tg-edit-label"),n=t.querySelector("#tg-edit-symbol");l.value=s.label,n.value=s.symbol,K(t),t.showModal(),l.focus(),t.querySelector("form").addEventListener("submit",c=>{c.preventDefault();const d=l.value.trim();if(!d){l.setCustomValidity("Label cannot be empty."),l.reportValidity();return}l.setCustomValidity(""),w(t),e.onSave({label:d,symbol:n.value.trim()})}),t.querySelector("#tg-edit-cancel").addEventListener("click",()=>{w(t),e.onCancel()}),t.addEventListener("close",()=>{document.body.contains(t)&&(w(t),e.onCancel())})}function w(s){s.close(),s.remove(),u=null}function K(s){s.addEventListener("keydown",e=>{if(e.key!=="Tab")return;const t=Array.from(s.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')).filter(r=>!r.hasAttribute("disabled"));if(t.length===0)return;const l=t[0],n=t[t.length-1];e.shiftKey?document.activeElement===l&&(e.preventDefault(),n.focus()):document.activeElement===n&&(e.preventDefault(),l.focus())})}const I="sweepkit.talkgrid.board";function g(s){try{localStorage.setItem(I,JSON.stringify(s))}catch{}}function M(){try{const s=localStorage.getItem(I);if(!s)return null;const e=JSON.parse(s);return O(e)?e:null}catch{return null}}function O(s){if(typeof s!="object"||s===null)return!1;const e=s;return typeof e.cols!="number"||!Array.isArray(e.cells)?!1:e.cells.every(T)}function T(s){if(typeof s!="object"||s===null)return!1;const e=s;return typeof e.id=="string"&&typeof e.label=="string"&&typeof e.symbol=="string"}let i=M()??{...y,cells:[...y.cells]},h=null;const q=document.getElementById("scan-root"),B=document.getElementById("board-container"),C=document.getElementById("settings-bar"),p=document.getElementById("speech-banner");function _(){A(i,B),j(),f()}function j(){const s=C.querySelector("#tg-cols-label");s&&(s.textContent=`${i.cols} cols`)}function f(){h&&h.reset(),h=new R(q,{scanIntervalMs:1200,onActivate:P}),h.start()}function P(s){switch(s.dataset.action){case"speak":{const t=s.dataset.cellId;if(!t)return;const l=i.cells.find(n=>n.id===t);if(!l)return;s.classList.add("tg-cell--activated"),setTimeout(()=>s.classList.remove("tg-cell--activated"),300),D(l.label);break}case"edit":{const t=s.dataset.cellId;if(!t)return;const l=i.cells.find(n=>n.id===t);if(!l)return;h==null||h.stop(),N(l,{onSave:n=>{i=x(i,t,n),g(i),_()},onCancel:()=>f()});break}case"reset":{confirm("Reset board to defaults?")?(i={...y,cells:[...y.cells]},g(i),_()):f();break}case"cols-down":{i.cols>2?(i={...i,cols:i.cols-1},g(i),_()):f();break}case"cols-up":{i.cols<8?(i={...i,cols:i.cols+1},g(i),_()):f();break}}}function U(){C.innerHTML=`
    <div class="sk-row tg-settings-row" data-scan-row="settings">
      <button
        type="button"
        class="sk-cell tg-settings-btn"
        data-scan-cell
        data-action="cols-down"
        aria-label="Fewer columns"
      >◀ Cols</button>

      <span class="tg-settings-cols-display">
        <span id="tg-cols-label" aria-live="polite" aria-label="Current column count">${i.cols} cols</span>
      </span>

      <button
        type="button"
        class="sk-cell tg-settings-btn"
        data-scan-cell
        data-action="cols-up"
        aria-label="More columns"
      >Cols ▶</button>

      <button
        type="button"
        class="sk-cell tg-settings-btn"
        data-scan-cell
        data-action="reset"
        aria-label="Reset board to defaults"
      >↺ Reset</button>
    </div>
  `}function H(){var s;if(v()){p.hidden=!0;return}p.hidden=!1,(s=p.querySelector(".tg-banner__dismiss"))==null||s.addEventListener("click",()=>{p.hidden=!0})}function V(){H(),U(),_()}V();
