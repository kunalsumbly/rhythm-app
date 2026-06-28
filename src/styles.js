export const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
.app{
  --bg:#131D1B; --surface:#1B2926; --surface2:#213430; --line:#2C413C;
  --ink:#ECE7DA; --muted:#93A69E; --amber:#E2A65A; --sage:#84B6A1; --clay:#CC7A53;
  --display:'Space Grotesk',sans-serif; --body:'IBM Plex Sans',sans-serif; --mono:'IBM Plex Mono',monospace;
  font-family:var(--body); color:var(--ink); background:var(--bg); line-height:1.5;
  max-width:430px; margin:0 auto; height:min(820px,90vh); display:flex; flex-direction:column;
  border:1px solid var(--line); border-radius:28px; overflow:hidden; position:relative;
}
.app *{box-sizing:border-box;}
.screen{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;}
.screen::-webkit-scrollbar{width:0;}
.pad{padding:26px 20px 28px;}

/* tabbar */
.tabbar{flex:0 0 auto;display:flex;background:rgba(19,29,27,.92);backdrop-filter:blur(12px);border-top:1px solid var(--line);padding:8px 6px calc(8px + env(safe-area-inset-bottom));}
.tab{flex:1;background:none;border:none;color:var(--muted);display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 0;cursor:pointer;font-family:var(--body);transition:color .18s;}
.tab span{font-size:10.5px;letter-spacing:.02em;}
.tab.on{color:var(--amber);}
.tab:focus-visible{outline:2px solid var(--sage);outline-offset:-2px;border-radius:8px;}

/* home */
.hm-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:20px;}
.hm-eyebrow{font-family:var(--mono);font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--sage);margin-bottom:6px;}
.hm-greet{font-family:var(--display);font-weight:600;font-size:27px;letter-spacing:-.02em;margin:0;line-height:1.05;}
.hm-badge{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;font-family:var(--mono);font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;border:1px solid var(--line);border-radius:999px;padding:6px 11px;color:var(--amber);}
.hm-badge.home{color:var(--sage);}

.hm-hero{background:linear-gradient(135deg,var(--surface2),var(--surface));border:1px solid var(--line);border-top:2px solid var(--amber);border-radius:16px;padding:18px 20px;margin-bottom:14px;}
.tday-nudge{display:flex;align-items:center;gap:8px;width:100%;text-align:left;background:var(--surface);border:1px solid var(--line);border-left:2px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:14px;color:var(--ink);font-family:var(--body);font-size:13px;line-height:1.45;}
.tday-nudge.acc-clay{border-left-color:var(--clay);}
.tday-nudge.acc-sage{border-left-color:var(--sage);}
button.tday-nudge{cursor:pointer;}
.tday-nudge svg{flex:0 0 auto;margin-left:auto;color:var(--muted);}
.hm-hero-tag{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--amber);margin-bottom:12px;}
.hm-hero-main{display:flex;align-items:baseline;gap:12px;}
.hm-hero-time{font-family:var(--mono);font-size:15px;color:var(--muted);}
.hm-hero-label{font-family:var(--display);font-weight:600;font-size:21px;}
.hm-hero-sub{color:var(--muted);font-size:13px;margin-top:4px;}
.hm-hero-state{margin-top:12px;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-family:var(--mono);color:var(--muted);}
.hm-hero-state.done{color:var(--sage);}
.hm-hero-state.live{color:var(--amber);}
.hm-hero-confirm{margin-top:14px;}
.hm-hero-confirm>span{display:block;font-size:12px;font-family:var(--mono);color:var(--ink);margin-bottom:9px;}
.hm-hero-confirm-btns{display:flex;gap:8px;}
.hm-confirm{display:inline-flex;align-items:center;gap:6px;border-radius:9px;padding:9px 14px;font-family:var(--display);font-weight:500;font-size:13px;cursor:pointer;border:1px solid var(--line);transition:all .18s;}
.hm-confirm.yes{background:var(--sage);border-color:var(--sage);color:var(--bg);}
.hm-confirm.no{background:none;color:var(--muted);}
.hm-confirm.no:hover{color:var(--ink);border-color:var(--muted);}

.hm-charge{display:flex;align-items:center;gap:12px;}
.hm-charge.sm{gap:7px;}
.ring-bg{fill:none;stroke:var(--line);stroke-width:5;}
.ring-fg{fill:none;stroke:var(--amber);stroke-width:5;stroke-linecap:round;transition:stroke-dashoffset .6s cubic-bezier(.4,0,.2,1);}
.hm-charge.sm strong{font-family:var(--mono);font-size:13px;color:var(--muted);}


