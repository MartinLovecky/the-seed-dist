// ════════════════════════════════════════════════════════════
// §2 CSS  
// ════════════════════════════════════════════════════════════
const CSS = {};

CSS.ui = /* css */`
        /* ── Data Management collapsibles ──────────────── */
        .dm-collapse {
          border:1px solid rgba(110,70,20,.18); border-radius:4px;
          padding:0; margin-bottom:8px; background:rgba(255,255,255,.06);
          flex-shrink:0;
        }
        .dm-collapse > summary {
          cursor:pointer; padding:8px 10px; list-style:none;
          font-family:Georgia,serif; font-size:11px; font-weight:bold;
          color:#2a1606; display:flex; align-items:center; gap:6px;
          user-select:none;
        }
        .dm-collapse > summary::-webkit-details-marker { display:none; }
        .dm-collapse > summary::before {
          content:'▸'; font-size:10px; color:#8a5c20;
          transition:transform .15s; display:inline-block;
        }
        .dm-collapse[open] > summary::before { transform:rotate(90deg); }
        .dm-collapse[open] > summary { border-bottom:1px solid rgba(110,70,20,.12); }
        .dm-collapse-body { padding:8px 10px; }
        .dm-collapse .dm-badge {
          margin-left:auto; font-family:Georgia,serif; font-style:italic;
          font-size:10px; font-weight:normal; color:#8a6030;
        }
        .dm-collapse .dm-badge.ok  { color:#4a7a2a; }
        .dm-collapse .dm-badge.err { color:#a04020; }
        /* ── FAB ───────────────────────────────────────── */
        #kes-fab{
          position:fixed;bottom:20px;right:20px;z-index:999999;
          width:52px;height:52px;border-radius:50%;
          background:radial-gradient(circle at 35% 35%,#3a1e08,#1a0a02);
          border:2px solid #8a5c20;
          box-shadow:0 2px 14px rgba(0,0,0,.6),0 0 0 1px #4a2e08,inset 0 1px 2px rgba(200,160,64,.2);
          cursor:pointer;user-select:none;
          display:flex;align-items:center;justify-content:center;
          transition:transform .2s,box-shadow .2s;
        }
        #kes-fab:hover{transform:scale(1.08);box-shadow:0 4px 20px rgba(0,0,0,.7),0 0 12px rgba(138,92,32,.3),0 0 0 1px #6a4010;}
        #kes-fab:active{transform:scale(.95);}
        #kes-fab-icon{
          font-family:'Georgia','Times New Roman',serif;font-size:18px;color:#c8a040;
          text-shadow:0 0 8px rgba(200,160,64,.5);line-height:1;pointer-events:none;
        }
        #kes-fab-pulse{
          position:absolute;inset:-4px;border-radius:50%;
          border:1.5px solid rgba(200,160,64,.4);
          animation:seed-pulse 3s ease-in-out infinite;pointer-events:none;
        }
        #kes-fab-warn{
          position:absolute;top:-2px;right:-2px;
          width:14px;height:14px;border-radius:50%;
          background:radial-gradient(circle at 35% 35%,#ff5544,#a01010);
          border:2px solid #3a1e08;
          box-shadow:0 0 8px rgba(255,80,60,.7);
          display:none;pointer-events:none;
        }
        #kes-fab.warn #kes-fab-warn{display:block;}
        @keyframes seed-pulse{0%,100%{opacity:0;transform:scale(.92);}60%{opacity:1;transform:scale(1.06);}}
        /* ── Overlay ───────────────────────────────────── */
        #kes-overlay{
          position:fixed;inset:0;z-index:999998;display:none;
          background:radial-gradient(ellipse at center,rgba(0,0,0,.5),rgba(0,0,0,.8));
        }
        /* ── Book panel ────────────────────────────────── */
        #kes-panel{
          position:fixed;top:50%;left:50%;
          transform:translate(-50%,-50%) scale(.92) rotateY(-4deg);
          z-index:999999;display:none;
          width:1125px;max-width:98vw;
          border-radius:3px;
          filter:drop-shadow(0 28px 56px rgba(0,0,0,.75));
          opacity:0;transition:opacity .35s,transform .35s,width .25s;
          font-family:'Georgia','Times New Roman',serif;
        }
        #kes-panel.seed-open{
          opacity:1;transform:translate(-50%,-50%) scale(1) rotateY(0deg);
        }
        /* ── Player ID warning banner ──────────────────── */
        #kes-id-warning{
          display:none;
          align-items:center;gap:10px;
          padding:10px 14px;margin-bottom:8px;
          font-family:'Georgia',serif;font-size:12px;line-height:1.4;
          color:#4a2e08;
          background:linear-gradient(180deg,#f5d878,#e8c04a);
          border:2px solid #8a5c20;
          border-radius:6px 6px 0 0;
          box-shadow:0 4px 14px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.4);
        }
        #kes-id-warning.visible{
          display:flex;
        }
        #kes-id-warning .seed-id-warn-icon{
          font-size:18px;line-height:1;flex-shrink:0;
          filter:drop-shadow(0 1px 2px rgba(0,0,0,.35));
        }
        #kes-id-warning .seed-id-warn-text{
          flex:1;font-weight:600;
          text-shadow:0 1px 0 rgba(255,255,255,.5);
        }
        #kes-id-warning .seed-id-warn-text strong{
          display:block;font-size:13px;color:#2a1606;margin-bottom:2px;
        }
        #kes-id-warning .seed-id-warn-text span{
          font-weight:400;font-style:italic;font-size:11px;color:#5a3810;
        }
        #kes-id-warning .seed-id-warn-btn{
          font-family:'Georgia',serif;font-size:11px;font-weight:700;
          letter-spacing:.4px;
          color:#f5e8c0;
          background:linear-gradient(180deg,#5a3010,#3a1e08);
          border:1px solid #2a1406;
          border-radius:4px;
          padding:6px 14px;cursor:pointer;
          box-shadow:0 2px 6px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,200,120,.25);
          transition:all .15s;white-space:nowrap;
        }
        #kes-id-warning .seed-id-warn-btn:hover{
          background:linear-gradient(180deg,#7a4020,#4a2408);
          transform:translateY(-1px);
          box-shadow:0 4px 10px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,200,120,.35);
        }
        #kes-id-warning .seed-id-warn-btn:active{
          transform:translateY(0);
        }
        /* ── Size modes ────────────────────────────────── */
        #kes-panel.size-1080 { width:1125px; }
        #kes-panel.size-1080 .sb-pages { height:620px; }
        #kes-panel.size-1080 .sb-mod-name { font-size:13px; }
        #kes-panel.size-1080 .sb-page { padding:20px 24px 36px; }
        #kes-panel.size-1080 .sb-page-title { font-size:14px; }
        #kes-panel.size-1080 .sb-group-name { font-size:10.5px; }
        #kes-panel.size-1080 .sb-cover { width:52px; }
        #kes-panel.size-1080 .sb-spine { width:24px; }
        #kes-panel.size-1080 .sb-pgnum { font-size:11px; }
        #kes-panel.size-2k { width:1520px; }
        #kes-panel.size-2k .sb-pages { height:860px; }
        #kes-panel.size-2k .sb-mod { padding:8px 13px; gap:9px; }
        #kes-panel.size-2k .sb-mod-name { font-size:15px; }
        #kes-panel.size-2k .sb-seal { width:24px; height:24px; font-size:9px; }
        #kes-panel.size-2k .sb-page { padding:28px 34px 46px; }
        #kes-panel.size-2k .sb-page-title { font-size:18px; letter-spacing:1.5px; }
        #kes-panel.size-2k .sb-page-sub { font-size:12px; }
        #kes-panel.size-2k .sb-page-hdr { margin-bottom:20px; padding-bottom:12px; }
        #kes-panel.size-2k .sb-group-name { font-size:13px; letter-spacing:1.5px; }
        #kes-panel.size-2k .sb-group-ct { font-size:12px; }
        #kes-panel.size-2k .sb-group-hdr { margin-bottom:8px; padding-bottom:5px; }
        #kes-panel.size-2k .sb-grid { gap:6px; }
        #kes-panel.size-2k .sb-note { font-size:11px; }
        #kes-panel.size-2k .sb-cover { width:68px; }
        #kes-panel.size-2k .sb-spine { width:30px; }
        #kes-panel.size-2k .sb-corner { width:90px; height:90px; }
        #kes-panel.size-2k .sb-pgnum { font-size:14px; bottom:14px; }
        #kes-panel.size-2k .sb-btn { font-size:13px; padding:6px 18px; }
        #kes-panel.size-2k .sb-nav-title { font-size:14px; }
        #kes-panel.size-2k .sb-nav-page { font-size:12px; }
        #kes-panel.size-2k .sb-nav-btn { font-size:13px; padding:7px 20px; }
        #kes-panel.size-2k .sb-size-btn { font-size:12px; padding:5px 16px; }
        #kes-panel.size-2k .sp-gem { width:16px; height:16px; }
        #kes-panel.size-2k .sp-clasp { width:18px; height:28px; }
        /* ── Size toggle button ─────────────────────────── */
        #kes-size-toggle{
          position:absolute;top:10px;right:10px;z-index:10;
          font-family:'Georgia',serif;font-size:9px;letter-spacing:.6px;
          background:rgba(110,70,20,.08);border:1px solid rgba(110,70,20,.22);
          color:#7a5018;border-radius:2px;padding:3px 9px;cursor:pointer;
          transition:all .15s;user-select:none;
        }
        #kes-size-toggle:hover{background:rgba(110,70,20,.15);border-color:#8a5c20;color:#3a2208;}
        /* ── Book structure ────────────────────────────── */
        .sb-book{display:flex;width:100%;min-width:0;}
        .sb-cover{
          width:52px;flex-shrink:0;position:relative;
          border:2px solid #5a3818;
        }
        .sb-cover-l{
          background:linear-gradient(90deg,#1c0f05 0%,#321a08 40%,#3e2210 70%,#2a1508 100%);
          border-radius:8px 0 0 8px;border-right:none;
        }
        .sb-cover-r{
          background:linear-gradient(90deg,#2a1508 0%,#3e2210 30%,#321a08 60%,#1c0f05 100%);
          border-radius:0 8px 8px 0;border-left:none;
        }
        .sb-cover::before,.sb-cover::after{
          content:'';position:absolute;width:9px;height:9px;border-radius:50%;
          background:radial-gradient(circle at 35% 35%,#c8a040,#5a3808);
          border:1px solid #c8a040;left:50%;transform:translateX(-50%);
          box-shadow:0 0 4px rgba(200,160,64,.3);
        }
        .sb-cover::before{top:16px;}.sb-cover::after{bottom:16px;}
        .sb-cover-r::before{top:16px;}.sb-cover-r::after{bottom:16px;}
        /* ── Pages area ────────────────────────────────── */
        .sb-pages{flex:1;display:flex;border-top:2px solid #4a2e10;border-bottom:2px solid #4a2e10;height:620px;}
        /* ── Single page ───────────────────────────────── */
        .sb-page{flex:1;position:relative;overflow:visible;padding:20px 24px 36px;}
        .sb-page-l{
          background:
            radial-gradient(ellipse at 15% 10%,rgba(180,140,80,.13) 0%,transparent 55%),
            radial-gradient(ellipse at 85% 90%,rgba(110,75,30,.1) 0%,transparent 50%),
            linear-gradient(160deg,#f4ebd0 0%,#ede1bc 35%,#e8dab4 65%,#eee3c4 100%);
          border-right:1px solid #b89050;
          clip-path:inset(0);
        }
        .sb-page-r{
          background:
            radial-gradient(ellipse at 85% 10%,rgba(180,140,80,.13) 0%,transparent 55%),
            radial-gradient(ellipse at 15% 90%,rgba(110,75,30,.1) 0%,transparent 50%),
            linear-gradient(200deg,#eee3c4 0%,#e8dab4 35%,#ede1bc 65%,#f4ebd0 100%);
          border-left:1px solid #b89050;
          clip-path:inset(0);
        }
        /* ruled lines */
        .sb-page::before{
          content:'';position:absolute;inset:0;
          background:repeating-linear-gradient(180deg,transparent 0,transparent 27px,rgba(150,110,50,.07) 27px,rgba(150,110,50,.07) 28px);
          pointer-events:none;z-index:0;
        }
        /* stain corners */
        .sb-page-l::after{content:'';position:absolute;bottom:0;left:0;width:90px;height:90px;background:radial-gradient(ellipse at 0% 100%,rgba(90,55,15,.11) 0%,transparent 70%);pointer-events:none;z-index:0;}
        .sb-page-r::after{content:'';position:absolute;bottom:0;right:0;width:90px;height:90px;background:radial-gradient(ellipse at 100% 100%,rgba(90,55,15,.11) 0%,transparent 70%);pointer-events:none;z-index:0;}
        /* page flip animation */
        .sb-page{transition:opacity .28s,transform .28s;}
        .sb-page.flipping-out{opacity:0;transform:rotateY(-12deg) translateX(-8px);}
        .sb-page.flipping-in{animation:flipIn .3s ease-out forwards;}
        @keyframes flipIn{from{opacity:0;transform:rotateY(12deg) translateX(8px);}to{opacity:1;transform:none;}}
        /* ── Spine ─────────────────────────────────────── */
        .sb-spine{
          width:24px;flex-shrink:0;
          background:linear-gradient(90deg,#180a02,#3a1e08,#180a02);
          border-left:1px solid #4a2e10;border-right:1px solid #4a2e10;
          display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;
          padding:24px 0;
        }
        .sp-gem{width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#c8a040,#3a1e08);border:1px solid #c8a040;box-shadow:0 0 5px rgba(200,160,64,.35);}
        .sp-clasp{width:14px;height:22px;border-radius:2px;background:linear-gradient(180deg,#d4a840,#7a4e10,#d4a840);border:1px solid #c8a040;}
        /* ── Page content wrapper ──────────────────────── */
        .sb-content{position:relative;z-index:1;height:100%;display:flex;flex-direction:column;justify-content:space-between;min-width:0;min-height:0;overflow:hidden;}
        .sb-content svg[viewBox="0 0 220 210"]{max-width:70% !important;height:auto !important;}
        /* ── Corner flourishes ─────────────────────────── */
        .sb-corner{position:absolute;width:68px;height:68px;z-index:2;pointer-events:none;}
        .sb-corner.tl{top:4px;left:4px;}
        .sb-corner.tr{top:4px;right:4px;transform:scaleX(-1);}
        .sb-corner.bl{bottom:4px;left:4px;transform:scaleY(-1);}
        .sb-corner.br{bottom:4px;right:4px;transform:scale(-1,-1);}
        /* ── Page header ───────────────────────────────── */
        .sb-page-hdr{text-align:center;margin-bottom:14px;padding-bottom:8px;position:relative;flex-shrink:0;}
        .sb-page-hdr::after{content:'';position:absolute;bottom:0;left:8%;right:8%;height:1px;background:linear-gradient(90deg,transparent,#7a5018 15%,#c0a040 50%,#7a5018 85%,transparent);}
        .sb-page-title{font-family:'Georgia',serif;font-weight:bold;font-size:14px;color:#2a1606;letter-spacing:1px;text-shadow:0 1px 0 rgba(255,255,255,.45);}
        .sb-page-sub{font-family:'Georgia',serif;font-style:italic;font-size:10px;color:#7a5018;margin-top:2px;}
        /* ── Groups wrapper ─────────────────────────────── */
        .sb-groups-wrap{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;min-height:0;}
        /* ── Ink group ─────────────────────────────────── */
        .sb-group{position:relative;z-index:1;}
        .sb-group-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:5px;padding-bottom:3px;border-bottom:1px solid rgba(110,70,20,.18);}
        .sb-group-name{font-family:'Georgia',serif;font-size:10.5px;letter-spacing:1.2px;color:#2a1606;text-transform:uppercase;display:flex;align-items:center;gap:5px;}
        .sb-group-rune{font-size:11px;color:#8a5a18;opacity:.65;}
        .sb-group-ct{font-family:'Georgia',serif;font-style:italic;font-size:10px;color:#9a7028;}
        /* ── Module grid ───────────────────────────────── */
        .sb-grid{display:grid;gap:4px;}
        .sbg5{grid-template-columns:repeat(5,minmax(0,1fr));}
        .sbg4{grid-template-columns:repeat(4,minmax(0,1fr));}
        .sbg3{grid-template-columns:repeat(3,minmax(0,1fr));}
        .sbg2{grid-template-columns:repeat(2,minmax(0,1fr));}
        /* ── Module item ───────────────────────────────── */
        .sb-mod{
          display:flex;align-items:center;gap:7px;padding:6px 10px;
          border:1px solid rgba(110,70,20,.12);border-radius:2px;
          cursor:pointer;transition:all .14s;background:rgba(255,255,255,.1);
          min-width:0;
        }
        .sb-mod:hover{background:rgba(110,70,20,.09);border-color:rgba(110,70,20,.28);}
        .sb-mod-name{
          font-family:'Georgia',serif;font-size:13px;color:#5a3810;
          overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;
          transition:color .14s;line-height:1.3;
        }
        .sb-mod.is-on .sb-mod-name{color:#1e1004;}
        /* Wax seal toggle */
        .sb-seal{
          width:20px;height:20px;border-radius:50%;flex-shrink:0;
          border:1.5px solid rgba(110,70,20,.22);
          display:flex;align-items:center;justify-content:center;
          font-size:7px;color:rgba(110,70,20,.22);
          background:rgba(255,255,255,.12);transition:all .2s;
          font-family:'Georgia',serif;
        }
        .sb-mod.is-on .sb-seal{
          background:radial-gradient(circle at 35% 32%,#7a3818,#361006);
          border-color:#7a3010;color:rgba(255,210,170,.85);
          box-shadow:0 0 5px rgba(110,40,10,.38);
        }
        /* ── Group note ────────────────────────────────── */
        .sb-note{font-family:'Georgia',serif;font-style:italic;font-size:9px;color:#9a7028;margin-top:3px;position:relative;z-index:1;}
        /* ── Ink btn ───────────────────────────────────── */
        .sb-btn{
          font-family:'Georgia',serif;font-size:10px;letter-spacing:.5px;
          background:none;border:1px solid rgba(110,70,20,.28);color:#4a2e0e;
          padding:4px 13px;border-radius:2px;cursor:pointer;transition:all .14s;
        }
        .sb-btn:hover{background:rgba(110,70,20,.09);border-color:#7a5018;color:#2a1606;}
        /* ── Page number ───────────────────────────────── */
        .sb-pgnum{position:absolute;bottom:9px;font-family:'Georgia',serif;font-style:italic;font-size:11px;color:#9a7028;z-index:2;}
        .sb-pgnum.l{left:18px;}.sb-pgnum.r{right:18px;}
        /* ── Runic watermark ───────────────────────────── */
        .sb-rune{position:absolute;opacity:.04;pointer-events:none;z-index:0;}
        /* ── Navigation ────────────────────────────────── */
        .sb-nav{
            display:flex;justify-content:space-between;align-items:center;
            width:100%;min-width:0;padding:8px 16px;margin-top:0;
            background:linear-gradient(180deg,#1e1008,#150c04);
            border:2px solid #4a2e10;
            border-top:none;
            border-radius:0 0 6px 6px;
            box-shadow:0 6px 20px rgba(0,0,0,.5);
            box-sizing:border-box;
        }
        .sb-nav-btn{
          font-family:'Georgia',serif;font-size:11px;letter-spacing:.5px;
          color:#c8a050;background:rgba(255,255,255,.04);border:1px solid rgba(200,160,64,.25);
          border-radius:2px;padding:5px 16px;cursor:pointer;transition:all .18s;
          text-shadow:0 1px 2px rgba(0,0,0,.5);
        }
        .sb-nav-btn:hover{border-color:#c8a050;color:#f0d080;background:rgba(200,160,64,.1);}
        .sb-nav-btn:disabled{opacity:.3;cursor:default;}
        .sb-nav-btn.home{background:rgba(200,160,64,.1);border-color:rgba(200,160,64,.4);color:#e0c060;}
        .sb-nav-center{text-align:center;}
        .sb-nav-title{font-family:'Georgia',serif;font-weight:bold;font-size:11px;color:#c8a050;letter-spacing:.5px;text-shadow:0 1px 3px rgba(0,0,0,.6);}
        .sb-nav-page{font-family:'Georgia',serif;font-style:italic;font-size:10px;color:#8a6030;margin-top:1px;}
        /* ── Size toggle pill ───────────────────────────── */
        .sb-size-btn{
          font-family:'Georgia',serif;font-size:10px;letter-spacing:.8px;
          color:#8a6030;background:rgba(255,255,255,.04);
          border:1px solid rgba(138,96,48,.3);
          border-radius:10px;padding:4px 12px;cursor:pointer;transition:all .18s;
          text-shadow:0 1px 2px rgba(0,0,0,.4);
        }
        .sb-size-btn:hover{border-color:#c8a050;color:#c8a050;background:rgba(200,160,64,.08);}
        .sb-size-btn.active-2k{color:#c8a050;border-color:rgba(200,160,64,.5);background:rgba(200,160,64,.1);}
        /* ── Ornament divider ──────────────────────────── */
        .sb-ornament{text-align:center;margin:8px 0;position:relative;z-index:1;}
        /* ── Data Management (Chapter IV) ────────────────────── */
        .dm-header { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:10px; }
        .dm-search { flex:1; min-width:150px; padding:6px 10px; font-family:Georgia,serif; font-size:12px; border:1px solid rgba(110,70,20,.2); border-radius:3px; background:rgba(255,255,255,.15); color:#2a1606; }
        .dm-search:focus { outline:none; border-color:#7a5018; background:rgba(255,255,255,.25); }
        .dm-filter { padding:5px 8px; font-family:Georgia,serif; font-size:12px; border:1px solid rgba(110,70,20,.2); border-radius:3px; background:rgba(255,255,255,.1); color:#2a1606; }
        .dm-stats { font-family:Georgia,serif; font-style:italic; font-size:11px; color:#7a5018; margin-left:auto; }
        .dm-accordion { margin-bottom:8px; border:1px solid rgba(110,70,20,.12); border-radius:4px; background:rgba(255,255,255,.06); }
        .dm-accordion summary { cursor:pointer; padding:8px 12px; font-family:Georgia,serif; font-weight:bold; font-size:12px; color:#2a1606; display:flex; align-items:center; gap:8px; }
        .dm-accordion summary span { font-weight:normal; opacity:.6; font-size:11px; }
        .dm-accordion[open] summary { border-bottom:1px solid rgba(110,70,20,.1); }
        .dm-accordion .dm-key-list { padding:4px 8px 8px; }
        .dm-key-row {
          display:flex; align-items:center; gap:8px;
          padding:5px 8px; border-bottom:1px dashed rgba(110,70,20,.07);
          background:rgba(255,255,255,.03);
          transition:background .1s;
        }
        .dm-key-row:hover { background:rgba(255,255,255,.1); }
        .dm-key-name {
          flex:0 0 30%; font-family:Georgia,serif; font-size:11px;
          color:#2a1606; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
        }
        .dm-key-value {
          flex:1; font-family:'Courier New',monospace; font-size:10px;
          color:#5a3810; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
          background:rgba(255,255,255,.1); padding:2px 6px; border-radius:2px;
          max-width:45%;
        }
        .dm-key-value .dm-type-badge {
          display:inline-block; background:rgba(110,70,20,.15); padding:0 6px;
          border-radius:3px; font-size:8px; color:#5a3810; margin-right:5px;
        }
        .dm-key-actions {
          display:flex; gap:4px; flex-shrink:0;
        }
        .dm-key-actions button {
          background:none; border:none; cursor:pointer;
          font-size:12px; padding:2px 4px; border-radius:2px;
          color:rgba(110,70,20,.5); transition:all .15s;
        }
        .dm-key-actions button:hover { background:rgba(110,70,20,.1); color:#2a1606; }
        .dm-key-actions .dm-del { color:rgba(180,50,50,.5); }
        .dm-key-actions .dm-del:hover { color:#a00; background:rgba(200,0,0,.08); }
        .dm-full-json {
          border:1px solid rgba(110,70,20,.15); border-radius:3px;
          background:rgba(255,255,255,.08); padding:6px;
          max-height:180px; overflow:auto; font-family:'Courier New',monospace;
          font-size:10px; white-space:pre-wrap; word-break:break-all;
          color:#2a1606; margin-top:6px;
        }
    `;

