export function busTargets(input){return {lever:input.brake?-1:input.gas?.85:0,steer:(input.left?1:0)-(input.right?1:0)}}
export function approachInput(value,target,rate,dt){return value+Math.max(-rate*dt,Math.min(rate*dt,target-value))}
export function railNotch(value,direction){return Math.max(-1,Math.min(1,(Math.round(value*4)+direction)/4))}