/* screen headers */
.sc-head{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:18px;}
.sc-title{font-family:var(--display);font-weight:600;font-size:26px;letter-spacing:-.02em;margin:0;}
.sc-date{font-family:var(--mono);font-size:11px;color:var(--muted);letter-spacing:.04em;}
.co-intro{color:var(--muted);font-size:14px;margin:0 0 18px;}

/* toggle */
.rh-toggle{display:flex;gap:8px;margin-bottom:16px;}
.rh-toggle button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;background:var(--surface);border:1px solid var(--line);border-radius:11px;padding:10px;color:var(--muted);font-family:var(--display);font-weight:500;font-size:13.5px;cursor:pointer;transition:all .2s;}
.rh-toggle button em{font-style:normal;font-family:var(--mono);font-size:9.5px;opacity:.7;}
.rh-toggle button.on{background:var(--surface2);border-color:var(--amber);color:var(--ink);}
.rh-toggle button.on svg{color:var(--amber);}

/* cards */
.rh-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px;margin-bottom:14px;}
.rh-card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px;}
.rh-label{font-family:var(--mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink);display:inline-flex;align-items:center;gap:7px;}
.rh-sub{font-family:var(--mono);font-size:10.5px;color:var(--muted);}

.arc-svg{width:100%;height:auto;display:block;}
.axis{stroke:var(--line);stroke-width:1;}
.tick{fill:var(--muted);font-family:var(--mono);font-size:11px;text-anchor:middle;}
.arc-line{stroke:var(--amber);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.4s cubic-bezier(.4,0,.2,1) .1s forwards;}
.arc-area{opacity:0;animation:fade 1s ease .8s forwards;}
@keyframes draw{to{stroke-dashoffset:0;}}@keyframes fade{to{opacity:1;}}
.dot{stroke:var(--bg);stroke-width:2;}.dot-amber{fill:var(--amber);}.dot-sage{fill:var(--sage);}
.mark{font-family:var(--mono);font-size:10.5px;text-anchor:middle;}.mark-amber{fill:var(--amber);}.mark-sage{fill:var(--sage);}
.rh-blocks{display:flex;gap:7px;margin-top:16px;flex-wrap:wrap;}
.block{flex:1 1 calc(33.33% - 5px);min-width:84px;background:var(--surface2);border:1px solid var(--line);border-radius:10px;padding:9px 10px;display:flex;flex-direction:column;gap:2px;border-top-width:2px;}
.block-amber{border-top-color:var(--amber);}.block-sage{border-top-color:var(--sage);}.block-plain{border-top-color:var(--line);}
.block-t{font-family:var(--mono);font-size:10.5px;color:var(--muted);}
.block-l{font-family:var(--display);font-weight:500;font-size:13px;}
.block-s{font-size:10.5px;color:var(--muted);}

/* schedule editor */
.rh-head-right{display:flex;align-items:center;gap:12px;}
.rh-edit{background:none;border:1px solid var(--line);border-radius:8px;padding:5px 11px;color:var(--muted);font-family:var(--mono);font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;}
.rh-edit:hover{color:var(--ink);border-color:var(--muted);}
.sched-edit{display:flex;flex-direction:column;gap:9px;margin-top:16px;}
.sched-row{display:flex;gap:8px;align-items:flex-start;}
.sched-edit input{width:100%;background:var(--surface2);border:1px solid var(--line);border-radius:8px;padding:9px 10px;color:var(--ink);font-family:var(--body);font-size:13px;}
.sched-edit input:focus{outline:none;border-color:var(--amber);}
.sched-t{flex:0 0 58px;font-family:var(--mono)!important;}
.sched-fields{flex:1;display:flex;flex-direction:column;gap:6px;}
.sched-del{flex:0 0 auto;background:none;border:1px solid var(--line);border-radius:8px;width:34px;height:36px;color:var(--muted);font-size:18px;line-height:1;cursor:pointer;}
.sched-del:hover{color:var(--clay);border-color:var(--clay);}
.sched-actions{display:flex;gap:8px;margin-top:4px;}
.sched-add,.sched-reset{flex:1;background:none;border:1px dashed var(--line);border-radius:9px;padding:9px;color:var(--muted);font-family:var(--body);font-size:12.5px;cursor:pointer;}
.sched-add:hover,.sched-reset:hover{color:var(--ink);border-color:var(--muted);}
.sched-save-row{display:flex;gap:8px;margin-top:10px;}
.sched-cancel{background:none;border:1px solid var(--line);border-radius:9px;padding:10px 16px;color:var(--muted);font-family:var(--display);font-weight:500;font-size:13px;cursor:pointer;}
.sched-save{flex:1;background:var(--amber);border:none;border-radius:9px;padding:10px;color:var(--bg);font-family:var(--display);font-weight:600;font-size:13px;cursor:pointer;}

