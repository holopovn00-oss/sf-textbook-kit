var a=number("a",1,999999,2);var b=number("b",-10,100,3);var c=number("c",0,100,2);var d=number("d",1,12,0);var e=number("e",0.25,30,2);
if(!isFinite(a+b+c+d+e))return bad;
if(d!==1&&d!==2&&d!==4&&d!==12||Math.round(d*e)!==d*e)return bad;var cp=a*c/(100*d),n=d*e,i=b/(100*d),m=Math.pow(1+i,-n),v=cp*n;if(i!==0)v=cp*(1-m)/i;
if(out==="x")return fmt((v),2);
if(out==="y")return fmt((a*m),2);
if(out==="z")return fmt((v+a*m),2);
if(out==="u")return fmt(((v+a*m)*100/a),3);
return bad;
