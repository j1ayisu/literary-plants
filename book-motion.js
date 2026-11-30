// One reversible timeline: turn the leaf, let it rest, then unfold the exhibit.
// The gaps make it impossible for the moving leaf and upright props to overlap.
export const LEAF_END = .72;
export const POPUP_START = .80;
const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t = clamp(value); return t*t*(3-2*t); };

export function spreadPose(progress) {
 const p=clamp(progress);
 return {
  leaf: smooth(p / LEAF_END),
  popup: smooth((p - POPUP_START) / (1 - POPUP_START)),
  camera: smooth(p / POPUP_START),
 };
}

// Input chooses a destination. Traversing it at bounded speed preserves the
// folding order even when a pointer jumps across the entire book in one frame.
export function advanceTurn(current, target, seconds, reduced=false) {
 target=clamp(target);
 if(reduced)return target;
 let p=clamp(current), remaining=Math.min(Math.max(seconds,0),.05);
 while(remaining>0 && Math.abs(target-p)>1e-8){
  const direction=Math.sign(target-p);
  const sample=p+direction*1e-8;
  const speed=sample<LEAF_END?1.35:sample<POPUP_START?.70:.48;
  const boundary=direction>0
   ? (p<LEAF_END?LEAF_END:p<POPUP_START?POPUP_START:1)
   : (p>POPUP_START?POPUP_START:p>LEAF_END?LEAF_END:0);
  const destination=direction>0?Math.min(boundary,target):Math.max(boundary,target);
  const distance=Math.abs(destination-p);
  const step=Math.min(distance,speed*remaining);
  p+=direction*step;remaining-=step/speed;
  if(step===distance)p=destination;
 }
 return Math.abs(p-target)<1e-8?target:p;
}