CSS.ui += /* css */`
  #kes-overlay{backdrop-filter:blur(5px);background:rgba(3,8,15,.76);}
  #kes-panel{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;filter:drop-shadow(0 30px 80px rgba(0,0,0,.68));}
  .sb-book{border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px rgba(148,163,184,.24),0 18px 60px rgba(0,0,0,.28);}
  .sb-cover{width:18px!important;border:0!important;background:linear-gradient(180deg,#111c2d,#080f1b)!important;}
  .sb-cover::before,.sb-cover::after{display:none;}
  .sb-cover-l,.sb-cover-r{border-radius:0!important;}
  .sb-spine{width:1px!important;padding:0!important;border:0!important;background:#334155!important;}
  .sb-gem{display:none;}
  .sb-pages{height:min(74vh,760px)!important;min-height:440px;border:0!important;background:#0b1220;}
  .sb-page,.sb-page-l,.sb-page-r{padding:24px 26px 38px!important;background:linear-gradient(145deg,#111c2e,#0b1220 72%)!important;border:0!important;color:#e5edf8;}
  .sb-page::before,.sb-page::after{display:none!important;}
  .sb-page-title{font:700 16px/1.3 Inter,ui-sans-serif,system-ui,sans-serif!important;letter-spacing:.2px!important;color:#f1f5f9!important;text-shadow:none!important;}
  .sb-page-sub{font:400 11px/1.5 Inter,ui-sans-serif,system-ui,sans-serif!important;font-style:normal!important;color:#91a4bd!important;}
  .sb-page-hdr{text-align:left!important;padding:0 0 16px!important;margin-bottom:18px!important;}
  .sb-page-hdr::after{left:0!important;right:0!important;background:linear-gradient(90deg,#38bdf8,rgba(56,189,248,.05))!important;}
  .sb-group-hdr{border-color:#26364b!important;margin-bottom:8px!important;}
  .sb-group-name{font:700 10px/1.4 Inter,ui-sans-serif,system-ui,sans-serif!important;letter-spacing:1.3px!important;color:#8fa8c7!important;}
  .sb-group-rune{color:#38bdf8!important;opacity:1!important;}
  .sb-group-ct{font:500 10px/1.4 Inter,ui-sans-serif,system-ui,sans-serif!important;color:#6ee7b7!important;font-style:normal!important;}
  .sb-grid{gap:7px!important;}
  .sb-mod{padding:10px 11px!important;gap:9px!important;border:1px solid #26364b!important;border-radius:9px!important;background:rgba(20,34,53,.78)!important;min-height:40px;transition:transform .16s,border-color .16s,background .16s,box-shadow .16s!important;}
  .sb-mod:hover{transform:translateY(-1px);border-color:#3b82a0!important;background:#172b42!important;box-shadow:0 5px 16px rgba(0,0,0,.18);}
  .sb-mod-name,.sb-mod.is-on .sb-mod-name{font:500 12px/1.35 Inter,ui-sans-serif,system-ui,sans-serif!important;color:#b8c7da!important;}
  .sb-mod.is-on{border-color:rgba(52,211,153,.42)!important;background:linear-gradient(110deg,rgba(16,74,66,.5),rgba(20,34,53,.86))!important;}
  .sb-mod.is-on .sb-mod-name{color:#f0fdf4!important;}
  .sb-seal{width:18px!important;height:18px!important;border-radius:6px!important;border:1px solid #3b4c61!important;background:#111c2d!important;color:#64748b!important;font:700 10px Inter,system-ui,sans-serif!important;}
  .sb-mod.is-on .sb-seal{border-color:#34d399!important;background:#064e3b!important;color:#a7f3d0!important;box-shadow:none!important;}
  .sb-note{font:400 10px/1.5 Inter,system-ui,sans-serif!important;color:#647b98!important;font-style:normal!important;}
  .sb-nav{padding:12px 16px!important;background:#080f1b!important;border:1px solid #26364b!important;border-top:1px solid #26364b!important;border-radius:0 0 14px 14px!important;box-shadow:none!important;}
  .sb-nav-title{font:700 11px Inter,system-ui,sans-serif!important;letter-spacing:.5px!important;color:#dbeafe!important;text-shadow:none!important;}
  .sb-nav-page{font:400 10px Inter,system-ui,sans-serif!important;color:#7186a2!important;font-style:normal!important;}
  .sb-nav-btn,.sb-size-btn{font:600 11px Inter,system-ui,sans-serif!important;letter-spacing:0!important;color:#c4d5e9!important;background:#142237!important;border:1px solid #31445e!important;border-radius:7px!important;text-shadow:none!important;}
  .sb-nav-btn:hover,.sb-size-btn:hover{background:#1b304a!important;border-color:#38bdf8!important;color:#f0f9ff!important;}
  .sb-nav-btn.home,.sb-size-btn.active-2k{background:#123047!important;border-color:#0ea5e9!important;color:#bae6fd!important;}
  #kes-fab{width:54px;height:54px;border-radius:16px;background:linear-gradient(145deg,#12243a,#08111f);border:1px solid #38bdf8;box-shadow:0 8px 28px rgba(0,0,0,.4),0 0 0 4px rgba(56,189,248,.08);}
  #kes-fab:hover{transform:translateY(-2px);box-shadow:0 12px 34px rgba(0,0,0,.5),0 0 0 5px rgba(56,189,248,.12);}
  #kes-fab-icon{font:800 20px Inter,system-ui,sans-serif;color:#7dd3fc;text-shadow:none;}
  #kes-fab-pulse{border-color:rgba(56,189,248,.22);}
  #kes-size-toggle{font:600 10px Inter,system-ui,sans-serif;color:#94a3b8;background:#111c2d;border:1px solid #334155;border-radius:7px;padding:6px 10px;}
  .dm-collapse,.dm-accordion{border:1px solid #26364b!important;border-radius:9px!important;background:rgba(17,28,45,.75)!important;}
  .dm-collapse>summary,.dm-accordion summary{font:600 12px Inter,system-ui,sans-serif!important;color:#dbeafe!important;}
  .dm-collapse-body,.dm-accordion .dm-key-list{color:#cbd5e1;}
  .dm-search,.dm-filter{font:500 12px Inter,system-ui,sans-serif!important;color:#e2e8f0!important;background:#0b1626!important;border:1px solid #334155!important;border-radius:7px!important;}
  .dm-search:focus,.dm-filter:focus{border-color:#38bdf8!important;box-shadow:0 0 0 3px rgba(56,189,248,.12);}
  .dm-key-row{background:rgba(17,28,45,.6)!important;border-color:#1e293b!important;}
  .dm-key-name{font-family:Inter,system-ui,sans-serif!important;color:#dbeafe!important;}
  .dm-key-value{color:#94a3b8!important;}
  #kes-id-warning{font:500 12px/1.5 Inter,system-ui,sans-serif!important;border-radius:10px!important;}
  #kes-id-warning .seed-id-warn-text strong{font:700 13px Inter,system-ui,sans-serif!important;}
  @media(max-width:760px){#kes-panel{width:98vw!important;max-width:98vw!important;} .sb-cover{display:none!important;} .sb-pages{height:72vh!important;min-height:360px!important;} .sb-page,.sb-page-l,.sb-page-r{padding:18px 14px 32px!important;} .sb-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;} .sb-nav{padding:9px!important;gap:6px;} .sb-nav-btn{padding:6px 9px!important;} }
  @media(prefers-reduced-motion:reduce){#kes-panel,.sb-mod,.sb-page,#kes-fab{transition:none!important;animation:none!important;}}
`;

