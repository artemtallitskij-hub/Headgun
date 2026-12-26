// любая ошибка видна на экране: сфотографируй и пришли
addEventListener('error',e=>{let d=document.getElementById('err');if(!d){d=document.body.appendChild(document.createElement('div'));d.id='err';d.style.cssText='position:fixed;left:0;right:0;bottom:60px;z-index:20;background:#b00;color:#fff;font:12px monospace;padding:6px';}
 d.textContent=(e.error&&e.error.stack?e.error.stack.slice(0,300)+' | ':'')+e.message+' @ '+(e.filename||'').split('/').pop()+':'+e.lineno;});
