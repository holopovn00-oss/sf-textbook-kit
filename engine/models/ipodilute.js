var a=number("a",0,100,2);var b=number("b",0,300,2);var c=number("c",0,100,2);
if(!isFinite(a+b+c))return bad;
if(!a)return bad;var s=a*(10000+b*c)/(10000+100*b),loss=a-s;
if(out==="x")return fmt((s),3);
if(out==="y")return fmt((loss),3);
if(out==="z")return fmt((loss/a*100),3);
return bad;