CSS.ui += /* css */`
/* ═══════════════════════════════════════════════════════════
   Modern dashboard skin — applied only to Chapter I
   ═══════════════════════════════════════════════════════════ */

#kes-panel.seed-modern .sb-book {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 0 0 1px rgba(148,163,184,.18), 0 24px 80px rgba(0,0,0,.55);
}
#kes-panel.seed-modern .sb-cover { display: none; }
#kes-panel.seed-modern .sb-spine { display: none; }
#kes-panel.seed-modern .sb-pages {
  height: min(80vh, 860px) !important;
  border: 0 !important;
  background: #0b1220;
}
#kes-panel.seed-modern .sb-page,
#kes-panel.seed-modern .sb-page-l,
#kes-panel.seed-modern .sb-page-r {
  background: linear-gradient(180deg,#0b1220 0%,#0a101c 100%) !important;
  padding: 24px 28px 32px !important;
  border: 0 !important;
  color: #e5edf8;
}
#kes-panel.seed-modern .sb-page::before,
#kes-panel.seed-modern .sb-page::after { display: none !important; }
#kes-panel.seed-modern .sb-corner,
#kes-panel.seed-modern .sb-rune { display: none !important; }

/* ── Top bar (branding) ───────────────────────────────────── */
#kes-panel.seed-modern .sc-topbar {
  display:flex; align-items:center; gap:14px;
  padding-bottom:18px; margin-bottom:22px;
  border-bottom:1px solid #1e2a3d;
}
#kes-panel.seed-modern .sc-logo {
  width:46px; height:46px; border-radius:12px;
  background: linear-gradient(135deg,#1e3a5f,#0f1f38);
  border:1px solid #2b4364;
  display:flex; align-items:center; justify-content:center;
  font-size:22px; color:#7dd3fc;
  box-shadow: 0 0 24px rgba(56,189,248,.15), inset 0 1px 0 rgba(255,255,255,.06);
}
#kes-panel.seed-modern .sc-title-block { flex:1; }
#kes-panel.seed-modern .sc-title {
  font: 700 18px/1.2 Inter,ui-sans-serif,system-ui,sans-serif;
  letter-spacing:.4px; color:#f1f5f9;
}
#kes-panel.seed-modern .sc-subtitle {
  font: 500 11px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;
  letter-spacing:2px; color:#64748b; text-transform:uppercase; margin-top:2px;
}
#kes-panel.seed-modern .sc-online {
  font: 700 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  letter-spacing:1.5px;
  color:#4ade80;
  background: rgba(34,197,94,.1);
  border: 1px solid rgba(34,197,94,.3);
  padding: 6px 12px; border-radius: 999px;
  display:flex; align-items:center; gap:6px;
}
#kes-panel.seed-modern .sc-online::before {
  content:''; width:6px; height:6px; border-radius:50%;
  background:#22c55e; box-shadow: 0 0 8px #22c55e;
}

/* ── Stat cards ───────────────────────────────────────────── */
#kes-panel.seed-modern .sc-stats {
  display:grid; grid-template-columns: repeat(3, 1fr);
  gap:12px; margin-bottom:20px;
}
#kes-panel.seed-modern .sc-stat {
  background: linear-gradient(180deg,#111c2e,#0e1828);
  border:1px solid #1e2a3d; border-radius:12px;
  padding:16px 18px;
}
#kes-panel.seed-modern .sc-stat-label {
  font: 600 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  letter-spacing:1.5px; color:#64748b; text-transform:uppercase;
  margin-bottom:10px;
}
#kes-panel.seed-modern .sc-stat-value {
  font: 700 30px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  color:#f1f5f9; letter-spacing:-.5px;
}
#kes-panel.seed-modern .sc-stat-foot {
  font: 500 11px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  color:#475569; margin-top:6px;
}
#kes-panel.seed-modern .sc-stat.enabled .sc-stat-value { color:#4ade80; }
#kes-panel.seed-modern .sc-stat.disabled .sc-stat-value { color:#64748b; }

/* ── Search bar ───────────────────────────────────────────── */
#kes-panel.seed-modern .sc-search-wrap {
  position:relative; margin-bottom:16px;
}
#kes-panel.seed-modern .sc-search-icon {
  position:absolute; left:16px; top:50%; transform:translateY(-50%);
  color:#475569; font-size:14px; pointer-events:none;
}
#kes-panel.seed-modern .sc-search {
  width:100%; box-sizing:border-box;
  padding:13px 80px 13px 42px;
  background:#0e1828;
  border:1px solid #1e2a3d; border-radius:10px;
  color:#e2e8f0;
  font: 500 13px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  outline:none; transition:border-color .15s, box-shadow .15s;
}
#kes-panel.seed-modern .sc-search::placeholder { color:#475569; }
#kes-panel.seed-modern .sc-search:focus {
  border-color:#38bdf8;
  box-shadow: 0 0 0 3px rgba(56,189,248,.12);
}
#kes-panel.seed-modern .sc-search-hint {
  position:absolute; right:14px; top:50%; transform:translateY(-50%);
  font: 600 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  color:#475569; letter-spacing:.5px;
  padding:4px 8px; background:#111c2e;
  border:1px solid #1e2a3d; border-radius:6px;
}

/* ── Filter chips ─────────────────────────────────────────── */
#kes-panel.seed-modern .sc-chips {
  display:flex; gap:8px; flex-wrap:wrap; margin-bottom:20px;
}
#kes-panel.seed-modern .sc-chip {
  padding:8px 16px; border-radius:999px;
  background:#0e1828; border:1px solid #1e2a3d;
  color:#94a3b8;
  font: 600 11px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  letter-spacing:.3px;
  cursor:pointer; transition:all .15s;
}
#kes-panel.seed-modern .sc-chip:hover {
  border-color:#334155; color:#cbd5e1;
}
#kes-panel.seed-modern .sc-chip.active {
  background: rgba(56,189,248,.12);
  border-color:#38bdf8; color:#7dd3fc;
}

/* ── Module list ──────────────────────────────────────────── */
#kes-panel.seed-modern .sc-list {
  display:flex; flex-direction:column; gap:10px;
  overflow-y:auto; padding-right:4px;
  scrollbar-width:thin; scrollbar-color:#334155 transparent;
}
#kes-panel.seed-modern .sc-list::-webkit-scrollbar { width:6px; }
#kes-panel.seed-modern .sc-list::-webkit-scrollbar-thumb {
  background:#334155; border-radius:3px;
}
#kes-panel.seed-modern .sc-mod {
  display:flex; align-items:center; gap:14px;
  padding:14px 18px;
  background: linear-gradient(180deg,#111c2e,#0e1828);
  border:1px solid #1e2a3d; border-radius:12px;
  cursor:pointer; transition:all .15s;
}
#kes-panel.seed-modern .sc-mod:hover {
  border-color:#2b4364;
  background: linear-gradient(180deg,#13223a,#101c30);
}
#kes-panel.seed-modern .sc-mod.is-on {
  border-color: rgba(74,222,128,.25);
}
#kes-panel.seed-modern .sc-mod-icon {
  width:42px; height:42px; border-radius:10px;
  display:flex; align-items:center; justify-content:center;
  background: linear-gradient(135deg,#1e3a5f,#0f1f38);
  border:1px solid #2b4364;
  color:#7dd3fc; font-size:18px; flex-shrink:0;
}
#kes-panel.seed-modern .sc-mod.is-on .sc-mod-icon {
  background: linear-gradient(135deg,#14532d,#052e16);
  border-color: rgba(74,222,128,.35);
  color:#4ade80;
}
#kes-panel.seed-modern .sc-mod-info { flex:1; min-width:0; }
#kes-panel.seed-modern .sc-mod-name {
  font: 600 14px/1.3 Inter,ui-sans-serif,system-ui,sans-serif;
  color:#e2e8f0; margin-bottom:3px;
}
#kes-panel.seed-modern .sc-mod-desc {
  font: 400 11.5px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;
  color:#64748b;
  overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
}
#kes-panel.seed-modern .sc-mod-badge {
  padding:6px 14px; border-radius:999px; flex-shrink:0;
  font: 700 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;
  letter-spacing:.6px; text-transform:uppercase;
}
#kes-panel.seed-modern .sc-mod.is-on .sc-mod-badge {
  background: rgba(34,197,94,.12);
  color:#4ade80; border:1px solid rgba(34,197,94,.25);
}
#kes-panel.seed-modern .sc-mod:not(.is-on) .sc-mod-badge {
  background: rgba(100,116,139,.1);
  color:#64748b; border:1px solid #1e2a3d;
}
#kes-panel.seed-modern .sc-empty {
  text-align:center; padding:60px 20px;
  font: 500 13px/1.6 Inter,ui-sans-serif,system-ui,sans-serif;
  color:#475569;
}
`;

CSS.tower = /* css */`
        /* Hide module FABs */
        #am_fab,#seed_attackspam_toggle,#seed_spy_toggle,
        #fksp_fab,#ara_fab,#seed_ap2_fab,#sfa3_fab,#fa3_fab,
        #kes-fab,#seed_CommandCenter_toggle,
        .tw-hide-fab{display:none!important;}
        .tw-container{position:absolute;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;padding-top:340px;pointer-events:none;z-index:50;}
        .tw-win{position:relative;width:58px;height:62px;margin-bottom:4px;pointer-events:auto;cursor:default;flex-shrink:0;}
        .tw-win.tw-on{cursor:pointer;}
        .tw-win.tw-on:hover .tw-glow{opacity:.7;}
        .tw-win.tw-on:hover .tw-lbl{color:#ffe8b0;}
        .tw-win.tw-on:active{transform:scale(.95);}
        .tw-svg{position:absolute;top:0;left:0;width:100%;height:50px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));}
        .tw-glow{position:absolute;top:6px;left:10px;right:10px;height:38px;border-radius:50%;background:radial-gradient(ellipse at 50% 60%,rgba(255,190,70,.5),rgba(240,140,30,.18) 50%,transparent 78%);opacity:.35;pointer-events:none;transition:opacity .25s;animation:twGlow 2.8s ease-in-out infinite alternate;}
        @keyframes twGlow{0%{opacity:.28;}50%{opacity:.42;}100%{opacity:.32;}}
        .tw-ico{position:absolute;top:11px;left:0;right:0;text-align:center;font-size:16px;line-height:1;color:#fde8c0;text-shadow:0 0 8px rgba(255,200,80,.7),0 0 18px rgba(200,140,40,.3);pointer-events:none;z-index:2;}
        .tw-sill{position:absolute;top:48px;left:2px;right:2px;height:5px;background:linear-gradient(180deg,#908070,#68604e,#504838);border-top:1px solid rgba(180,160,140,.35);box-shadow:0 2px 3px rgba(0,0,0,.5);}
        .tw-lbl{position:absolute;top:54px;left:-6px;right:-6px;text-align:center;font:bold 10px/1 Georgia,serif;color:#d4a840;text-shadow:0 1px 3px rgba(0,0,0,1),0 0 8px rgba(0,0,0,.6);white-space:nowrap;pointer-events:none;transition:color .2s;}
        .tw-badge{margin-top:auto;margin-bottom:12px;width:42px;height:28px;background:rgba(18,10,4,.92);border:1.5px solid #7a5a18;border-radius:5px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;transition:border-color .3s,box-shadow .3s;flex-shrink:0;box-shadow:0 2px 8px rgba(0,0,0,.6);}
        .tw-badge:hover{border-color:#d4a840;box-shadow:0 2px 14px rgba(200,160,64,.35);}
        .tw-badge-i{font-size:12px;line-height:1;}
        .tw-badge-t{font:bold 5.5px/1 Georgia,serif;color:#c8a040;letter-spacing:.4px;margin-top:1px;} 
    `;

CSS.bob = /* css */`
        .bob-page { display:flex; flex-direction:column; height:100%; }
        .bob-scroll {
            flex:1; overflow-y:auto; padding:0 4px;
            scrollbar-width:thin; scrollbar-color:rgba(110,70,20,.3) transparent;
        }
        .bob-scroll::-webkit-scrollbar { width:5px; }
        .bob-scroll::-webkit-scrollbar-thumb { background:rgba(110,70,20,.3); border-radius:3px; }
        .bob-section {
            margin-bottom:10px; padding:8px 10px;
            background:rgba(255,255,255,.08);
            border:1px solid rgba(110,70,20,.14); border-radius:3px;
        }
        .bob-section-title {
            font-family:'Georgia',serif; font-size:10px; letter-spacing:1.2px;
            color:#2a1606; text-transform:uppercase; margin-bottom:6px;
            padding-bottom:3px; border-bottom:1px solid rgba(110,70,20,.18);
            display:flex; align-items:center; gap:5px;
        }
        .bob-section-rune { font-size:11px; color:#8a5a18; opacity:.65; }
        .bob-row {
            display:flex; align-items:center; gap:8px;
            padding:4px 2px; min-height:24px;
        }
        .bob-row + .bob-row { border-top:1px dashed rgba(110,70,20,.1); }
        .bob-label {
            font-family:'Georgia',serif; font-size:12px;
            color:#3a2208; flex:1; line-height:1.35;
        }
        .bob-seal {
            width:18px; height:18px; border-radius:50%; flex-shrink:0;
            border:1.5px solid rgba(110,70,20,.25);
            display:flex; align-items:center; justify-content:center;
            font-size:7px; color:rgba(110,70,20,.3);
            background:rgba(255,255,255,.1); cursor:pointer; transition:all .18s;
            font-family:'Georgia',serif;
        }
        .bob-seal.on {
            background:radial-gradient(circle at 35% 32%,#7a3818,#361006);
            border-color:#7a3010; color:rgba(255,210,170,.85);
            box-shadow:0 0 5px rgba(110,40,10,.38);
        }
        /* ── Repeat button states ───────────────────────────────── */
        .bob-seal.repeat-on {
            background: radial-gradient(circle at 35% 32%, #7a3818, #361006);
            border-color: #7a3010;
            color: rgba(255, 210, 170, .85);
            box-shadow: 0 0 5px rgba(110, 40, 10, .38);
        }
        .bob-seal.repeat-off {
            background: rgba(200, 200, 200, .25);
            border-color: rgba(110, 70, 20, .25);
            color: rgba(110, 70, 20, .4);
        }

        /* ── Lock button states ─────────────────────────────────── */
        .bob-seal.lock-on {
            /* unlocked = overtakeable → green tint */
            background: radial-gradient(circle at 35% 32%, #2f7a3a, #0e3612);
            border-color: #2a6b33;
            color: rgba(200, 255, 200, .9);
            box-shadow: 0 0 5px rgba(30, 100, 40, .4);
        }
        .bob-seal.lock-off {
            /* locked = do not overtake → red tint */
            background: radial-gradient(circle at 35% 32%, #7a2828, #360a0a);
            border-color: #6b2020;
            color: rgba(255, 200, 200, .9);
            box-shadow: 0 0 5px rgba(100, 20, 20, .4);
        }
        .bob-num, .bob-sel {
            font-family:'Georgia',serif; font-size:11px;
            background:rgba(255,255,255,.18); border:1px solid rgba(110,70,20,.18);
            border-radius:2px; color:#2a1606; padding:3px 5px;
            text-align:center;
        }
        .bob-num { width:54px; }
        .bob-sel { min-width:120px; padding:3px 4px; }
        .bob-num:focus, .bob-sel:focus {
            outline:none; border-color:rgba(110,70,20,.5); background:rgba(255,255,255,.3);
        }
        .bob-suffix {
            font-family:'Georgia',serif; font-style:italic;
            font-size:10px; color:#8a6030; margin-left:4px;
        }
        .bob-footer-note {
            font-family:'Georgia',serif; font-style:italic;
            font-size:9px; color:#9a7028; text-align:center;
            padding:6px 0 2px; flex-shrink:0;
        }
        .bob-empty {
            font-family:'Georgia',serif; font-style:italic;
            font-size:13px; color:#8a6030; text-align:center;
            padding:60px 30px; line-height:1.5;
        }
    `;

