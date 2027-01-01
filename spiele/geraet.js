/* Läuft die Seite im Browser eines Fernsehers? */
export const IST_FERNSEHER = /\bTV\b|SmartTV|SMART-TV|Tizen|Web0S|webOS|BRAVIA|\bAFT[A-Z]|GoogleTV|CrKey|VIDAA|HbbTV/i.test(globalThis.navigator?.userAgent || '');
