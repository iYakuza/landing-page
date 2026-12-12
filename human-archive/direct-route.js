'use strict';

// Run synchronously in <head>, before the archive shell can paint.
const params=new URLSearchParams(window.location.search);
if(params.has('record')||params.has('slug'))document.documentElement.classList.add('ha-direct-record-route');