CSS.presets = /* css */`
    .mp-page { display:flex; flex-direction:column; height:100%; }

    /* ── Topbar (mirrors chapter I) ─────────────────────────── */
    .mp-topbar {
        display:flex; align-items:center; gap:14px;
        padding-bottom:18px; margin-bottom:22px;
        border-bottom:1px solid #1e2a3d;
    }
    .mp-logo {
        width:46px; height:46px; border-radius:12px;
        background: linear-gradient(135deg,#1e3a5f,#0f1f38);
        border:1px solid #2b4364;
        display:flex; align-items:center; justify-content:center;
        font-size:22px; color:#7dd3fc;
        box-shadow: 0 0 24px rgba(56,189,248,.15), inset 0 1px 0 rgba(255,255,255,.06);
    }
    .mp-title-block { flex:1; }
    .mp-title {
        font: 700 18px/1.2 Inter,ui-sans-serif,system-ui,sans-serif;
        letter-spacing:.4px; color:#f1f5f9;
    }
    .mp-subtitle {
        font: 500 11px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;
        letter-spacing:2px; color:#64748b; text-transform:uppercase; margin-top:2px;
    }

    /* ── Section label ─────────────────────────────────────── */
    .mp-section-label {
        font: 600 10px/1 Inter,ui-sans-serif,system-ui,sans-serif;
        letter-spacing:1.5px; color:#64748b; text-transform:uppercase;
        margin-bottom:10px;
    }

    /* ── Scroll container ──────────────────────────────────── */
    .mp-scroll {
        flex:1; overflow-y:auto; padding-right:4px;
        scrollbar-width:thin; scrollbar-color:#334155 transparent;
        display:flex; flex-direction:column; gap:10px;
    }
    .mp-scroll::-webkit-scrollbar { width:6px; }
    .mp-scroll::-webkit-scrollbar-thumb {
        background:#334155; border-radius:3px;
    }

    /* ── Card ──────────────────────────────────────────────── */
    .mp-card {
        display:flex; align-items:center; gap:14px;
        padding:14px 18px;
        background: linear-gradient(180deg,#111c2e,#0e1828);
        border:1px solid #1e2a3d; border-radius:12px;
        transition:border-color .15s, background .15s;
    }
    .mp-card:hover { border-color:#2b4364; background: linear-gradient(180deg,#13223a,#101c30); }
    .mp-card.mp-disabled { opacity:.45; }

    /* ── Seal toggle (enable/disable) ──────────────────────── */
    .mp-seal {
        width:20px; height:20px; border-radius:6px; flex-shrink:0;
        border:1px solid #3b4c61; background:#111c2d;
        display:flex; align-items:center; justify-content:center;
        font: 700 10px Inter,ui-sans-serif,system-ui,sans-serif;
        color:#64748b; cursor:pointer;
        transition:all .15s;
    }
    .mp-seal:hover { border-color:#64748b; }
    .mp-seal.on {
        border-color:#34d399; background:#064e3b; color:#a7f3d0;
        box-shadow: 0 0 12px rgba(52,211,153,.15);
    }

    /* ── Name input ────────────────────────────────────────── */
    .mp-name {
        width:90px; flex-shrink:0;
        padding:8px 10px;
        background:#0b1626; border:1px solid #334155; border-radius:8px;
        color:#e2e8f0;
        font: 600 13px/1 Inter,ui-sans-serif,system-ui,sans-serif;
        text-align:center; outline:none;
        transition:border-color .15s, box-shadow .15s;
    }
    .mp-name:focus {
        border-color:#38bdf8;
        box-shadow: 0 0 0 3px rgba(56,189,248,.12);
    }
    .mp-name::placeholder { color:#475569; }

    /* ── Resource group ────────────────────────────────────── */
    .mp-res-group {
        display:flex; gap:10px; flex:1; min-width:0;
    }
    .mp-res-wrap {
        display:flex; flex-direction:column; gap:4px;
        flex:1; min-width:0;
    }
    .mp-res-lbl {
        font: 600 9px/1 Inter,ui-sans-serif,system-ui,sans-serif;
        letter-spacing:1.2px; color:#64748b; text-transform:uppercase;
        text-align:center;
    }
    .mp-res-inp {
        padding:8px 10px;
        background:#0b1626; border:1px solid #334155; border-radius:8px;
        color:#e2e8f0;
        font: 600 12px/1 Inter,ui-sans-serif,system-ui,sans-serif;
        text-align:center; outline:none;
        min-width:0; box-sizing:border-box;
        transition:border-color .15s, box-shadow .15s;
    }
    .mp-res-inp:focus {
        border-color:#38bdf8;
        box-shadow: 0 0 0 3px rgba(56,189,248,.12);
    }
    /* color accents per resource */
    .mp-res-wrap[data-res="stone"] .mp-res-inp:focus { border-color:#94a3b8; box-shadow: 0 0 0 3px rgba(148,163,184,.15); }
    .mp-res-wrap[data-res="wood"]  .mp-res-inp:focus { border-color:#a3e635; box-shadow: 0 0 0 3px rgba(163,230,53,.12); }
    .mp-res-wrap[data-res="ore"]   .mp-res-inp:focus { border-color:#fb923c; box-shadow: 0 0 0 3px rgba(251,146,60,.12); }

    /* ── "All resources" label ─────────────────────────────── */
    .mp-all-lbl {
        flex:1;
        font: 500 12px/1.4 Inter,ui-sans-serif,system-ui,sans-serif;
        color:#94a3b8;
        padding:8px 12px;
        background: rgba(56,189,248,.06);
        border:1px dashed rgba(56,189,248,.25);
        border-radius:8px;
        text-align:center;
    }

    /* ── Delete button ─────────────────────────────────────── */
    .mp-del {
        width:32px; height:32px; flex-shrink:0; cursor:pointer;
        display:flex; align-items:center; justify-content:center;
        font-size:14px; color:#64748b; border-radius:8px;
        transition:all .15s;
    }
    .mp-del:hover { color:#f87171; background: rgba(248,113,113,.1); }

    /* ── Add button ────────────────────────────────────────── */
    .mp-add-btn {
        display:flex; align-items:center; justify-content:center; gap:8px;
        padding:16px; margin-top:6px; cursor:pointer;
        background: transparent;
        border:1px dashed #334155; border-radius:12px;
        color:#94a3b8;
        font: 600 13px/1 Inter,ui-sans-serif,system-ui,sans-serif;
        letter-spacing:.3px;
        transition:all .15s;
    }
    .mp-add-btn:hover {
        border-color:#38bdf8; color:#7dd3fc;
        background: rgba(56,189,248,.06);
    }

    /* ── Footer note ──────────────────────────────────────── */
    .mp-footer-note {
        font: 400 11px/1.5 Inter,ui-sans-serif,system-ui,sans-serif;
        color:#64748b;
        text-align:center;
        padding:14px 0 2px;
        flex-shrink:0;
    }
`;

/** Inject a CSS block exactly once. */
function injectCSS(id, text) {
    if (document.getElementById(id)) return;
    const s = document.createElement('style');
    s.id = id;
    s.textContent = text;
    document.head.appendChild(s);
}

// ════════════════════════════════════════════════════════════
// §3 Tower  
// ════════════════════════════════════════════════════════════
const Tower = {
    LEFT_ID: "seed-tw-left",
    RIGHT_ID: "seed-tw-right",
    STYLE_ID: "seed-tw-style",
    MAX_SLOTS: 6,
    buttons: new Map(),

    _key({ label, side = "left" }) {
        return `${side}:${label}`;
    },

    register(opts) {
        if (!opts?.label || typeof opts.onClick !== "function") return;

        const entry = {
            side: opts.side === "right" ? "right" : "left",
            label: opts.label,
            icon: opts.icon || "\u00B7",
            onClick: opts.onClick,
        };

        const key = this._key(entry);
        if (this.buttons.has(key)) return;

        this.buttons.set(key, entry);
        this._scheduleRender();
    },

    unregister(label, side = "left") {
        const key = `${side}:${label}`;
        this.buttons.delete(key);
        this._scheduleRender();
    },

    entries(side) {
        return [...this.buttons.values()].filter(b => b.side === side);
    },

    _renderScheduled: false,
    _scheduleRender() {
        if (!this._renderScheduled) {
            this._renderScheduled = true;
            requestAnimationFrame(() => {
                this.render();
                this._renderScheduled = false;
            });
        }
    },

    ensureCSS() {
        injectCSS(this.STYLE_ID, CSS.tower);
    },

    _archSVG(filled) {
        const s1 = "#908878",
            s2 = "#706458",
            s3 = "#585048",
            hi = "#b0a898",
            rc = filled ? "#0c0804" : "#0a0804";
        return `<svg class="tw-svg" viewBox="0 0 58 50" xmlns="http://www.w3.org/2000/svg">
        <path d="M6,49 L6,22 Q6,8 18,3 Q25,0 29,0 Q33,0 40,3 Q52,8 52,22 L52,49 Z" fill="${rc}"/>
        <path d="M4,49 L4,22 Q4,6 17,1.5 Q24,-1 29,-1 Q34,-1 41,1.5 Q54,6 54,22 L54,49 L52,49 L52,22 Q52,8 40,3 Q33,0 29,0 Q25,0 18,3 Q6,8 6,22 L6,49 Z" fill="${s2}"/>
        <path d="M3,49 L3,22 Q3,5 17,1 Q24,-2 29,-2 Q34,-2 41,1 Q55,5 55,22 L55,49 L54,49 L54,22 Q54,6 41,1.5 Q34,-1 29,-1 Q24,-1 17,1.5 Q4,6 4,22 L4,49 Z" fill="${s1}"/>
        <path d="M2.5,49 L2.5,22 Q2.5,4.5 17,.5 Q24,-2.5 29,-2.5 Q34,-2.5 41,.5 Q55.5,4.5 55.5,22 L55.5,49 L55,49 L55,22 Q55,5 41,1 Q34,-2 29,-2 Q24,-2 17,1 Q3,5 3,22 L3,49 Z" fill="${hi}" opacity=".25"/>
        <line x1="29" y1="0" x2="29" y2="-2" stroke="${s1}" stroke-width="3" stroke-linecap="round"/>
        <rect x="26.5" y="-3.5" width="5" height="2.5" rx="1" fill="${s2}"/>
        ${!filled
                ? `<path d="M8,49 L8,22 Q8,10 19,5 Q25,2 29,2 Q33,2 39,5 Q50,10 50,22 L50,49 Z" fill="#14100a" opacity=".88"/>
        <line x1="20" y1="7" x2="20" y2="49" stroke="rgba(60,40,20,.18)" stroke-width=".5"/>
        <line x1="36" y1="5" x2="36" y2="49" stroke="rgba(60,40,20,.12)" stroke-width=".5"/>`
                : ""
            }
      </svg>`;
    },

    _makeWindow(entry) {
        const w = document.createElement("div");
        w.className = "tw-win tw-on";
        w.title = entry.label;
        w.addEventListener("click", (e) => {
            e.stopPropagation();
            try {
                entry.onClick();
            } catch (err) {
                console.warn("[Tower]", err);
            }
        });
        w.innerHTML = this._archSVG(true);
        const g = document.createElement("div");
        g.className = "tw-glow";
        w.appendChild(g);
        const i = document.createElement("div");
        i.className = "tw-ico";
        i.textContent = entry.icon;
        w.appendChild(i);
        const s = document.createElement("div");
        s.className = "tw-sill";
        w.appendChild(s);
        const l = document.createElement("div");
        l.className = "tw-lbl";
        l.textContent = entry.label;
        w.appendChild(l);
        return w;
    },

    _makeEmptyWindow() {
        const w = document.createElement("div");
        w.className = "tw-win";
        w.innerHTML = this._archSVG(false);
        const s = document.createElement("div");
        s.className = "tw-sill";
        w.appendChild(s);
        return w;
    },

    _makeSeedBadge() {
        const b = document.createElement("div");
        b.className = "tw-badge";
        b.title = "The Seed \u2014 Settings";
        b.addEventListener("click", (e) => {
            e.stopPropagation();
            const f = document.getElementById("kes-fab");
            if (f) f.click();
        });
        b.innerHTML =
            '<span class="tw-badge-i">\u{1F331}</span><span class="tw-badge-t">THE SEED</span>';
        return b;
    },

    _renderSide(containerId, side) {
        const topCls =
            side === "left" ? "lay_tower_left_top" : "lay_tower_right_top";
        const atkCls =
            side === "left"
                ? "lay_tower_left_top_attack"
                : "lay_tower_right_top_attack";
        let td =
            document.querySelector("td." + topCls) ||
            document.querySelector("td." + atkCls);
        if (!td) return;
        if (getComputedStyle(td).position === "static")
            td.style.position = "relative";
        let container = document.getElementById(containerId);
        if (!container) {
            container = document.createElement("div");
            container.id = containerId;
            container.className = "tw-container";
            td.appendChild(container);
        } else {
            container.innerHTML = "";
        }

        const entries = this.entries(side);
        const count = Math.min(entries.length, this.MAX_SLOTS);
        const frag = document.createDocumentFragment();
        for (let i = 0; i < count; i++)
            frag.appendChild(this._makeWindow(entries[i]));
        for (let i = 0; i < this.MAX_SLOTS - count; i++)
            frag.appendChild(this._makeEmptyWindow());
        if (side === "left") frag.appendChild(this._makeSeedBadge());
        container.appendChild(frag);
    },

    render() {
        this.ensureCSS();
        this._renderSide(this.LEFT_ID, "left");
        this._renderSide(this.RIGHT_ID, "right");
    },

    mount() {
        this.ensureCSS();
        this.render();
    },

    destroy() {
        const l = document.getElementById(this.LEFT_ID);
        const r = document.getElementById(this.RIGHT_ID);
        const s = document.getElementById(this.STYLE_ID);
        if (l) l.remove();
        if (r) r.remove();
        if (s) s.remove();
        this.buttons.clear();
    },
};

// ════════════════════════════════════════════════════════════
// §4 Module Groups  
// ════════════════════════════════════════════════════════════
const MODULE_GROUPS = {
    standard: {
        id: 'standard',
        label: 'Standard',
        rune: '✦',
        cols: 3,
        note: 'Foundational rites — disabling may break other enchantments.',
        order: 1
    },
    combat: {
        id: 'combat',
        label: 'Combat',
        rune: '⚔',
        cols: 3,
        order: 2
    },
    map: {
        id: 'map',
        label: 'Map',
        rune: '✧',
        cols: 3,
        order: 3
    },
    premium: {
        id: 'premium',
        label: 'Premium',
        rune: '✪',
        cols: 3,
        note: 'Royal advisers must be active, change behaviour of overview_villages and attack_planer',
        order: 4
    },
    other: {
        id: 'other',
        label: 'Other',
        rune: '⚒',
        cols: 3,
        note: 'Miscellaneous enchantments',
        order: 99
    }
};

// ════════════════════════════════════════════════════════════
// §5 Modules — override the core registry's runAll to add
//              Tower button sync (a UI concern, not core).
// ════════════════════════════════════════════════════════════

Modules.runAll = function (ctx) {
    for (const mod of this.registry.values()) {
        if (mod.tower) {
            if (this.isEnabled(mod.id)) Tower.register(mod.tower);
            else Tower.unregister(mod.tower.label, mod.tower.side);
        }
        if (!this.isEnabled(mod.id)) continue;
        if (typeof mod.when === "function" && !mod.when(ctx)) continue;
        try { mod.run?.(ctx); } catch (err) {
            SEED.error(`Module "${mod.id}" run failed`, err);
        }
    }
};

// ════════════════════════════════════════════════════════════
// §6 buildContext  
// ════════════════════════════════════════════════════════════
function buildContext() {
    const u = new URL(location.href);
    return {
        url: location.href,
        path: location.pathname,
        search: location.search,
        hash: location.hash,
        s: u.searchParams.get("s") || "",
        m: u.searchParams.get("m") || "",
        inta: u.searchParams.get("inta") || "",
        id: u.searchParams.get("id") || "",
    };
}

