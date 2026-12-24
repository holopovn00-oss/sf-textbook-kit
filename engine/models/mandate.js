var a=number("a",0,99999999,2);var b=number("b",0,99999999,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
if(a+b<=0)return bad;var lim=(a+b)*c/100;
if(out==="x")return fmt((100*a/(a+b)),2);
if(out==="y")return fmt((lim),2);
if(out==="z")return fmt((Math.max(0,a-lim)),2);
return bad;
