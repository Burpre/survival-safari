// Starts everything once all the scripts have loaded.
const boot=d=>{if(d&&d.v==2)okCfg(d.cfg);draw();rebuild();resize();$('tip').textContent='Drag to turn it round.';$('go').disabled=false;$('load').hidden=true;goHome();requestAnimationFrame(frame);Promise.all(['man','woman','manjacket','womanlong'].map(loadPerson)).then(()=>{rebuild();botSig='';if(mode=='home')setBay()}).catch(()=>{})};
{const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({v:2,cfg}));if(hot&&hot.ready)hot.ready(boot);else boot(hot&&hot.data)}