// ════════════════════════════════════════════════════════════
// §7 UI — BOOK SHELL  
// ════════════════════════════════════════════════════════════
const BookShell = {
    _cornerInner: null,

    /** Corner SVG without the outer <svg> wrapper (cached). */
    cornerInner() {
        if (!this._cornerInner) {
            this._cornerInner = UI._cornerSVG()
                .replace(/^<svg[^>]*>/, '')
                .replace(/<\/svg>$/, '');
        }
        return this._cornerInner;
    },

    /** Add 4 flourish corners + optional rune watermark to a page element. */
    decoratePage(page, { rune = true } = {}) {
        const inner = this.cornerInner();
        const corners = [
            ['tl', ''],
            ['tr', 'transform:scaleX(-1)'],
            ['bl', 'transform:scaleY(-1)'],
            ['br', 'transform:scale(-1,-1)'],
        ];
        const cornersHTML = corners.map(([cls, style]) =>
            `<svg class="sb-corner ${cls}" viewBox="0 0 68 68" fill="none"` +
            (style ? ` style="${style}"` : '') +
            `>${inner}</svg>`
        ).join('');
        const runeHTML = rune
            ? `<div class="sb-rune" style="top:50%;left:50%;transform:translate(-50%,-50%);">${UI._runeSVG(200, 0.03)}</div>`
            : '';
        page.insertAdjacentHTML('afterbegin', cornersHTML + runeHTML);
        return page;
    },

    /** Empty decorated page. */
    page(side = 'l', opts) {
        const page = document.createElement('div');
        page.className = `sb-page sb-page-${side} flipping-in`;
        return this.decoratePage(page, opts);
    },

    /** Complete book shell. Returns the wrapper ready to drop into the panel. */
    build({ page, pageNum, title, subtitle, body, prev, next, nextDisabled, home = true, data = true }) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
        const book = document.createElement('div');
        book.className = 'sb-book';

        const coverL = document.createElement('div');
        coverL.className = 'sb-cover sb-cover-l';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';

        const pageEl = this.page('l');
        const content = document.createElement('div');
        content.className = 'sb-content';

        if (title || subtitle) {
            const hdr = document.createElement('div');
            hdr.className = 'sb-page-hdr';
            hdr.innerHTML =
                `<div class="sb-page-title">${title || ''}</div>` +
                (subtitle ? `<div class="sb-page-sub">${subtitle}</div>` : '');
            content.appendChild(hdr);
        }

        body(content);

        const num = document.createElement('div');
        num.className = 'sb-pgnum l';
        num.textContent = pageNum;

        pageEl.appendChild(content);
        pageEl.appendChild(num);
        pages.appendChild(pageEl);

        const coverR = document.createElement('div');
        coverR.className = 'sb-cover sb-cover-r';

        book.append(coverL, pages, coverR);
        wrap.appendChild(book);
        wrap.appendChild(BookShell.nav({ page, prev, next, nextDisabled, home, data }));

        return wrap;
    },

    /** Standard nav bar. */
    nav({ page, prev, next, nextDisabled, home = true, data = true }) {
        const nav = document.createElement('div');
        nav.className = 'sb-nav';

        if (home) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn home';
            b.textContent = '⌂ Home';
            b.addEventListener('click', () => UI._flipTo(MODULE_CHAPTER));
            nav.appendChild(b);
        }

        // Previous — three modes: null = disabled, number = navigate, undefined = omit
        if (prev === null) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = '◀ Previous';
            b.disabled = true;
            b.style.opacity = '.35';
            nav.appendChild(b);
        } else if (prev !== undefined) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = '◀ Previous';
            b.addEventListener('click', () => UI._flipTo(prev));
            nav.appendChild(b);
        }

        nav.appendChild(BookShell.sizeBtn());

        // Data button (chapters I–III want this; chapter IV shouldn't call nav at all)
        if (data) {
            nav.appendChild(BookShell.dataBtn());
        }

        // Next
        if (nextDisabled) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = 'Next ▶';
            b.disabled = true;
            b.style.opacity = '.35';
            nav.appendChild(b);
        } else if (next !== undefined) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = 'Next ▶';
            b.addEventListener('click', () => UI._flipTo(next));
            nav.appendChild(b);
        }

        const center = document.createElement('div');
        center.className = 'sb-nav-center';
        center.innerHTML =
            `<div class="sb-nav-title">The Seed · Enhancement Grimoire</div>` +
            `<div class="sb-nav-page">${page}</div>`;
        nav.appendChild(center);

        return nav;
    },

    /** The 1080p / 2K toggle button. */
    sizeBtn() {
        const current = Storage.get('uiSize', 'size-1080');
        const btn = document.createElement('button');
        btn.className = 'sb-size-btn' + (current === 'size-2k' ? ' active-2k' : '');
        btn.textContent = current === 'size-2k' ? '2K ✦' : '1080p';
        btn.addEventListener('click', () => {
            const panel = document.getElementById('kes-panel');
            const next = panel.classList.contains('size-2k') ? 'size-1080' : 'size-2k';
            panel.classList.remove('size-1080', 'size-2k');
            panel.classList.add(next);
            Storage.set('uiSize', next);
            btn.textContent = next === 'size-2k' ? '2K ✦' : '1080p';
            btn.className = 'sb-size-btn' + (next === 'size-2k' ? ' active-2k' : '');
        });
        return btn;
    },

    /** The "Data" nav button (used by chapters I/II/III). */
    dataBtn() {
        const b = document.createElement('button');
        b.className = 'sb-nav-btn';
        b.textContent = 'Data';
        b.title = 'Open Data Management';
        b.addEventListener('click', () => UI._flipTo(DATA_CHAPTER));
        return b;
    },
};