.rh-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px;}
.practice{width:100%;text-align:left;display:flex;align-items:flex-start;gap:12px;background:var(--surface2);border:1px solid var(--line);border-radius:11px;padding:13px 14px;color:var(--ink);cursor:pointer;transition:all .18s;font-family:var(--body);}
.practice:active{transform:scale(.99);}
.pr-box{flex:0 0 auto;width:22px;height:22px;border-radius:7px;border:1.5px solid var(--line);display:grid;place-items:center;margin-top:1px;transition:all .2s;}
.pr-box svg{opacity:0;transform:scale(.6);transition:all .2s;color:var(--bg);}
.practice.on .pr-box{background:var(--amber);border-color:var(--amber);}
.practice.acc-sage.on .pr-box{background:var(--sage);border-color:var(--sage);}
.practice.on .pr-box svg{opacity:1;transform:scale(1);}
.pr-icon{flex:0 0 auto;color:var(--sage);margin-top:1px;}.practice.acc-amber .pr-icon{color:var(--amber);}
.pr-text{display:flex;flex-direction:column;gap:3px;}
.pr-label{font-family:var(--display);font-weight:500;font-size:14.5px;}
.pr-detail{color:var(--muted);font-size:12.5px;line-height:1.45;}
.practice.on .pr-label{color:var(--muted);}

.ci-q{margin-bottom:13px;}
.ci-prompt{display:block;font-family:var(--display);font-weight:500;font-size:14px;margin-bottom:8px;}
.seg{display:flex;gap:6px;}
.seg-b{flex:1;background:var(--surface2);border:1px solid var(--line);border-radius:9px;padding:9px 6px;color:var(--muted);font-family:var(--body);font-size:12px;cursor:pointer;transition:all .18s;line-height:1.25;}
.seg-b.lvl0.on{background:rgba(132,182,161,.18);border-color:var(--sage);color:var(--ink);}
.seg-b.lvl1.on{background:rgba(226,166,90,.18);border-color:var(--amber);color:var(--ink);}
.seg-b.lvl2.on{background:rgba(204,122,83,.18);border-color:var(--clay);color:var(--ink);}
.ci-msg{margin:6px 0 14px;font-size:12.5px;color:var(--muted);line-height:1.5;}
.ci-msg.live{color:var(--ink);}
.ci-note{margin:0 0 16px;}
.ci-note label{display:block;font-family:var(--mono);font-size:10px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:7px;}
.ci-note input{width:100%;background:var(--surface2);border:1px solid var(--line);border-radius:9px;padding:11px 13px;color:var(--ink);font-family:var(--body);font-size:13px;}
.ci-note input::placeholder{color:var(--muted);opacity:.7;}
.ci-note input:focus{outline:none;border-color:var(--amber);}
.ci-trend{display:flex;align-items:center;gap:7px;padding-top:14px;border-top:1px solid var(--line);flex-wrap:wrap;}
.tr-dot{width:14px;height:14px;border-radius:5px;background:var(--surface2);border:1px solid var(--line);}
.tr-none{background:rgba(147,166,158,.12);border-color:rgba(147,166,158,.22);}
.tr-low{background:var(--clay);border-color:var(--clay);}
.tr-mid{background:rgba(226,166,90,.7);border-color:var(--amber);}.tr-good{background:var(--sage);border-color:var(--sage);}
.tr-dot.now{box-shadow:0 0 0 2px var(--bg),0 0 0 3px var(--ink);}
.tr-cap{margin-left:auto;font-family:var(--mono);font-size:10px;color:var(--muted);}

