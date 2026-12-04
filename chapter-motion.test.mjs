import assert from 'node:assert/strict';
import {test} from 'node:test';
import {transitionPose,advanceTransition,dragDestination,commitDrag} from './chapter-motion.js';

const routes=Array.from({length:4},(_,from)=>Array.from({length:4},(_,to)=>[from,to])).flat().filter(([from,to])=>from!==to);
function safePose(p,from,to){
 const pose=transitionPose(p,from,to);
 for(const value of [pose.fromPopup,pose.toPopup,pose.leaf,pose.camera])assert(value>=0&&value<=1);
 if(pose.leaf>0&&pose.leaf<1){
  assert.equal(pose.fromPopup,0,'Outgoing exhibit is flat before the sheet turns');
  assert.equal(pose.toPopup,0,'Incoming exhibit is flat until the sheet lands');
 }
 assert(!(pose.fromPopup>0&&pose.toPopup>0),'Only one chapter may be raised');
 return pose;
}
test('all twelve routes keep raised props clear of a turning sheet',()=>{
 for(const [from,to]of routes)for(let i=0;i<=10000;i++)safePose(i/10000,from,to);
});
test('destination, direction, camera and source remain correct at either end',()=>{
 for(const [from,to]of routes){
  const start=transitionPose(0,from,to),end=transitionPose(1,from,to);
  assert.equal(start.fromPopup,from?1:0);assert.equal(start.toPopup,0);assert.equal(start.surface,from);
  assert.equal(end.fromPopup,0);assert.equal(end.toPopup,to?1:0);assert.equal(end.surface,to);
  assert.equal(start.camera,from?1:0);assert.equal(end.camera,to?1:0);
  assert.equal(start.leafAngle,to>from?0:Math.PI);assert.equal(end.leafAngle,to>from?Math.PI:0);
 }
});
test('cancelled, completed and rapidly reversed drags settle safely at 20–120 fps',()=>{
 for(const hz of [20,30,60,120])for(const [from,to]of routes){
  let p=0;
  for(const goal of [.18,0,.91,.3,1,0]){
   let frames=0;
   while(p!==goal&&frames++<hz*3){const before=p;p=advanceTransition(p,goal,1/hz);safePose(p,from,to);assert(Math.abs(goal-p)<=Math.abs(goal-before));}
   assert.equal(p,goal);
  }
 }
});
test('navigation stops at contents and the last built chapter',()=>{
 assert.equal(dragDestination(0,100,3),0);assert.equal(dragDestination(0,-100,3),1);
 assert.equal(dragDestination(1,-100,3),2);assert.equal(dragDestination(1,100,3),0);
 assert.equal(dragDestination(2,-100,3),3);assert.equal(dragDestination(2,100,3),1);
 assert.equal(dragDestination(3,-100,3),3);assert.equal(dragDestination(3,100,3),2);
});
test('short/cancelled gestures return, deliberate drags and flicks commit',()=>{
 assert.equal(commitDrag(.1,20,0),false);assert.equal(commitDrag(.4,100,0),true);
 assert.equal(commitDrag(.1,45,.8),true);assert.equal(commitDrag(.1,45,-.8),false);
 assert.equal(commitDrag(.9,300,2,true),false);
});
test('reduced motion jumps directly to a safe settled state',()=>{
 assert.equal(advanceTransition(0,1,1/60,true),1);assert.equal(advanceTransition(1,0,1/60,true),0);
});