// ════════════════════════════════════════════════════════════
// §8 UI — CHAPTERS + dispatcher
// ════════════════════════════════════════════════════════════
const MODULE_CHAPTER = 0;
const MARKET_CHAPTER = 1;
const BOB_CHAPTER = 2;
const DATA_CHAPTER = 3;
const UI = {
    rootId: "kes-root",
    cssId: "kes-style",
    isOpen: false,
    currentChapter: 0,
    _dmSearch: '',
    _dmFilter: 'all',
    _dmInitialized: false,
    _scSearch: '',
    _scChip: 'all',
    // Caching for book render
    _cachedBook: null,
    _cachedChapter: null,
    _flipTimer: null,
    _cachedSize: null,
    _cachedSearch: '',
    _cachedFilter: 'all',

    // Pre‑compiled corner SVG template (cloned on use)
    _cornerTemplate: null,
    _cornerHTML: null, // raw string for innerHTML

    ensureCSS() {
        injectCSS(this.cssId, CSS.ui);
    },

    // ── SVG helpers ──────────────────────────────────────────────────
    _cornerSVG() {
        if (!this._cornerHTML) {
            this._cornerHTML = `<svg viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 4 Q4 36 4 64" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
          <path d="M4 4 Q36 4 64 4" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
          <path d="M4 4 Q20 12 32 32" stroke="#6a4010" stroke-width="1.3" opacity=".45" fill="none"/>
          <circle cx="4" cy="4" r="3" fill="none" stroke="#8a5c20" stroke-width=".8" opacity=".55"/>
          <path d="M9 4 Q13 9 18 7 Q23 5 20 12 Q18 18 25 16" stroke="#8a5c20" stroke-width=".7" fill="none" opacity=".48"/>
          <path d="M4 9 Q9 13 7 18 Q5 23 12 20 Q18 18 16 25" stroke="#8a5c20" stroke-width=".7" fill="none" opacity=".48"/>
          <circle cx="18" cy="18" r="2.5" fill="none" stroke="#a07030" stroke-width=".8" opacity=".38"/>
          <circle cx="18" cy="18" r="6" fill="none" stroke="#a07030" stroke-width=".45" opacity=".22"/>
          <path d="M11 26 Q16 21 20 26 Q24 31 20 33 Q16 35 13 30" stroke="#7a5020" stroke-width=".6" fill="none" opacity=".36"/>
          <path d="M26 11 Q21 16 26 20 Q31 24 33 20 Q35 16 30 13" stroke="#7a5020" stroke-width=".6" fill="none" opacity=".36"/>
        </svg>`;
        }
        return this._cornerHTML;
    },

    _runeSVG(size, opacity) {
        const s = size || 180;
        const op = opacity || 0.042;
        return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" fill="none" style="opacity:${op}">
        <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 4}" stroke="#6a4010" stroke-width=".9"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 16}" stroke="#6a4010" stroke-width=".5"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 28}" stroke="#6a4010" stroke-width=".4"/>
        <polygon points="${s / 2},${s * 0.08} ${s * 0.88},${s * 0.77} ${s * 0.12},${s * 0.77}" stroke="#6a4010" stroke-width=".8" fill="none"/>
        <polygon points="${s / 2},${s * 0.92} ${s * 0.12},${s * 0.23} ${s * 0.88},${s * 0.23}" stroke="#6a4010" stroke-width=".8" fill="none"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.08}" stroke="#6a4010" stroke-width=".8" fill="none"/>
        <line x1="${s / 2}" y1="${s * 0.05}" x2="${s / 2}" y2="${s * 0.95}" stroke="#6a4010" stroke-width=".3" opacity=".5"/>
        <line x1="${s * 0.05}" y1="${s / 2}" x2="${s * 0.95}" y2="${s / 2}" stroke="#6a4010" stroke-width=".3" opacity=".5"/>
      </svg>`;
    },

    _ornamentSVG() {
        return `<svg viewBox="0 0 300 16" width="82%" style="display:block;margin:0 auto">
        <line x1="0" y1="8" x2="106" y2="8" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
        <path d="M111 8 Q116 3 121 8 Q126 13 131 8 Q136 3 141 8" stroke="#8a5c20" stroke-width=".8" fill="none" opacity=".55"/>
        <circle cx="150" cy="8" r="3.5" fill="none" stroke="#a07030" stroke-width=".9" opacity=".65"/>
        <circle cx="150" cy="8" r="1.5" fill="#a07030" opacity=".45"/>
        <path d="M159 8 Q164 3 169 8 Q174 13 179 8 Q184 3 189 8" stroke="#8a5c20" stroke-width=".8" fill="none" opacity=".55"/>
        <line x1="194" y1="8" x2="300" y2="8" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
      </svg>`;
    },

    _shieldSVG() {
        return `<svg viewBox="0 0 220 210" style="opacity:.16;max-width:100%;height:auto;">
            <path d="M78 18 L142 18 L158 82 Q142 144 110 168 Q78 144 62 82 Z" stroke="#5a3010" stroke-width="1.8" fill="rgba(90,48,16,.07)"/>
            <line x1="110" y1="26" x2="110" y2="158" stroke="#5a3010" stroke-width="1.4"/>
            <line x1="68" y1="68" x2="152" y2="68" stroke="#5a3010" stroke-width="1.4"/>
            <circle cx="110" cy="68" r="10" stroke="#8a5c20" stroke-width="1.4" fill="none"/>
            <circle cx="110" cy="68" r="5" stroke="#8a5c20" stroke-width="1" fill="rgba(138,92,32,.18)"/>
            <line x1="162" y1="8" x2="58" y2="184" stroke="#5a3010" stroke-width="2.2"/>
            <line x1="142" y1="88" x2="182" y2="58" stroke="#5a3010" stroke-width="1.8"/>
            <ellipse cx="152" cy="73" rx="18" ry="6" stroke="#5a3010" stroke-width="1.4" fill="none" transform="rotate(-35,152,73)"/>
            <text x="28" y="38" font-size="15" fill="#8a5c20" font-family="serif">✦</text>
            <text x="176" y="158" font-size="12" fill="#8a5c20" font-family="serif">✦</text>
            <text x="16" y="164" font-size="10" fill="#8a5c20" font-family="serif">✧</text>
            <text x="186" y="38" font-size="10" fill="#8a5c20" font-family="serif">✧</text>
            </svg>`;
    },

    // ── Module item builder ───────────────────────────────────────────
    _makeModItem(m, updateCbs) {
        const on = Modules.isEnabled(m.id);
        const item = document.createElement("div");
        item.className = "sb-mod" + (on ? " is-on" : "");
        item.dataset.modId = m.id;
        item.title = m.description || "";

        const nameEl = document.createElement("div");
        nameEl.className = "sb-mod-name";
        nameEl.textContent = m.title || m.id;

        const seal = document.createElement("div");
        seal.className = "sb-seal";
        seal.textContent = on ? "✦" : "·";

        item.appendChild(nameEl);
        item.appendChild(seal);
        return item;
    },

    // ── Build a group block ───────────────────────────────────────────
    _makeGroup(grp, updateCbs) {
        const mods = grp.ids
            .map((id) => Modules.registry.get(id))
            .filter(Boolean);
        if (!mods.length) return null;

        const enabledCount = () =>
            mods.filter((m) => Modules.isEnabled(m.id)).length;
        const wrap = document.createElement("div");
        wrap.className = "sb-group";
        const hdr = document.createElement("div");
        hdr.className = "sb-group-hdr";
        const nameEl = document.createElement("div");
        nameEl.className = "sb-group-name";
        nameEl.innerHTML = `<span class="sb-group-rune">${grp.rune || "✦"}</span> ${grp.label}`;
        const ct = document.createElement("div");
        ct.className = "sb-group-ct";
        ct.textContent = `${enabledCount()} / ${mods.length} awakened`;

        hdr.appendChild(nameEl);
        hdr.appendChild(ct);
        wrap.appendChild(hdr);

        updateCbs.push(() => {
            ct.textContent = `${enabledCount()} / ${mods.length} awakened`;
        });

        const grid = document.createElement("div");
        grid.className = `sb-grid sbg${grp.cols || 5}`;
        mods.forEach((m) => grid.appendChild(this._makeModItem(m, updateCbs)));
        wrap.appendChild(grid);

        if (grp.note) {
            const note = document.createElement("div");
            note.className = "sb-note";
            note.textContent = grp.note;
            wrap.appendChild(note);
        }
        return wrap;
    },

    // ── Mount ─────────────────────────────────────────────────────────
    mount() {
        if (document.getElementById(this.rootId)) return;
        this.ensureCSS();

        const root = document.createElement("div");
        root.id = this.rootId;

        const fab = document.createElement("div");
        fab.id = "kes-fab";
        fab.title = "The Seed – Open command center";
        fab.setAttribute("role", "button");
        fab.setAttribute("tabindex", "0");
        fab.setAttribute("aria-label", "Open The Seed command center");
        fab.innerHTML =
            `<span id="kes-fab-icon">S</span>` +
            `<span id="kes-fab-pulse"></span>` +
            `<span id="kes-fab-warn"></span>`;
        fab.addEventListener("click", () => this.open());
        fab.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") { event.preventDefault(); this.open(); }
        });

        const overlay = document.createElement("div");
        overlay.id = "kes-overlay";
        overlay.addEventListener("click", () => this.close());

        const panel = document.createElement("div");
        panel.id = "kes-panel";

        const idWarn = document.createElement("div");
        idWarn.id = "kes-id-warning";
        idWarn.innerHTML = `
                <span class="seed-id-warn-icon">⚠</span>
                <div class="seed-id-warn-text">
                    <strong>Player ID not set</strong>
                    <span>Your data is saved under a shared "anon" namespace that other accounts may also use.</span>
                </div>
                <button class="seed-id-warn-btn" type="button">Set it now →</button>
            `;
        idWarn.querySelector('.seed-id-warn-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this._flipTo(DATA_CHAPTER);
        });

        panel.appendChild(idWarn);
        root.appendChild(fab);
        root.appendChild(overlay);
        root.appendChild(panel);
        document.body.appendChild(root);
        if (!this._keyboardHandlerInstalled) {
            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape" && this.isOpen) this.close();
            });
            this._keyboardHandlerInstalled = true;
        }
    },

    // ── Open ──────────────────────────────────────────────────────────
    open() {
        this.isOpen = true;
        const overlay = document.getElementById("kes-overlay");
        const panel = document.getElementById("kes-panel");
        overlay.style.display = "block";
        panel.style.display = "block";
        const savedSize = Storage.get("uiSize", "size-1080");
        panel.classList.remove("size-1080", "size-2k");
        panel.classList.add(savedSize);
        this.render();
        requestAnimationFrame(() => panel.classList.add("seed-open"));
    },

    // ── Close ─────────────────────────────────────────────────────────
    close() {
        this.isOpen = false;
        const panel = document.getElementById("kes-panel");
        panel.classList.remove("seed-open");
        setTimeout(() => {
            panel.style.display = "none";
            document.getElementById("kes-overlay").style.display = "none";
        }, 350);
    },

    // ── Render ────────────────────────────────────────────────────────
    render() {
        const panel = document.getElementById("kes-panel");
        if (!panel) return;

        const currentSize = Storage.get("uiSize", "size-1080");
        panel.classList.toggle('seed-modern', this.currentChapter === 0);
        // If Data Management is already built, just refresh the key list
        if (this.currentChapter === DATA_CHAPTER && this._dmInitialized) {
            this._refreshDataManagementList();
            return;
        }

        // Full rebuild for other chapters or first load of Data Management
        const frag = document.createDocumentFragment();
        const allMods = Array.from(Modules.registry.values());
        const updateCbs = [];
        const totalCount = () =>
            allMods.filter((m) => Modules.isEnabled(m.id)).length;

        const totalEl = document.createElement("div");
        totalEl.className = "sb-total-count";
        totalEl.style.cssText =
            "font-family:'Georgia',serif;font-style:italic;font-size:10px;color:#9a7028;text-align:center;";
        updateCbs.push(() => {
            totalEl.textContent = `${totalCount()} of ${allMods.length} enchantments awakened`;
        });
        totalEl.textContent = `${totalCount()} of ${allMods.length} enchantments awakened`;

        let bookEl;
        if (this.currentChapter === 0) {
            bookEl = this._renderModulesSpread(updateCbs, totalEl);
        } else {
            bookEl = this._renderChapter(this.currentChapter, updateCbs, totalEl);
        }

        frag.appendChild(bookEl);
        const idWarn = document.getElementById('kes-id-warning');
        panel.innerHTML = "";
        if (idWarn) panel.appendChild(idWarn);
        panel.appendChild(frag);
        this._updateIdWarning();

        // Remove previous listener if any (using a property)
        if (this._moduleToggleHandler) {
            panel.removeEventListener("click", this._moduleToggleHandler);
        }
        this._moduleToggleHandler = (event) => {
            const modItem = event.target.closest(".sb-mod");
            if (!modItem || !panel.contains(modItem)) return;
            const id = modItem.dataset.modId;
            if (!id) return;
            Modules.toggle(id);
            // Update visual state locally
            const on = Modules.isEnabled(id);
            modItem.classList.toggle("is-on", on);
            const seal = modItem.querySelector(".sb-seal");
            if (seal) seal.textContent = on ? "✦" : "·";
            // Update group counts and total
            this._updateModuleToggles(panel);
            // Re-run all modules to reflect changes (could be optimized)
            Modules.runAll(buildContext());
        };
        panel.addEventListener("click", this._moduleToggleHandler);

        this._cachedBook = bookEl;
        this._cachedChapter = this.currentChapter;
        this._cachedSize = currentSize;
        this._cachedSearch = this._dmSearch;
        this._cachedFilter = this._dmFilter;
    },

    _updateIdWarning() {
        const hasId = !!Identity.storedPlayerId();

        const banner = document.getElementById('kes-id-warning');
        if (banner) banner.classList.toggle('visible', !hasId);

        const fab = document.getElementById('kes-fab');
        if (fab) fab.classList.toggle('warn', !hasId);
    },

    // ── Update toggles without full rebuild ──────────────────────────
    _updateModuleToggles(container) {
        const items = container.querySelectorAll(".sb-mod");
        items.forEach((el) => {
            const id = el.dataset.modId;
            if (!id) return;
            const on = Modules.isEnabled(id);
            el.classList.toggle("is-on", on);
            const seal = el.querySelector(".sb-seal");
            if (seal) seal.textContent = on ? "✦" : "·";
        });
        // Update group counts
        const groupCts = container.querySelectorAll(".sb-group-ct");
        groupCts.forEach((ct) => {
            const groupEl = ct.closest(".sb-group");
            if (!groupEl) return;
            const modEls = groupEl.querySelectorAll(".sb-mod");
            const total = modEls.length;
            const enabled = groupEl.querySelectorAll(".sb-mod.is-on").length;
            ct.textContent = `${enabled} / ${total} awakened`;
        });
        // Update the big total if present (in chapter 0 spread)
        const bigTotal = container.querySelector(
            ".sb-content .sb-page-r .sb-content > div:last-child",
        );
        if (bigTotal && bigTotal.style && bigTotal.style.fontStyle === "italic") {
            const allMods = Array.from(Modules.registry.values());
            const cnt = allMods.filter((m) => Modules.isEnabled(m.id)).length;
            container.querySelectorAll(".sb-total-count").forEach((el) => {
                el.textContent = `${cnt} of ${allMods.length} enchantments awakened`;
            });
        }
    },

    // ── Modules spread ────────────────────────────────────
    _renderModulesSpread(updateCbs, totalEl) {
        // Modern dashboard layout
        const allMods = Array.from(Modules.registry.values());
        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';

        const book = document.createElement('div');
        book.className = 'sb-book';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';

        const page = document.createElement('div');
        page.className = 'sb-page sb-page-l';
        page.style.cssText = 'display:flex;flex-direction:column;';

        // ── Topbar ─────────────────────────────────────────────
        const topbar = document.createElement('div');
        topbar.className = 'sc-topbar';
        topbar.innerHTML = `
        <div class="sc-logo">⟠</div>
        <div class="sc-title-block">
            <div class="sc-title">THE SEED</div>
            <div class="sc-subtitle">Strategy Control Center</div>
        </div>
        <div class="sc-online">ONLINE</div>
    `;
        page.appendChild(topbar);

        // ── Stat cards ─────────────────────────────────────────
        const total = allMods.length;
        const enabled = allMods.filter(m => Modules.isEnabled(m.id)).length;
        const disabled = total - enabled;

        const stats = document.createElement('div');
        stats.className = 'sc-stats';
        stats.innerHTML = `
        <div class="sc-stat">
            <div class="sc-stat-label">Total</div>
            <div class="sc-stat-value">${total}</div>
            <div class="sc-stat-foot">Modules</div>
        </div>
        <div class="sc-stat enabled">
            <div class="sc-stat-label">Enabled</div>
            <div class="sc-stat-value">${enabled}</div>
            <div class="sc-stat-foot">Active</div>
        </div>
        <div class="sc-stat disabled">
            <div class="sc-stat-label">Disabled</div>
            <div class="sc-stat-value">${disabled}</div>
            <div class="sc-stat-foot">Inactive</div>
        </div>
    `;
        page.appendChild(stats);

        updateCbs.push(() => {
            const e = allMods.filter(m => Modules.isEnabled(m.id)).length;
            const t = allMods.length;
            stats.querySelector('.sc-stat.enabled .sc-stat-value').textContent = e;
            stats.querySelector('.sc-stat.disabled .sc-stat-value').textContent = t - e;
        });

        // ── Search ─────────────────────────────────────────────
        const searchWrap = document.createElement('div');
        searchWrap.className = 'sc-search-wrap';
        searchWrap.innerHTML = `
        <span class="sc-search-icon">🔍</span>
        <input type="text" class="sc-search" placeholder="Search modules by name or description…" value="${this._scSearch || ''}">
        <span class="sc-search-hint">Ctrl K</span>
    `;
        page.appendChild(searchWrap);

        const searchInput = searchWrap.querySelector('.sc-search');
        searchInput.addEventListener('input', () => {
            this._scSearch = searchInput.value.toLowerCase();
            this._renderModuleList(listContainer);
        });
        // Ctrl+K focus
        if (!this._scKeyHandler) {
            this._scKeyHandler = (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && this.isOpen) {
                    e.preventDefault();
                    const inp = document.querySelector('#kes-panel .sc-search');
                    if (inp) inp.focus();
                }
            };
            document.addEventListener('keydown', this._scKeyHandler);
        }

        // ── Filter chips ───────────────────────────────────────
        const chips = document.createElement('div');
        chips.className = 'sc-chips';
        const chipDefs = [
            { id: 'all', label: 'All modules' },
            { id: 'combat', label: 'Combat' },
            { id: 'map', label: 'Map' },
            { id: 'premium', label: 'Premium' },
            { id: 'other', label: 'Utilities' },
        ];
        chipDefs.forEach(c => {
            const chip = document.createElement('button');
            chip.className = 'sc-chip' + (this._scChip === c.id ? ' active' : '');
            chip.textContent = c.label;
            chip.addEventListener('click', () => {
                this._scChip = c.id;
                chips.querySelectorAll('.sc-chip').forEach(el => el.classList.remove('active'));
                chip.classList.add('active');
                this._renderModuleList(listContainer);
            });
            chips.appendChild(chip);
        });
        page.appendChild(chips);

        // ── Module list ────────────────────────────────────────
        const listContainer = document.createElement('div');
        listContainer.className = 'sc-list';
        page.appendChild(listContainer);

        this._renderModuleList(listContainer);

        // ── Bottom actions ────────────────────────────────────
        const actRow = document.createElement('div');
        actRow.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;padding-top:14px;flex-shrink:0;';
        const resetBtn = document.createElement('button');
        resetBtn.className = 'sb-btn';
        resetBtn.textContent = 'Restore All';
        resetBtn.addEventListener('click', () => {
            Storage.del(Modules.settingsKey);
            Modules._cachedSettings = null;
            this.render();
            Modules.runAll(buildContext());
        });
        const closeBtn = document.createElement('button');
        closeBtn.className = 'sb-btn';
        closeBtn.textContent = '✕ Seal';
        closeBtn.addEventListener('click', () => this.close());
        actRow.appendChild(resetBtn);
        actRow.appendChild(closeBtn);
        page.appendChild(actRow);

        pages.appendChild(page);
        book.appendChild(pages);
        wrap.appendChild(book);

        // Nav (keeps same nav as before)
        const nav = BookShell.nav({
            page: 'Chapter I — The Enchantments · Pages i–ii',
            prev: null,
            next: MARKET_CHAPTER,
            home: false,
        });
        wrap.appendChild(nav);

        return wrap;
    },

    _renderModuleList(container) {
        const allMods = Array.from(Modules.registry.values());
        const q = (this._scSearch || '').trim();
        const chip = this._scChip || 'all';

        const iconFor = (mod) => {
            const g = mod.group || 'other';
            return { standard: '✦', combat: '⚔', map: '✧', premium: '✪', other: '⚒' }[g] || '·';
        };

        const filtered = allMods.filter(m => {
            if (chip !== 'all' && (m.group || 'other') !== chip) return false;
            if (!q) return true;
            const hay = `${m.title || ''} ${m.description || ''}`.toLowerCase();
            return hay.includes(q);
        });

        container.innerHTML = '';

        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.className = 'sc-empty';
            empty.textContent = 'No modules match your search.';
            container.appendChild(empty);
            return;
        }

        filtered.forEach(m => {
            const on = Modules.isEnabled(m.id);
            const row = document.createElement('div');
            row.className = 'sc-mod' + (on ? ' is-on' : '');
            row.dataset.modId = m.id;

            const icon = document.createElement('div');
            icon.className = 'sc-mod-icon';
            icon.textContent = iconFor(m);

            const info = document.createElement('div');
            info.className = 'sc-mod-info';
            const nameEl = document.createElement('div');
            nameEl.className = 'sc-mod-name';
            nameEl.textContent = m.title || m.id;
            const descEl = document.createElement('div');
            descEl.className = 'sc-mod-desc';
            descEl.textContent = m.description || '';
            info.appendChild(nameEl);
            info.appendChild(descEl);

            const badge = document.createElement('div');
            badge.className = 'sc-mod-badge';
            badge.textContent = on ? 'Enabled' : 'Disabled';

            row.appendChild(icon);
            row.appendChild(info);
            row.appendChild(badge);

            row.addEventListener('click', () => {
                Modules.toggle(m.id);
                const nowOn = Modules.isEnabled(m.id);
                row.classList.toggle('is-on', nowOn);
                badge.textContent = nowOn ? 'Enabled' : 'Disabled';

                // Update stat cards
                const e = allMods.filter(x => Modules.isEnabled(x.id)).length;
                const t = allMods.length;
                const stats = document.querySelector('#kes-panel .sc-stats');
                if (stats) {
                    stats.querySelector('.sc-stat.enabled .sc-stat-value').textContent = e;
                    stats.querySelector('.sc-stat.disabled .sc-stat-value').textContent = t - e;
                }

                Modules.runAll(buildContext());
            });

            container.appendChild(row);
        });
    },

    // ── Flip to chapter ───────────────────────────────────────────────
    _flipTo(chapter) {
        const panel = document.getElementById("kes-panel");
        if (!panel) return;
        if (this._flipTimer) {
            clearTimeout(this._flipTimer);
            this._flipTimer = null;
        }
        const pages = panel.querySelectorAll(".sb-page");
        pages.forEach((p) => p.classList.add("flipping-out"));
        this._flipTimer = setTimeout(() => {
            this._flipTimer = null;
            this.currentChapter = chapter;
            this.render();
        }, 290);
    },

    // ── Chapter dispatcher ────────────────────────────────────────────
    _renderChapter(chapter, updateCbs, totalEl) {
        if (chapter === MARKET_CHAPTER)
            return this._renderMarketPresets(chapter, updateCbs, totalEl);
        if (chapter === BOB_CHAPTER)
            return this._renderBobBuilder(chapter, updateCbs, totalEl);
        if (chapter === DATA_CHAPTER)
            return this._renderDataManagement(chapter, updateCbs, totalEl);
        return this._renderComingSoon(chapter, updateCbs, totalEl);
    },

    _renderBobBuilder(chapter, updateCbs, totalEl) {
        injectCSS('kes-bob-style', CSS.bob);

        const Bob = window.__SEED_BobBuilder_Opts;
        const opts = Bob ? Bob.load() : null;
        const langList = Bob && opts ? Bob.getLanguageList() : { "-": "Auto-detect" };

        return BookShell.build({
            page: 'Chapter III — Bob the Builder · Page iv',
            pageNum: 'iv',
            title: 'Bob the Builder',
            subtitle: "The master mason's rites — changes save immediately",
            prev: MARKET_CHAPTER,
            next: DATA_CHAPTER,
            body: (content) => {
                content.classList.add('bob-page');

                if (!Bob || !opts) {
                    const empty = document.createElement('div');
                    empty.className = 'bob-empty';
                    empty.innerHTML = `
                    <div style="font-size:24px;margin-bottom:8px;opacity:.4;">⚒</div>
                    <div>Bob the Builder is sleeping.</div>
                    <div style="margin-top:8px;font-size:11px;">Enable him in Chapter I, then return to wake the mason's settings.</div>
                `;
                    content.appendChild(empty);
                    return;
                }

                const scroll = document.createElement('div');
                scroll.className = 'bob-scroll';
                const persist = () => Bob.save(opts);

                const makeSection = (title, rune) => {
                    const section = document.createElement('div');
                    section.className = 'bob-section';
                    const h = document.createElement('div');
                    h.className = 'bob-section-title';
                    h.innerHTML = `<span class="bob-section-rune">${rune || '✦'}</span> ${title}`;
                    section.appendChild(h);
                    return section;
                };

                const addToggleRow = (section, key, label) => {
                    const row = document.createElement('div');
                    row.className = 'bob-row';
                    const seal = document.createElement('div');
                    seal.className = 'bob-seal' + (opts[key] ? ' on' : '');
                    seal.textContent = opts[key] ? '✦' : '·';
                    seal.title = opts[key] ? 'Disable' : 'Enable';
                    const lbl = document.createElement('div');
                    lbl.className = 'bob-label';
                    lbl.textContent = label;
                    const flip = () => {
                        opts[key] = !opts[key];
                        persist();
                        seal.className = 'bob-seal' + (opts[key] ? ' on' : '');
                        seal.textContent = opts[key] ? '✦' : '·';
                        seal.title = opts[key] ? 'Disable' : 'Enable';
                    };
                    seal.addEventListener('click', flip);
                    lbl.addEventListener('click', flip);
                    row.appendChild(seal);
                    row.appendChild(lbl);
                    section.appendChild(row);
                };

                const addNumberRow = (section, key, label, suffix, min, max) => {
                    const row = document.createElement('div');
                    row.className = 'bob-row';
                    const lbl = document.createElement('div');
                    lbl.className = 'bob-label';
                    lbl.textContent = label;
                    const inp = document.createElement('input');
                    inp.type = 'number';
                    inp.className = 'bob-num';
                    inp.value = opts[key];
                    if (typeof min === 'number') inp.min = String(min);
                    if (typeof max === 'number') inp.max = String(max);
                    inp.addEventListener('input', () => {
                        const v = parseInt(inp.value);
                        opts[key] = isNaN(v) ? 0 : v;
                        persist();
                    });
                    row.appendChild(lbl);
                    row.appendChild(inp);
                    if (suffix) {
                        const sfx = document.createElement('span');
                        sfx.className = 'bob-suffix';
                        sfx.textContent = suffix;
                        row.appendChild(sfx);
                    }
                    section.appendChild(row);
                };

                const addSelectRow = (section, key, label, optionsMap) => {
                    const row = document.createElement('div');
                    row.className = 'bob-row';
                    const lbl = document.createElement('div');
                    lbl.className = 'bob-label';
                    lbl.textContent = label;
                    const sel = document.createElement('select');
                    sel.className = 'bob-sel';
                    for (const v in optionsMap) {
                        const o = document.createElement('option');
                        o.value = v;
                        o.textContent = optionsMap[v];
                        if (String(opts[key]) === v) o.selected = true;
                        sel.appendChild(o);
                    }
                    sel.addEventListener('change', () => {
                        opts[key] = sel.value;
                        persist();
                    });
                    row.appendChild(lbl);
                    row.appendChild(sel);
                    section.appendChild(row);
                };

                const sDisplay = makeSection('Display & Layout', '✧');
                addToggleRow(sDisplay, 'showAllBuildings', 'Show all buildings in list');
                addToggleRow(sDisplay, 'hideMaxLevelBuilding', 'Hide buildings of maximum level');
                addToggleRow(sDisplay, 'highlightRow', 'Highlight queue row under cursor');
                addToggleRow(sDisplay, 'showNumberOfDays', 'Display number of days in "Completion" column instead of exact date');
                addToggleRow(sDisplay, 'showNumberInsteadOfTomorrow', "Display '+1' instead of 'tomorrow'");
                addToggleRow(sDisplay, 'showMissingResourcesIncrementaly', 'Summarize missing resources cumulatively');
                addToggleRow(sDisplay, 'shiftWindow', 'Shift browser window up to hide page header');
                scroll.appendChild(sDisplay);

                const sQueue = makeSection('Queue Behaviour', '⚒');
                addToggleRow(sQueue, 'automaticallyAddMiller', 'Auto-add Miller when settlers are needed');
                addToggleRow(sQueue, 'showAllLinksInPA', 'Allow adding to queue while Premium Account is active');
                addToggleRow(sQueue, 'removeAwesomePremiumButtons', 'Remove "awesome" Premium buttons');
                addToggleRow(sQueue, 'changeNotification', 'Notify of queue changes (! mark in page title)');
                addToggleRow(sQueue, 'dontRefreshOnFullQueue', "Don't refresh page when queue is full");
                addNumberRow(sQueue, 'limitPremiumQueue', 'Limit Premium queue depth', '(0 = no limit)', 0, 99);
                scroll.appendChild(sQueue);

                const sTime = makeSection('Time & Refresh', '⏳');
                addNumberRow(sTime, 'delayForRefresh', 'Auto-refresh interval', 'minutes', 1, 60);
                scroll.appendChild(sTime);

                const sLang = makeSection('Language', '✦');
                const langOptions = { '-': 'Auto-detect from server domain' };
                for (const code in langList) {
                    if (code === '-') continue;
                    langOptions[code] = langList[code];
                }
                addSelectRow(sLang, 'forcedLanguage', 'Display language', langOptions);
                scroll.appendChild(sLang);

                content.appendChild(scroll);

                const footerNote = document.createElement('div');
                footerNote.className = 'bob-footer-note';
                footerNote.textContent = 'Settings apply to the next page load. Open a building page to see them in effect.';
                content.appendChild(footerNote);
            },
        });
    },

    _renderDataManagement(chapter, updateCbs, totalEl) {
        const importData = (json) => {
            try {
                const data = typeof json === 'string' ? JSON.parse(json) : json;
                if (typeof data !== 'object' || data === null) throw new Error('Invalid data');
                Storage.import(data);
                return true;
            } catch (e) {
                alert('Import failed: ' + e.message);
                return false;
            }
        };

        const clearAllData = () => {
            if (!confirm('Delete ALL Seed data? This cannot be undone.')) return;
            Storage.clear();
            alert('All Seed data cleared. The page will reload.');
            setTimeout(() => location.reload(), 100);
        };

        const createNewProfile = () => {
            if (!confirm('Create a new profile? All current data will be lost (unless exported first).')) return;
            Storage.clear();
            localStorage.removeItem('SEED:gamePlayerId');
            localStorage.removeItem('SEED:deviceSecret');
            Identity._syncNamespace = null;
            Identity._deviceUid = null;
            alert('New profile created. The page will reload.');
            location.reload();
        };

        const allKeys = Storage.keys();
        const groups = {};
        allKeys.forEach(k => {
            const mod = Storage.moduleOf(k);
            if (!groups[mod]) groups[mod] = [];
            groups[mod].push(k);
        });
        const sortedModules = Object.keys(groups).sort();

        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
        const book = document.createElement('div');
        book.className = 'sb-book';

        const coverL = document.createElement('div');
        coverL.className = 'sb-cover sb-cover-l';
        book.appendChild(coverL);

        const pages = document.createElement('div');
        pages.className = 'sb-pages';

        const page = document.createElement('div');
        page.className = 'sb-page sb-page-l flipping-in';
        page.innerHTML = `
            <svg class="sb-corner tl" viewBox="0 0 68 68" fill="none">${this._cornerSVG().replace(/<svg[^>]*>/, '').replace('</svg>', '')}</svg>
            <svg class="sb-corner tr" viewBox="0 0 68 68" fill="none" style="top:4px;right:4px;transform:scaleX(-1)">${this._cornerSVG().replace(/<svg[^>]*>/, '').replace('</svg>', '')}</svg>
            <svg class="sb-corner bl" viewBox="0 0 68 68" fill="none" style="bottom:4px;left:4px;transform:scaleY(-1)">${this._cornerSVG().replace(/<svg[^>]*>/, '').replace('</svg>', '')}</svg>
            <svg class="sb-corner br" viewBox="0 0 68 68" fill="none" style="bottom:4px;right:4px;transform:scale(-1,-1)">${this._cornerSVG().replace(/<svg[^>]*>/, '').replace('</svg>', '')}</svg>
            <div class="sb-rune" style="top:50%;left:50%;transform:translate(-50%,-50%);">${this._runeSVG(200, 0.03)}</div>
            `;

        const content = document.createElement('div');
        content.className = 'sb-content';
        // key change: no height:100% override; the class already sets height:100%

        const hdr = document.createElement('div');
        hdr.className = 'sb-page-hdr';
        hdr.innerHTML = `<div class="sb-page-title">Data Management</div><div class="sb-page-sub">Inspect, export, import, and control saved enchantments</div>`;
        content.appendChild(hdr);

        // ─── Everything between header and key list goes into a fixed-height
        //     scrollable "settings strip" so the nav below never gets pushed out.
        const topStack = document.createElement('div');
        topStack.style.cssText =
            'flex:0 0 auto;max-height:50%;overflow-y:auto;' +
            'padding-right:4px;margin-bottom:6px;' +
            'scrollbar-width:thin;scrollbar-color:rgba(110,70,20,.3) transparent;';
        content.appendChild(topStack);

        // ───────── Player ID (collapsible) ─────────
        const idDetails = document.createElement('details');
        idDetails.className = 'dm-collapse';
        idDetails.open = !Identity.storedPlayerId(); // auto-open if not set

        const ns = Identity.syncNamespace();
        const isAnon = ns.endsWith(':anon');

        const idSummary = document.createElement('summary');
        idSummary.innerHTML =
            '🪪 Player Identity' +
            `<span class="dm-badge ${isAnon ? 'err' : 'ok'}">${isAnon ? 'anon — not set' : ns.split(':')[1]}</span>`;
        idDetails.appendChild(idSummary);

        const idBody = document.createElement('div');
        idBody.className = 'dm-collapse-body';

        const idNote = document.createElement('div');
        idNote.style.cssText =
            "font-family:Georgia,serif;font-size:10px;color:#7a5018;" +
            "font-style:italic;margin-bottom:6px;line-height:1.4;";
        idNote.textContent =
            'Set your in-game player ID to namespace your data correctly. ' +
            'You can find it on your profile page in the URL (id=123456).';
        idBody.appendChild(idNote);

        const idRow = document.createElement('div');
        idRow.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:6px;';

        const idLbl = document.createElement('span');
        idLbl.style.cssText = "font-family:Georgia,serif;font-size:11px;color:#3a2208;flex:0 0 80px;";
        idLbl.textContent = 'Player ID:';
        idRow.appendChild(idLbl);

        const idInput = document.createElement('input');
        idInput.type = 'text';
        idInput.inputMode = 'numeric';
        idInput.pattern = '\\d*';
        idInput.placeholder = 'e.g. 123456';
        idInput.style.cssText =
            'flex:1;font-family:Georgia,serif;font-size:11px;padding:4px 6px;' +
            'border:1px solid rgba(110,70,20,.2);border-radius:2px;' +
            'background:rgba(255,255,255,.15);color:#2a1606;';
        const stored = Identity.storedPlayerId();
        if (stored) idInput.value = stored;
        idRow.appendChild(idInput);
        idBody.appendChild(idRow);

        const idBtnRow = document.createElement('div');
        idBtnRow.style.cssText = 'display:flex;gap:6px;';

        const idSaveBtn = document.createElement('button');
        idSaveBtn.className = 'sb-btn';
        idSaveBtn.textContent = '💾 Save & Reload';
        idSaveBtn.addEventListener('click', () => {
            const raw = idInput.value.trim();
            if (!/^\d+$/.test(raw)) { alert('Player ID must be a positive integer (digits only).'); return; }
            if (raw.length < 3 || raw.length > 12) { alert('Player ID should be between 3 and 12 digits.'); return; }
            const result = Identity.setPlayerId(raw);
            if (!result) { alert('Failed to set player ID.'); return; }
            alert(
                `Player ID set to ${raw}.\n` +
                `Migrated ${result.migrated} keys from "${result.oldNs}" to "${result.newNs}".\n\n` +
                'The page will now reload.'
            );
            setTimeout(() => location.reload(), 150);
        });

        const idClearBtn = document.createElement('button');
        idClearBtn.className = 'sb-btn';
        idClearBtn.textContent = '✖ Clear';
        idClearBtn.title = 'Remove the manual player ID and fall back to "anon"';
        idClearBtn.addEventListener('click', () => {
            if (!confirm(
                'Clear the manual player ID?\n\n' +
                'Your current data will stay under its current namespace, but new ' +
                'writes will go to the "anon" namespace until you set an ID again.'
            )) return;
            Identity.clearPlayerId();
            idInput.value = '';
            idNote.textContent = 'Manual player ID cleared. Reloading…';
            idNote.style.color = '#7a5018';
            setTimeout(() => location.reload(), 150);
        });

        idBtnRow.appendChild(idSaveBtn);
        idBtnRow.appendChild(idClearBtn);
        idBody.appendChild(idBtnRow);
        idDetails.appendChild(idBody);
        topStack.appendChild(idDetails);

        // ───────── Cloud Sync (collapsible) ─────────
        const cloudDetails = document.createElement('details');
        cloudDetails.className = 'dm-collapse';
        cloudDetails.open = false; // collapsed by default — this is the point

        const cloudSummary = document.createElement('summary');
        const cloudSt = SyncService.status();
        cloudSummary.innerHTML =
            '☁ Cloud Sync' +
            `<span class="dm-badge ${cloudSt.state === 'ok' ? 'ok' : cloudSt.state === 'err' ? 'err' : ''}">${cloudSt.text}</span>`;
        cloudDetails.appendChild(cloudSummary);

        const cloudBody = document.createElement('div');
        cloudBody.className = 'dm-collapse-body';

        const cfg = SyncService.cfg();
        const fields = {};

        function fieldRow(name, label, value, placeholder) {
            const row = document.createElement('div');
            row.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:4px;';
            const lbl = document.createElement('span');
            lbl.style.cssText = "font-family:Georgia,serif;font-size:11px;color:#3a2208;flex:0 0 90px;";
            lbl.textContent = label;
            const inp = document.createElement('input');
            inp.type = 'text';
            inp.value = value || '';
            inp.placeholder = placeholder || '';
            inp.style.cssText =
                "flex:1;font-family:Georgia,serif;font-size:11px;padding:4px 6px;" +
                "border:1px solid rgba(110,70,20,.2);border-radius:2px;background:rgba(255,255,255,.15);";

            let debounceTimer = null;
            inp.addEventListener('input', () => {
                if (debounceTimer) clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    SyncService.setCfg({ [name]: inp.value.trim() });
                    debounceTimer = null;
                }, 300);
            });
            inp.addEventListener('blur', () => {
                if (debounceTimer) {
                    clearTimeout(debounceTimer);
                    debounceTimer = null;
                    SyncService.setCfg({ [name]: inp.value.trim() });
                }
            });

            fields[name] = inp;
            row.appendChild(lbl);
            row.appendChild(inp);
            return row;
        }

        cloudBody.appendChild(fieldRow('server', 'Server URL', cfg.server, 'https://seed.example.com'));
        cloudBody.appendChild(fieldRow('token', 'Bearer token', cfg.token, '(auto after register)'));
        const worldRow = fieldRow('world', 'World', cfg.world, '');
        worldRow.querySelector('input').readOnly = true;
        worldRow.querySelector('input').style.opacity = '.6';
        cloudBody.appendChild(worldRow);

        const flushFields = () => {
            SyncService.setCfg({
                server: fields.server.value.trim(),
                token: fields.token.value.trim(),
                world: fields.world.value.trim(),
            });
        };

        const mkBtn = (text, title, handler) => {
            const b = document.createElement('button');
            b.className = 'sb-btn';
            b.textContent = text;
            b.title = title || '';
            b.addEventListener('click', async () => {
                flushFields();
                try {
                    b.disabled = true;
                    const prev = b.textContent;
                    b.textContent = '…';
                    await handler();
                    b.textContent = prev;
                } catch (e) {
                    alert('Sync error: ' + e.message);
                    b.textContent = text;
                } finally {
                    b.disabled = false;
                    this._refreshDataManagementList();
                }
            });
            return b;
        };

        const statusEl = document.createElement('div');
        statusEl.id = 'seed-dm-cloud-status';
        statusEl.style.cssText =
            "font-family:Georgia,serif;font-style:italic;font-size:10px;margin:6px 0;" +
            "color:" + (cloudSt.state === 'ok' ? '#4a7a2a' : cloudSt.state === 'err' ? '#a04020' : '#8a6030') + ";";
        statusEl.textContent = cloudSt.text;
        cloudBody.appendChild(statusEl);

        const cloudBtns = document.createElement('div');
        cloudBtns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

        cloudBtns.appendChild(mkBtn('🔗 Register', 'Register this device with the server',
            () => SyncService.register()));
        cloudBtns.appendChild(mkBtn('⬆ Push', 'Send full local snapshot to server',
            () => SyncService.push()));
        cloudBtns.appendChild(mkBtn('⬇ Pull', 'Fetch latest snapshot from server',
            () => SyncService.pull()));
        cloudBtns.appendChild(mkBtn('➕ Link code', 'Generate a code to link another device',
            async () => {
                const code = await SyncService.createLinkCode();
                await navigator.clipboard.writeText(code).catch(() => { });
                alert('Link code: ' + code + '\n\n(Copied to clipboard. Paste it on the other device.)');
            }));
        cloudBtns.appendChild(mkBtn('🔓 Claim code', 'Claim a code from another device',
            async () => {
                const code = prompt('Enter link code:');
                if (!code) return;
                await SyncService.claimLinkCode(code.trim().toUpperCase());
                alert('Device linked to same account.');
            }));

        cloudBody.appendChild(cloudBtns);

        const autoRow = document.createElement('label');
        autoRow.style.cssText =
            'display:flex;align-items:center;gap:6px;margin-top:6px;' +
            'font-family:Georgia,serif;font-size:11px;color:#3a2208;cursor:pointer;';
        const autoCb = document.createElement('input');
        autoCb.type = 'checkbox';
        autoCb.checked = Storage.get('sync.auto', true);
        autoCb.addEventListener('change', () => {
            Storage.set('sync.auto', autoCb.checked);
            if (autoCb.checked) SyncScheduler.start();
            else SyncScheduler.stop();
            this._refreshDataManagementList();
        });
        const autoLabel = document.createElement('span');
        autoLabel.textContent = 'Auto-sync (push on edit, pull every 5 min)';
        autoRow.appendChild(autoCb);
        autoRow.appendChild(autoLabel);
        cloudBody.appendChild(autoRow);

        const entityRow = document.createElement('label');
        entityRow.style.cssText =
            'display:flex;align-items:center;gap:6px;margin-top:4px;' +
            'font-family:Georgia,serif;font-size:11px;color:#3a2208;cursor:pointer;';
        const entityCb = document.createElement('input');
        entityCb.type = 'checkbox';
        entityCb.checked = Storage.get('sync.entitySyncEnabled', true);
        entityCb.addEventListener('change', () => {
            Storage.set('sync.entitySyncEnabled', entityCb.checked);
        });
        const entityLabel = document.createElement('span');
        entityLabel.textContent = 'Structured entity sync (villages, buildings, …)';
        entityRow.appendChild(entityCb);
        entityRow.appendChild(entityLabel);
        cloudBody.appendChild(entityRow);

        const entityStatusEl = document.createElement('div');
        const cursors = Storage.get('sync.entityCursors', {}) || {};
        const entityCount = Object.keys(cursors).length;
        entityStatusEl.id = 'seed-dm-entity-status';
        entityStatusEl.style.cssText =
            "font-family:Georgia,serif;font-style:italic;font-size:10px;" +
            "margin:2px 0;color:#8a6030;";
        entityStatusEl.textContent = entityCount
            ? `${entityCount} entit${entityCount === 1 ? 'y' : 'ies'} tracking cursors`
            : 'No entities synced yet';
        cloudBody.appendChild(entityStatusEl);

        const resetLink = document.createElement('span');
        resetLink.style.cssText =
            "font-family:Georgia,serif;font-size:9px;color:#8a6030;" +
            "text-decoration:underline;cursor:pointer;margin-left:8px;";
        resetLink.textContent = 'reset sync state';
        resetLink.title = 'Zero out the client version counter. Use if pushes fail with 409.';
        resetLink.addEventListener('click', () => {
            if (!confirm('Reset client sync version to 0? Only do this if push is failing with a version conflict.')) return;
            Storage.set('sync.version', 0);
            Storage.set('sync.entityCursors', {});
            alert('Client version reset to 0. Try Push now.');
            this._refreshDataManagementList();
        });

        const resetRow = document.createElement('div');
        resetRow.style.cssText = 'text-align:right;margin-top:6px;';
        resetRow.appendChild(resetLink);
        cloudBody.appendChild(resetRow);

        cloudDetails.appendChild(cloudBody);
        topStack.appendChild(cloudDetails);

        // ───────── Search / filter bar (fixed, not scrolled) ─────────
        const headerControls = document.createElement('div');
        headerControls.className = 'dm-header';

        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'dm-search';
        searchInput.placeholder = '🔍 Search keys or values…';
        searchInput.value = this._dmSearch || '';
        searchInput.addEventListener('input', () => {
            this._dmSearch = searchInput.value.toLowerCase();
            this._refreshDataManagementList();
        });

        const filterSelect = document.createElement('select');
        filterSelect.className = 'dm-filter';
        const allOpt = document.createElement('option');
        allOpt.value = 'all';
        allOpt.textContent = 'All modules';
        filterSelect.appendChild(allOpt);
        sortedModules.forEach(mod => {
            const opt = document.createElement('option');
            opt.value = mod;
            opt.textContent = mod;
            filterSelect.appendChild(opt);
        });
        filterSelect.value = this._dmFilter || 'all';
        filterSelect.addEventListener('change', () => {
            this._dmFilter = filterSelect.value;
            this._refreshDataManagementList();
        });

        const stats = document.createElement('div');
        stats.className = 'dm-stats';
        const totalKeys = allKeys.length;
        stats.textContent = `${totalKeys} key${totalKeys !== 1 ? 's' : ''}`;

        headerControls.appendChild(searchInput);
        headerControls.appendChild(filterSelect);
        headerControls.appendChild(stats);
        content.appendChild(headerControls);

        // ───────── Key list (flex:1, scrolls) ─────────
        const groupsContainer = document.createElement('div');
        groupsContainer.id = 'seed-dm-groups';
        groupsContainer.style.cssText =
            'flex:1 1 auto;min-height:0;overflow-y:auto;padding-right:4px;';
        content.appendChild(groupsContainer);
        this._renderDataManagementKeys(groupsContainer);

        // ───────── Full-state export (collapsible) ─────────
        const fullDetails = document.createElement('details');
        fullDetails.className = 'dm-collapse';
        fullDetails.open = false;
        fullDetails.style.marginTop = '6px';
        const fullSummary = document.createElement('summary');
        fullSummary.textContent = '📦 Full Seed State';
        fullDetails.appendChild(fullSummary);

        const fullBody = document.createElement('div');
        fullBody.className = 'dm-collapse-body';

        const jsonPreview = document.createElement('div');
        jsonPreview.className = 'dm-full-json';
        jsonPreview.textContent = 'Click "Show Export" to preview.';

        const fullBtnRow = document.createElement('div');
        fullBtnRow.style.cssText = 'display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;';

        const showExportBtn = document.createElement('button');
        showExportBtn.className = 'sb-btn';
        showExportBtn.textContent = '📋 Show Export';
        showExportBtn.addEventListener('click', () => {
            const data = Storage.export();
            const jsonStr = JSON.stringify(data, null, 2);
            jsonPreview.textContent = jsonStr;
            jsonPreview.dataset.fullJson = jsonStr;
        });

        const copyFullBtn = document.createElement('button');
        copyFullBtn.className = 'sb-btn';
        copyFullBtn.textContent = '📋 Copy';
        copyFullBtn.addEventListener('click', () => {
            const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
            if (!text || text === 'Click "Show Export" to preview.') {
                alert('Please click "Show Export" first.'); return;
            }
            navigator.clipboard.writeText(text).then(() => alert('Copied to clipboard.'))
                .catch(() => alert('Failed to copy.'));
        });

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'sb-btn';
        downloadBtn.textContent = '⬇ Download';
        downloadBtn.addEventListener('click', () => {
            const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
            if (!text || text === 'Click "Show Export" to preview.') {
                alert('Please click "Show Export" first.'); return;
            }
            const blob = new Blob([text], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `seed-full-state-${Identity.syncNamespace().replace(/[^a-z0-9_-]/gi, '_')}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
        });

        const importFromTextBtn = document.createElement('button');
        importFromTextBtn.className = 'sb-btn';
        importFromTextBtn.textContent = '⬆ Import from text';
        importFromTextBtn.addEventListener('click', () => {
            const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
            if (!text || text === 'Click "Show Export" to preview.') {
                alert('Please paste or load JSON into the preview area first.'); return;
            }
            if (importData(text)) {
                alert('Import successful.');
                this._refreshDataManagementList();
            }
        });

        jsonPreview.contentEditable = true;
        jsonPreview.style.outline = 'none';
        jsonPreview.addEventListener('input', () => {
            jsonPreview.dataset.fullJson = jsonPreview.textContent;
        });

        fullBtnRow.appendChild(showExportBtn);
        fullBtnRow.appendChild(copyFullBtn);
        fullBtnRow.appendChild(downloadBtn);
        fullBtnRow.appendChild(importFromTextBtn);
        fullBody.appendChild(jsonPreview);
        fullBody.appendChild(fullBtnRow);
        fullDetails.appendChild(fullBody);
        content.appendChild(fullDetails);

        // ───────── Bottom actions ─────────
        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;flex-shrink:0;';

        const clearBtn = document.createElement('button');
        clearBtn.className = 'sb-btn';
        clearBtn.textContent = '🗑 Clear All';
        clearBtn.title = 'Delete all Seed data';
        clearBtn.addEventListener('click', clearAllData);
        actions.appendChild(clearBtn);

        const newProfileBtn = document.createElement('button');
        newProfileBtn.className = 'sb-btn';
        newProfileBtn.textContent = '➕ New Profile';
        newProfileBtn.title = 'Create a new profile (resets UID and clears data)';
        newProfileBtn.addEventListener('click', createNewProfile);
        actions.appendChild(newProfileBtn);

        content.appendChild(actions);

        const pgnum = document.createElement('div');
        pgnum.className = 'sb-pgnum l';
        pgnum.textContent = 'v';

        page.appendChild(content);
        page.appendChild(pgnum);
        pages.appendChild(page);
        book.appendChild(pages);

        const coverR = document.createElement('div');
        coverR.className = 'sb-cover sb-cover-r';
        book.appendChild(coverR);
        wrap.appendChild(book);

        const nav = BookShell.nav({
            page: 'Chapter IV — Data Management · Page v',
            prev: BOB_CHAPTER,
            nextDisabled: true,
            data: false,
        });
        wrap.appendChild(nav);

        this._dmInitialized = true;

        return wrap;
    },

    _renderDataManagementKeys(container) {
        const allKeys = Storage.keys();
        const groups = {};
        allKeys.forEach(k => {
            const mod = Storage.moduleOf(k);
            if (!groups[mod]) groups[mod] = [];
            groups[mod].push(k);
        });
        const sortedModules = Object.keys(groups).sort();

        container.innerHTML = '';

        const filterModule = this._dmFilter;
        const searchTerm = (this._dmSearch || '').toLowerCase();

        let visibleCount = 0;

        sortedModules.forEach(mod => {
            if (filterModule !== 'all' && filterModule !== mod) return;
            const keys = groups[mod];
            let filteredKeys = keys;
            if (searchTerm) {
                filteredKeys = keys.filter(k => {
                    const val = Storage.rawGet(k) || '';
                    return k.toLowerCase().includes(searchTerm) || val.toLowerCase().includes(searchTerm);
                });
            }
            if (filteredKeys.length === 0) return;
            visibleCount += filteredKeys.length;

            const accordion = document.createElement('details');
            accordion.className = 'dm-accordion';
            accordion.open = true;

            const summary = document.createElement('summary');
            summary.innerHTML = `${mod} <span>(${filteredKeys.length} key${filteredKeys.length !== 1 ? 's' : ''})</span>`;
            accordion.appendChild(summary);

            const list = document.createElement('div');
            list.className = 'dm-key-list';

            filteredKeys.forEach(key => {
                const raw = Storage.rawGet(key) || '';
                let type = 'string';
                let displayValue = raw;
                let isJson = false;
                try {
                    const parsed = JSON.parse(raw);
                    isJson = true;
                    type = Array.isArray(parsed) ? 'array' : (parsed === null ? 'null' : typeof parsed);
                    displayValue = JSON.stringify(parsed, null, 2);
                } catch (e) {
                    if (raw === 'null') type = 'null';
                    else if (raw === 'true' || raw === 'false') type = 'boolean';
                    else if (!isNaN(raw) && raw.trim() !== '') type = 'number';
                    else type = 'string';
                    displayValue = raw;
                }

                const row = document.createElement('div');
                row.className = 'dm-key-row';

                const nameSpan = document.createElement('span');
                nameSpan.className = 'dm-key-name';
                nameSpan.textContent = key;
                nameSpan.title = key;

                const valSpan = document.createElement('span');
                valSpan.className = 'dm-key-value';
                const badge = document.createElement('span');
                badge.className = 'dm-type-badge';
                badge.textContent = type;
                valSpan.appendChild(badge);

                let valueText = displayValue;
                if (valueText.length > 80) valueText = valueText.slice(0, 80) + '…';
                valSpan.appendChild(document.createTextNode(valueText));

                const actions = document.createElement('span');
                actions.className = 'dm-key-actions';

                const copyBtn = document.createElement('button');
                copyBtn.textContent = '📋';
                copyBtn.title = 'Copy value';
                copyBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(raw).then(() => {
                        copyBtn.textContent = '✅';
                        setTimeout(() => copyBtn.textContent = '📋', 800);
                    }).catch(() => {
                        alert('Failed to copy');
                    });
                });

                const editBtn = document.createElement('button');
                editBtn.textContent = '✏️';
                editBtn.title = 'Edit value';
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const newVal = prompt('Edit value for key:', raw);
                    if (newVal === null) return;
                    try {
                        if (isJson) JSON.parse(newVal);
                        Storage.rawSet(key, newVal);
                        this._refreshDataManagementList();
                    } catch (err) {
                        alert('Invalid JSON. Please enter a valid JSON string.');
                    }
                });

                const delBtn = document.createElement('button');
                delBtn.className = 'dm-del';
                delBtn.textContent = '🗑️';
                delBtn.title = 'Delete this key';
                delBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (confirm(`Delete key "${key}"?`)) {
                        Storage.rawDel(key);
                        this._refreshDataManagementList();
                    }
                });

                actions.appendChild(copyBtn);
                actions.appendChild(editBtn);
                actions.appendChild(delBtn);

                row.appendChild(nameSpan);
                row.appendChild(valSpan);
                row.appendChild(actions);
                list.appendChild(row);
            });

            accordion.appendChild(list);
            container.appendChild(accordion);
        });

        if (visibleCount === 0) {
            const empty = document.createElement('div');
            empty.style.cssText = 'text-align:center;font-family:Georgia,serif;font-style:italic;color:#8a6030;padding:30px;';
            empty.textContent = 'No matching keys found.';
            container.appendChild(empty);
        }
    },

    _refreshDataManagementList() {
        // Cloud badge in collapsed summary
        const cloudBadge = document.querySelector('.dm-collapse .dm-badge');
        if (cloudBadge) {
            const st = SyncService.status();
            cloudBadge.textContent = st.text;
            cloudBadge.className = 'dm-badge ' + (st.state === 'ok' ? 'ok' : st.state === 'err' ? 'err' : '');
        }

        // Cloud status line (inside the open panel)
        const statusEl = document.getElementById('seed-dm-cloud-status');
        if (statusEl) {
            const st = SyncService.status();
            statusEl.textContent = st.text;
            statusEl.style.color =
                st.state === 'ok' ? '#4a7a2a'
                    : st.state === 'err' ? '#a04020'
                        : '#8a6030';
        }

        const entityStatusEl = document.getElementById('seed-dm-entity-status');
        if (entityStatusEl) {
            const cursors = Storage.get('sync.entityCursors', {}) || {};
            const n = Object.keys(cursors).length;
            entityStatusEl.textContent = n
                ? `${n} entit${n === 1 ? 'y' : 'ies'} tracking cursors`
                : 'No entities synced yet';
        }

        const container = document.getElementById('seed-dm-groups');
        if (!container) {
            this._dmInitialized = false;
            this.render();
            return;
        }
        this._renderDataManagementKeys(container);
    },

    _renderMarketPresets(chapter, updateCbs, totalEl) {
        injectCSS("kes-preset-style", CSS.presets);

        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';

        const book = document.createElement('div');
        book.className = 'sb-book';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';
        // Force dark bg regardless of parchment rules
        pages.style.background = '#0b1220';
        pages.style.border = '0';

        const page = document.createElement('div');
        page.className = 'sb-page sb-page-l';
        page.style.cssText =
            'display:flex;flex-direction:column;' +
            'background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);' +
            'padding:24px 28px 32px;border:0;color:#e5edf8;';

        // ── Topbar ─────────────────────────────────────────────
        const topbar = document.createElement('div');
        topbar.className = 'mp-topbar';
        topbar.innerHTML = `
        <div class="mp-logo">🛒</div>
        <div class="mp-title-block">
            <div class="mp-title">Market Presets</div>
            <div class="mp-subtitle">Configure · One-click dispatch</div>
        </div>
    `;
        page.appendChild(topbar);

        // ── Section label ──────────────────────────────────────
        const sectionLabel = document.createElement('div');
        sectionLabel.className = 'mp-section-label';
        sectionLabel.textContent = 'Active presets — each appears as a button on the Market page';
        page.appendChild(sectionLabel);

        // ── Editor (produces .mp-page + .mp-scroll internally) ──
        const editorHost = document.createElement('div');
        editorHost.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
        page.appendChild(editorHost);

        const domain = Core.Features.createMarketPresetsDomain({
            kv: window.localStorage,
            emit: () => {
                window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
            },
        });

        Core.Features.renderMarketPresetsEditor(editorHost, { domain, css: null });

        pages.appendChild(page);
        book.appendChild(pages);
        wrap.appendChild(book);

        // ── Nav (uses existing BookShell) ──────────────────────
        const nav = BookShell.nav({
            page: "Chapter II — Market Presets · Page iii",
            prev: MODULE_CHAPTER,
            next: BOB_CHAPTER,
        });
        wrap.appendChild(nav);

        return wrap;
    },

    _renderComingSoon(chapter, updateCbs, totalEl) {
        return BookShell.build({
            page: `Chapter ${chapter}`,
            pageNum: '?',
            title: 'This chapter is yet unwritten.',
            subtitle: '',
            prev: MODULE_CHAPTER,
            body: (content) => {
                content.style.cssText += 'align-items:center;justify-content:center;';
                content.innerHTML = `
                <div style="text-align:center;font-family:'Georgia',serif;color:#7a5018;">
                    <div style="font-size:32px;opacity:.4;">✦</div>
                </div>
            `;
            },
        });
    },
};

