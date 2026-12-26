/** Dibujo del logo en vector: única fuente para la app, los archivos de /public/marca y los íconos (scripts/logo.ts). */
export const MARK_BOX = "226 228 800 800";
/** Regalo cuya cara frontal es la R. Recibe el color principal y el de la cara en sombra. */
export const mark = (main: string, side: string) => `<g fill="${main}">
<path d="M626 428C600 330 535 238 468 238 415 238 350 300 350 351 350 410 440 452 577 437 500 428 412 390 412 343 412 320 432 312 450 312 500 314 555 380 594 434Z"/>
<path d="M626 428C650 330 715 240 787 240 840 240 902 300 902 351 902 405 820 448 687 431 760 425 840 385 840 342 840 322 820 312 803 312 755 314 705 372 666 425Z"/>
<path d="M413 436 541 472 371 518 374 606 272 560V492Q272 477 286 473Z"/><path d="M428 547 608 502 632 515V605L463 648 428 632Z"/>
<path d="M550 456 666 438C705 447 745 464 777 482V569L655 600V508C625 485 590 468 550 456Z"/>
<path d="M795 473 898 455 965 478Q981 484 981 500L978 591C955 555 930 546 905 546 870 546 830 557 795 565Z"/>
<path fill-rule="evenodd" d="M488 670 840 584C910 566 951 610 951 665V718C951 770 920 812 870 827L834 835 952 956 778 978 678 874 612 889V997L488 1017ZM612 726V800L808 753Q834 745 834 712 834 674 808 679Z"/></g>
<path fill="${side}" d="M299 603 453 682V999L299 875Z"/>`;
export const WORD_BOX = "0 -60 820 215";
const s = `fill="none" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"`;
const bowl = (x: number) => `<circle cx="${x + 50}" cy="50" r="35"/>`;
/** Letras propias de trazo parejo. "Rega" toma el color del texto; "loot", el de la marca. */
export const word = (rega: string, loot: string) => `<g transform="translate(18 0) skewX(-8)" ${s}>
<g stroke="${rega}"><path d="M16 85V-31H48C92 -31 92 32 48 32H16M50 33 82 85"/><g transform="translate(46 0)"><g transform="translate(54 0)"><path d="M85 60V50A35 35 0 1 0 69 79.500" stroke-linecap="butt"/><circle cx="69" cy="79.500" r="15" fill="${rega}" stroke="none"/><path d="M18 52H90" stroke-width="17" stroke-linecap="butt"/></g>${bowl(166)}<path d="M251 15V96C251 122 235 135 212 135 198 135 188 131 180 124"/>${bowl(282)}<path d="M367 15V85"/></g></g>
<g stroke="${loot}" transform="translate(57 0)"><path d="M414 -44V85"/>${bowl(442)}${bowl(552)}<path d="M691 -22V60C691 77 701 85 717 85M667 15H719"/></g></g>`;