.wk-notes{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;}
.wk-notes li{display:flex;gap:11px;font-size:13px;color:var(--ink);line-height:1.4;}
.wk-note-day{flex:0 0 34px;font-family:var(--mono);font-size:10.5px;letter-spacing:.04em;text-transform:uppercase;color:var(--sage);padding-top:2px;}
.wk-ref-head{font-family:var(--mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:20px 0 11px;}
.cadence{display:flex;flex-direction:column;gap:14px;}
.cad-day{font-family:var(--mono);font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--amber);display:inline-flex;align-items:center;gap:6px;}
.cad p{margin:5px 0 0;font-size:13px;color:var(--muted);}
.rails{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px;}
.rails li{display:flex;gap:11px;font-size:13px;color:var(--muted);}
.rail-i{flex:0 0 auto;width:6px;height:6px;border-radius:50%;background:var(--sage);margin-top:6px;}
.rh-foot{display:flex;align-items:center;gap:9px;padding:14px 16px;background:var(--surface);border:1px solid var(--line);border-radius:12px;color:var(--muted);font-size:12.5px;}
.rh-foot svg{color:var(--amber);flex:0 0 auto;}

/* coach */
.dg-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;}
.dg-opt{display:flex;align-items:center;gap:10px;text-align:left;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px;color:var(--ink);cursor:pointer;font-family:var(--display);font-weight:500;font-size:13px;transition:all .18s;}
.dg-opt:active{transform:scale(.98);}
.dg-opt-i{flex:0 0 auto;color:var(--sage);}.acc-amber .dg-opt-i{color:var(--amber);}
.dg-opt.acc-clay{grid-column:1 / -1;background:var(--surface2);}.dg-opt.acc-clay .dg-opt-i{color:var(--clay);}
.dg-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:20px;animation:rise .35s cubic-bezier(.4,0,.2,1);}
@keyframes rise{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:none;}}
.dg-back{background:none;border:none;color:var(--muted);font-family:var(--mono);font-size:11px;display:inline-flex;align-items:center;gap:5px;cursor:pointer;padding:0;margin-bottom:14px;}
.dg-chip{display:inline-flex;align-items:center;gap:7px;font-family:var(--mono);font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--sage);border:1px solid var(--line);border-radius:999px;padding:6px 12px;margin-bottom:15px;}
.dg-chip.acc-amber{color:var(--amber);}.dg-chip.clay{color:var(--clay);}
.dg-probe-q{font-family:var(--display);font-weight:500;font-size:17px;margin:0 0 15px;}
.dg-probe-opts{display:flex;flex-direction:column;gap:8px;}
.dg-probe-b{text-align:left;background:var(--surface2);border:1px solid var(--line);border-radius:10px;padding:12px 14px;color:var(--ink);font-family:var(--body);font-size:13.5px;cursor:pointer;transition:all .16s;}
.dg-probe-b:active{transform:translateX(2px);}
.dg-root-name{font-size:13px;color:var(--muted);margin-bottom:8px;}
.dg-root-name strong{font-family:var(--display);font-size:19px;color:var(--ink);font-weight:600;display:block;margin-top:2px;}
.dg-reframe{margin:0 0 16px;font-size:13.5px;opacity:.92;}
.dg-try{background:var(--surface2);border-left:2px solid var(--amber);border-radius:0 10px 10px 0;padding:12px 15px;margin-bottom:16px;}
.dg-try-tag{font-family:var(--mono);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--amber);}
.dg-try p{margin:5px 0 0;font-size:13.5px;}
.dg-res{display:flex;flex-direction:column;margin-bottom:16px;}
.dg-res-row{display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-bottom:1px solid var(--line);}
.dg-res-row:last-child{border-bottom:none;}
.dg-res-i{flex:0 0 auto;color:var(--sage);margin-top:2px;}
.dg-res-tx{display:flex;flex-direction:column;gap:1px;}
.dg-res-type{font-family:var(--mono);font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);}
.dg-res-title{font-family:var(--display);font-weight:600;font-size:14.5px;}
.dg-res-by{font-size:12px;color:var(--muted);}
.dg-fit{background:rgba(132,182,161,.1);border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-size:13px;}
.dg-fit span{display:block;font-family:var(--mono);font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--sage);margin-bottom:5px;}
.dg-restart{margin-top:16px;width:100%;background:none;border:1px dashed var(--line);border-radius:10px;padding:11px;color:var(--muted);font-family:var(--mono);font-size:11px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;}
.dg-low{border-color:var(--clay);}
.dg-low-lead{font-family:var(--display);font-weight:500;font-size:15px;line-height:1.45;margin:0 0 12px;}
.dg-low-body{font-size:13.5px;opacity:.9;margin:0 0 16px;}
.dg-low-cta{background:var(--surface2);border-radius:10px;padding:12px 14px;font-size:13px;color:var(--muted);}

@media (prefers-reduced-motion:reduce){.arc-line{animation:none;stroke-dashoffset:0;}.arc-area{animation:none;opacity:1;}.dg-card{animation:none;}}
`;
