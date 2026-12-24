q=qty("qty",1);g=q*(cents("sell",0.01)-cents("buy",0));
c=cents("loan",0)+cents("fees",0)+q*cents("comp",0);
return fmt((out==="gross"?g:out==="cost"?c:g-c)/100,2);
