var g=Object.defineProperty;var w=(e,t,s)=>t in e?g(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s;var o=(e,t,s)=>w(e,typeof t!="symbol"?t+"":t,s);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const n of a)if(n.type==="childList")for(const u of n.addedNodes)u.tagName==="LINK"&&u.rel==="modulepreload"&&i(u)}).observe(document,{childList:!0,subtree:!0});function s(a){const n={};return a.integrity&&(n.integrity=a.integrity),a.referrerPolicy&&(n.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?n.credentials="include":a.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function i(a){if(a.ep)return;a.ep=!0;const n=s(a);fetch(a.href,n)}})();var m=Object.defineProperty,y=(e,t,s)=>t in e?m(e,t,{enumerable:!0,configurable:!0,writable:!0,value:s}):e[t]=s,r=(e,t,s)=>y(e,typeof t!="symbol"?t+"":t,s);class v{constructor(){r(this,"_currentCell",null),r(this,"_currentRow",null)}highlightRow(t){this._currentRow!==t&&(this._clearRow(),this._currentRow=t,t.classList.add("sk-row-focused"))}highlightCell(t){this._currentCell!==t&&(this._clearCell(),this._currentCell=t,t.classList.add("sk-focused"))}clear(){this._clearCell(),this._clearRow()}_clearCell(){this._currentCell&&(this._currentCell.classList.remove("sk-focused"),this._currentCell=null)}_clearRow(){this._currentRow&&(this._currentRow.classList.remove("sk-row-focused"),this._currentRow=null)}}class b{constructor(t,s){r(this,"_keys"),r(this,"_onTrigger"),r(this,"_pressing",!1),r(this,"_attached",!1),r(this,"_handleKeyDown"),r(this,"_handleKeyUp"),this._keys=new Set(["Space","Enter",...t]),this._onTrigger=s,this._handleKeyDown=i=>{this._keys.has(i.code)&&(this._pressing||(this._pressing=!0,i.code==="Space"&&i.preventDefault(),this._onTrigger()))},this._handleKeyUp=i=>{this._keys.has(i.code)&&(this._pressing=!1)}}attach(){this._attached||(window.addEventListener("keydown",this._handleKeyDown),window.addEventListener("keyup",this._handleKeyUp),this._attached=!0)}detach(){window.removeEventListener("keydown",this._handleKeyDown),window.removeEventListener("keyup",this._handleKeyUp),this._attached=!1,this._pressing=!1}}class k{constructor(t,s){r(this,"_container"),r(this,"_options"),r(this,"_focus"),r(this,"_trigger"),r(this,"_phase","IDLE"),r(this,"_rowIndex",0),r(this,"_cellIndex",0),r(this,"_intervalId",null),this._container=t,this._options={scanIntervalMs:s.scanIntervalMs??1e3,triggerKeys:s.triggerKeys??[],onActivate:s.onActivate},this._focus=new v,this._trigger=new b(this._options.triggerKeys,()=>this._onTrigger())}start(){this._phase==="IDLE"&&(this._trigger.attach(),this._enterRowScan())}stop(){this._clearInterval(),this._trigger.detach(),this._focus.clear(),this._phase="IDLE"}reset(){this._clearInterval(),this._trigger.detach(),this._focus.clear(),this._phase="IDLE",this._rowIndex=0,this._cellIndex=0}_rows(){return Array.from(this._container.querySelectorAll("[data-scan-row]"))}_cells(t){return Array.from(t.querySelectorAll("[data-scan-cell]"))}_enterRowScan(){this._phase="ROW_SCAN",this._rowIndex=0,this._cellIndex=0,this._highlightCurrentRow(),this._clearInterval(),this._intervalId=setInterval(()=>this._tickRow(),this._options.scanIntervalMs)}_tickRow(){const t=this._rows();t.length!==0&&(this._rowIndex=(this._rowIndex+1)%t.length,this._highlightCurrentRow())}_highlightCurrentRow(){const t=this._rows();t.length!==0&&(this._focus.clear(),this._focus.highlightRow(t[this._rowIndex]))}_enterCellScan(){this._phase="CELL_SCAN",this._cellIndex=0;const t=this._rows();if(t.length===0){this._enterRowScan();return}const s=t[this._rowIndex];if(this._cells(s).length===0){this._enterRowScan();return}this._highlightCurrentCell(s),this._clearInterval(),this._intervalId=setInterval(()=>this._tickCell(s),this._options.scanIntervalMs)}_tickCell(t){const s=this._cells(t);if(s.length===0){this._enterRowScan();return}if(this._cellIndex++,this._cellIndex>=s.length){this._enterRowScan();return}this._highlightCurrentCell(t)}_highlightCurrentCell(t){const s=this._cells(t);s.length!==0&&(this._focus.clear(),this._focus.highlightRow(t),this._focus.highlightCell(s[this._cellIndex]))}_onTrigger(){if(this._phase==="ROW_SCAN")this._clearInterval(),this._enterCellScan();else if(this._phase==="CELL_SCAN"){this._clearInterval();const t=this._rows()[this._rowIndex],s=this._cells(t)[this._cellIndex];this._focus.clear(),this._enterRowScan(),s&&this._options.onActivate(s)}}_clearInterval(){this._intervalId!==null&&(clearInterval(this._intervalId),this._intervalId=null)}}const I="general-knowledge",C="General Knowledge",S=[{front:"What colour do you get when you mix red and blue?",back:"Purple"},{front:"How many days are in a week?",back:"Seven"},{front:"What is the opposite of hot?",back:"Cold"},{front:"How many months are in a year?",back:"Twelve"},{front:"What planet do we live on?",back:"Earth"},{front:"What is 5 plus 5?",back:"Ten"},{front:"How many sides does a triangle have?",back:"Three"},{front:"What animal says 'moo'?",back:"A cow"},{front:"What colour is the sky on a sunny day?",back:"Blue"},{front:"How many fingers are on one hand?",back:"Five"},{front:"What do you call frozen water?",back:"Ice"},{front:"What comes after Tuesday?",back:"Wednesday"}],A={id:I,title:C,cards:S},R=[A];class L{constructor(t){o(this,"_deck");o(this,"_queue");o(this,"_state");o(this,"_hadAgain");o(this,"_repetitions");o(this,"_firstAttemptCorrect");this._deck=t,this._queue=t.cards.map((s,i)=>({card:s,originalIndex:i})),this._hadAgain=new Map,this._repetitions=0,this._firstAttemptCorrect=0,this._state=this._makeFrontState()}get state(){return this._state}reveal(){this._state.phase==="front"&&(this._state={phase:"back",card:this._state.card,index:this._state.index})}gotIt(){if(this._state.phase!=="back")return;const{index:t}=this._state;this._hadAgain.get(t)||this._firstAttemptCorrect++,this._queue.shift(),this._queue.length===0?this._state={phase:"summary",result:{total:this._deck.cards.length,firstAttemptCorrect:this._firstAttemptCorrect,repetitions:this._repetitions,completedAt:new Date().toISOString()}}:this._state=this._makeFrontState()}again(){if(this._state.phase!=="back")return;const t=this._queue[0];this._hadAgain.set(t.originalIndex,!0),this._repetitions++,this._queue.push(this._queue.shift()),this._state=this._makeFrontState()}restart(){this._queue=this._deck.cards.map((t,s)=>({card:t,originalIndex:s})),this._hadAgain=new Map,this._repetitions=0,this._firstAttemptCorrect=0,this._state=this._makeFrontState()}_makeFrontState(){const t=this._queue[0];return{phase:"front",card:t.card,index:t.originalIndex}}}function p(e){const t=e.total>0?Math.round(e.firstAttemptCorrect/e.total*100):0;return`${e.firstAttemptCorrect} of ${e.total} on first try (${t}%) · ${e.repetitions} repeat${e.repetitions!==1?"s":""}`}const f="sweepkit.drillcards.lastscore";function x(e){try{localStorage.setItem(f,JSON.stringify(e))}catch{}}function E(){try{const e=localStorage.getItem(f);if(!e)return null;const t=JSON.parse(e);return K(t)?t:null}catch{return null}}function K(e){if(typeof e!="object"||e===null)return!1;const t=e;return typeof t.total=="number"&&typeof t.firstAttemptCorrect=="number"&&typeof t.repetitions=="number"&&typeof t.completedAt=="string"}const M=R[0];let c=new L(M),_=null;const l=document.getElementById("card-container");function h(){_&&_.reset(),D(c.state),_=new k(l,{scanIntervalMs:1500,onActivate:O}),_.start()}function D(e){if(l.innerHTML="",e.phase==="front")l.innerHTML=`
      <div class="sk-row dc-row" data-scan-row="0">
        <button
          type="button"
          class="sk-cell dc-card dc-card--front"
          data-scan-cell
          data-action="reveal"
          aria-label="Reveal answer"
        >
          <span class="dc-card__prompt" aria-hidden="true">Press switch to reveal</span>
          <p class="dc-card__front">${d(e.card.front)}</p>
        </button>
      </div>
    `;else if(e.phase==="back")l.innerHTML=`
      <div class="dc-answer-panel" role="region" aria-label="Answer">
        <p class="dc-card__back">${d(e.card.back)}</p>
      </div>
      <div class="sk-row dc-row dc-row--actions" data-scan-row="0">
        <button
          type="button"
          class="sk-cell dc-btn dc-btn--got-it"
          data-scan-cell
          data-action="got-it"
          aria-label="Got it — I knew that"
        >✓ Got it</button>
        <button
          type="button"
          class="sk-cell dc-btn dc-btn--again"
          data-scan-cell
          data-action="again"
          aria-label="Again — show me later"
        >↩ Again</button>
      </div>
    `;else{const{result:t}=e,s=E(),i=s&&s.completedAt!==t.completedAt?`<p class="dc-summary__prev">Last session: ${d(p(s))}</p>`:"";l.innerHTML=`
      <div class="dc-summary" role="region" aria-label="Session summary">
        <h2 class="dc-summary__title">Session complete!</h2>
        <p class="dc-summary__score">${d(p(t))}</p>
        ${i}
      </div>
      <div class="sk-row dc-row" data-scan-row="0">
        <button
          type="button"
          class="sk-cell dc-btn dc-btn--restart"
          data-scan-cell
          data-action="restart"
          aria-label="Start again"
        >↺ Start again</button>
      </div>
    `}}function O(e){switch(e.dataset.action){case"reveal":c.reveal(),h();break;case"got-it":c.gotIt(),c.state.phase==="summary"&&x(c.state.result),h();break;case"again":c.again(),h();break;case"restart":c.restart(),h();break}}function d(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}h();
