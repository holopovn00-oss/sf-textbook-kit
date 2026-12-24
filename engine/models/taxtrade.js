var a=number("a",0.01,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,99999999,2);var d=number("d",0,99999999,2);var e=number("e",0,100,2);
if(!isFinite(a+b+c+d+e))return bad;
if(e!==13&&e!==15)return bad;var cost=a+c+d,res=b-cost,tax=Math.round(Math.max(0,res)*e/100+1e-8);
if(out==="x")return fmt((cost),2);
if(out==="y")return fmt((res),2);
if(out==="z")return fmt((tax),0);
if(out==="u")return fmt((res-tax),2);
return bad;