// ════════════════════════════════════════════════════════════
// §9 Cross-module events
// ════════════════════════════════════════════════════════════
window.addEventListener("seed:sync-pulled", () => {
    if (UI.currentChapter === DATA_CHAPTER && UI._dmInitialized) {
        UI._refreshDataManagementList();
    }
});

window.addEventListener("seed:storage-cleared", () => {
    Modules._cachedSettings = null;
});

// ════════════════════════════════════════════════════════════
// §11 Router  
// ════════════════════════════════════════════════════════════
const Router = (() => {
    let observer = null;
    let lastKey = "";
    let _scheduledRun = false;

    function ctxKey(ctx) {
        return `${ctx.s || ""}|${ctx.m || ""}|${ctx.inta || ""}|${ctx.id || ""}`;
    }

    function isOurOwnMutation(mutations) {
        for (const m of mutations) {
            const nodes = [
                m.target,
                ...(m.addedNodes || []),
                ...(m.removedNodes || []),
            ];
            for (const node of nodes) {
                if (!node || node.nodeType !== 1) continue;
                const el = /** @type {HTMLElement} */ (node);
                const id = el.id || "";
                const cls = el.className || "";
                if (
                    id.startsWith("kes_") ||
                    id.startsWith("kes-") ||
                    id.startsWith("seed_") ||
                    id.startsWith("seed-") ||
                    String(cls).includes("kes-") ||
                    String(cls).includes("seed-")
                )
                    return true;
                if (el.closest?.("#kes-root, #seed-root, .kes-ui, .seed-ui"))
                    return true;
            }
        }
        return false;
    }

    function scheduleRun() {
        if (!_scheduledRun) {
            _scheduledRun = true;
            requestAnimationFrame(() => {
                _scheduledRun = false;
                Modules.runAll(buildContext());
            });
        }
    }

    function handleChange(mutations) {
        if (mutations && isOurOwnMutation(mutations)) return;

        const ctx = buildContext();
        const key = ctxKey(ctx);
        if (key !== lastKey) {
            lastKey = key;
            scheduleRun();
        }
    }

    return {
        start() {
            if (observer) return;
            lastKey = ctxKey(buildContext());

            const target =
                document.getElementById("content_value") || document.body;
            observer = new MutationObserver((mutations) => handleChange(mutations));
            observer.observe(target, { childList: true, subtree: true });
        },

        stop() {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
        }
    };
})();

// ════════════════════════════════════════════════════════════
// §12 Boot
// ════════════════════════════════════════════════════════════
async function boot() {
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (!k) continue;
            if (k.endsWith(":marketPresets.data") || k === "SEED:marketPresets.data") {
                localStorage.removeItem(k);
            }
        }
    } catch { }

    UI.mount();
    Tower.mount();
    Modules.initAll();
    Modules.runAll(buildContext());
    Router.start();

    if (SyncService.isConfigured()) {
        SyncScheduler.start();
        SyncService.pullNow().catch(err => SEED.warn('Auto-pull failed:', err.message));
    }

    SEED.log("Booted successfully");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
} else {
    boot();
}