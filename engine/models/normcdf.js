var a=number("a",-100,500,2);var b=number("b",0.01,500,2);var c=number("c",-100,500,2);
if(!isFinite(a+b+c))return bad;
var z=(c-a)/b,u=Math.min(9,Math.abs(z)),dx=u/512,v=1+Math.exp(-u*u/2);for(var j=1;j<512;j++){var xj=dx*j;v+=(2+2*(j%2))*Math.exp(-xj*xj/2);}v=v*dx/3/Math.sqrt(2*Math.PI);if(z<0)v=-v;var p=Math.min(100,Math.max(0,50+100*v));
if(out==="x")return fmt((z),3);
if(out==="y")return fmt((p),3);
if(out==="z")return fmt((100-p),3);
return bad;
