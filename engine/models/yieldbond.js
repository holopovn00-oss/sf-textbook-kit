var a=number("a",1,999999,2);var b=number("b",1,500,2);var c=number("c",0,100,2);var d=number("d",1,12,0);var e=number("e",0.25,30,2);
if(!isFinite(a+b+c+d+e))return bad;
if(d!==1&&d!==2&&d!==4&&d!==12||Math.round(d*e)!==d*e)return bad;var pc=a*b/100,cp=a*c/(100*d),nn=Math.round(e*d),lo=-0.9,hi=5,j=0;function price(y){var f=1+y/d,p=a;for(var i=0;i<nn;i++)p=(p+cp)/f;return p;}if(price(lo)<pc||price(hi)>pc)return bad;for(j=0;j<68;j++){var mid=(lo+hi)/2;if(price(mid)>pc)lo=mid;else hi=mid;}var yld=(lo+hi)/2;
if(out==="x")return fmt((100*c/b),3);
if(out==="y")return fmt(((a*c/100+(a-pc)/e)*200/(a+pc)),3);
if(out==="z")return fmt((100*yld),3);
if(out==="u")return fmt((100*(Math.pow(1+yld/d,d)-1)),3);
return bad;
