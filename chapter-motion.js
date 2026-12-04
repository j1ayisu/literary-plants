// Both exhibits are flat for the entire moving-leaf interval, in either direction.
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => { const t = clamp(n); return t*t*(3-2*t); };

export function transitionPose(progress, from, to) {
 const p = clamp(progress);
 const leaf = smooth((p-.30)/.40);
 return {
  fromPopup: from ? 1-smooth(p/.24) : 0,
  toPopup: to ? smooth((p-.78)/.22) : 0,
  leaf,
  leafAngle: (to > from ? leaf : 1-leaf)*Math.PI,
  camera: (from ? 1 : 0)*(1-smooth((p-.25)/.5)) + (to ? 1 : 0)*smooth((p-.25)/.5),
  surface: leaf < .5 ? from : to,
 };
}

export function advanceTransition(current, target, seconds, reduced=false) {
 if(reduced) return clamp(target);
 const step = Math.min(.05, Math.max(0, seconds)) / 1.65;
 return Math.abs(target-current) <= step ? target : current + Math.sign(target-current)*step;
}

export function dragDestination(page, deltaX, lastPage) {
 return Math.max(0, Math.min(lastPage, page + (deltaX < 0 ? 1 : -1)));
}

export function commitDrag(progress, signedDistance, signedVelocity, cancelled=false) {
 return !cancelled && (progress > .23 || (signedDistance > 35 && signedVelocity > .45));
}
