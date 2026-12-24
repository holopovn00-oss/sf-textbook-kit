var a=number("a",0.01,99999999,2);var b=number("b",0,50,3);var c=number("c",-50,50,3);var d=number("d",1,1000,0);var e=number("e",90,99.9,1);
if(!isFinite(a+b+c+d+e))return bad;
var p=0;if(e==90)p=1.2815515655446;else if(e==95)p=1.64485362695147;else if(e==97.5)p=1.95996398454005;else if(e==99)p=2.32634787404084;else if(e==99.9)p=3.09023230616785;else return bad;var r=Math.exp(-p*p/2)/Math.sqrt(2*Math.PI)/(1-e/100),s=b*Math.sqrt(d),l=Math.max(0,p*s-c*d),u=Math.max(0,r*s-c*d);
if(out==="x")return fmt((l),3);
if(out==="y")return fmt((u),3);
if(out==="z")return fmt((a*l/100),2);
if(out==="u")return fmt((a*u/100),2);
return bad;
