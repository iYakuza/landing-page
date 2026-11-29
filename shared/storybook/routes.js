/* VAH- single source of truth for the public Green Dream chapter route. */
(() => {
  'use strict';
  if (window.VAH_PUBLIC_ROUTE_CONFIG) return;
  window.VAH_PUBLIC_ROUTE_CONFIG = Object.freeze([
    { nodeName:'EGO', descriptor:'PERSONAL NODE', title:'Home / Ego', label:'THE COVER', context:'Cover and point of departure', href:'/landing-page/', key:'ego', group:'main' },
    { nodeName:'HUMAN ARCHIVE', descriptor:'PERSONAL RECORDS', title:'Human Archive', label:'MEMORY VAULT', context:'Memory and preserved provenance', href:'/landing-page/human-archive/', key:'archive', group:'main' },
    { nodeName:'GREEN DREAM', descriptor:'EXPLORATION ZONE', title:'Green Dream', label:'EXPLORATION', context:'The exploratory project', href:'/landing-page/green-dream/', key:'garden', group:'main' },
    { nodeName:'TRANSMISSIONS', descriptor:'SIGNAL ARCHIVE', title:'Transmissions', label:'CREATOR STREAM', context:'Administrator-authored creative stream', href:'/landing-page/transmissions/', key:'transmissions', group:'main', movementHub:true },
    { nodeName:'THE AWAKENING', descriptor:'MOVEMENT I', title:'The Awakening', label:'MOVEMENT I', context:'Notice the signal', href:'/landing-page/transmissions/the-awakening/', key:'awakening', group:'movement' },
    { nodeName:'THE DESCENT', descriptor:'MOVEMENT II', title:'The Descent', label:'MOVEMENT II', context:'Enter the unknown', href:'/landing-page/transmissions/the-descent/', key:'descent', group:'movement' },
    { nodeName:'THE RECONNECTION', descriptor:'MOVEMENT III', title:'The Reconnection', label:'MOVEMENT III', context:'Find the living thread', href:'/landing-page/transmissions/the-reconnection/', key:'reconnection', group:'movement' },
    { nodeName:'THE TRANSFORMATION', descriptor:'MOVEMENT IV', title:'The Transformation', label:'MOVEMENT IV', context:'Become what the journey reveals', href:'/landing-page/transmissions/the-transformation/', key:'transformation', group:'movement' },
    { nodeName:'THE RETURN', descriptor:'MOVEMENT V', title:'The Return', label:'MOVEMENT V', context:'Carry the journey back into the world', href:'/landing-page/transmissions/the-return/', key:'return', group:'movement' },
    { nodeName:'THE CIRCLE', descriptor:'COMMUNITY CHANNEL', title:'The Circle / Signals', label:'COMMUNITY UPLINK', context:'Community and visitor contributions', href:'/landing-page/signals/', key:'circle', group:'main' },
    { nodeName:'SECURE YOUR SOUL', descriptor:'DEDICATED DESTINATION', title:'Secure Your Soul', label:'DEDICATED DESTINATION', context:'A separate destination within the wider project', href:'/landing-page/secure-your-soul/', key:'secure', group:'main' },
    { nodeName:'CV', descriptor:'PERSONNEL FILE', title:'CV', label:'PERSONAL CONTEXT', context:'Personal context and profile', href:'/landing-page/cv/', key:'cv', group:'main' }
  ].map(item => Object.freeze(item)));
})();
