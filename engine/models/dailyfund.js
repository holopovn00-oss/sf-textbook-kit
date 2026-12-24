var a=number("a",-100,100,2);var b=number("b",-100,100,2);var c=number("c",-3,3,0);
if(!isFinite(a+b+c))return bad;
if(c==0||a*c<=-100||b*c<=-100)return bad;var u=a+b+a*b/100,t=c*(a+b)+a*b*c*c/100;
if(out==="x")return fmt((u),2);
if(out==="y")return fmt((t),2);
if(out==="z")return fmt((t-c*u),2);
return bad;
